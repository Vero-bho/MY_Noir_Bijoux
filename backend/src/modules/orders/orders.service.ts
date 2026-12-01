import { prisma } from "../../prisma/client";
import type { Prisma } from "../../prisma/generated/client";
import { AppError } from "../../utils/AppError";
import { toOrderDto } from "../../utils/mappers";
import { generateOrderNumber } from "../../utils/orderNumber";

export const DELIVERY_TYPES = ["Самовывоз", "Курьер", "Пункт выдачи"] as const;

const DELIVERY_COST: Record<string, number> = {
  Самовывоз: 0,
  Курьер: 400,
  "Пункт выдачи": 250,
};

interface OrderPreviewComponentInput {
  name: string;
  image: string;
  slot: string;
  layerZ: number;
}

interface OrderPreviewInput {
  image?: string;
  components?: OrderPreviewComponentInput[];
}

export interface OrderItemInput {
  productId?: number | string;
  buildId?: number | string;
  title?: string;
  price?: number | string;
  quantity?: number | string;
  preview?: unknown;
}

export interface CreateOrderInput {
  customerName: string;
  phone: string;
  email?: string;
  deliveryType: string;
  deliveryPointId?: number | string;
  address?: string;
  comment?: string;
  items: OrderItemInput[];
}

const BUILD_PREVIEW_INCLUDE = {
  items: {
    include: {
      component: {
        select: { name: true, slot: true, imageUrl: true, layerZ: true, price: true },
      },
    },
  },
} as const;

const INCLUDE = {
  items: {
    include: {
      product: { select: { imageUrl: true } },
      build: { include: BUILD_PREVIEW_INCLUDE },
    },
  },
} as const;

function toId(value: unknown): number | undefined {
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : undefined;
}

function safeImageSource(value: unknown): string | undefined {
  if (typeof value !== "string") return undefined;
  const source = value.trim();
  if (!source || source.length > 400) return undefined;

  if (source.startsWith("/") && !source.startsWith("//")) return source;

  try {
    const url = new URL(source);
    if (url.protocol !== "https:" || url.username || url.password) return undefined;
    return url.toString();
  } catch {
    return undefined;
  }
}

function normalizePreview(value: unknown): Prisma.InputJsonValue | undefined {
  if (!value || typeof value !== "object" || Array.isArray(value)) return undefined;
  const raw = value as Record<string, unknown>;
  const image = safeImageSource(raw.image);
  const components = Array.isArray(raw.components)
    ? raw.components.slice(0, 24).flatMap((entry): OrderPreviewComponentInput[] => {
        if (!entry || typeof entry !== "object" || Array.isArray(entry)) return [];
        const component = entry as Record<string, unknown>;
        const componentImage = safeImageSource(component.image);
        if (!componentImage) return [];
        const parsedLayer = Number(component.layerZ);
        return [{
          name: typeof component.name === "string" ? component.name.slice(0, 150) : "Компонент",
          image: componentImage,
          slot: typeof component.slot === "string" ? component.slot.slice(0, 30) : "",
          layerZ: Number.isFinite(parsedLayer) ? Math.max(0, Math.min(999, Math.floor(parsedLayer))) : 1,
        }];
      })
    : [];

  if (!image && components.length === 0) return undefined;

  const preview: OrderPreviewInput = {};
  if (image) preview.image = image;
  if (components.length) preview.components = components;
  return preview as Prisma.InputJsonValue;
}

function articleFromTitle(title: string): string | undefined {
  return title.match(/\bNB-(?:NK|BR|ER|RG)(?:-\d+)+\b/i)?.[0]?.toUpperCase();
}

async function resolveItem(item: OrderItemInput, userId?: number) {
  const quantity = Math.max(1, Math.floor(Number(item.quantity)) || 1);
  const productId = toId(item.productId);
  const buildId = toId(item.buildId);
  const preview = normalizePreview(item.preview);
  const previewField = preview ? { preview } : {};

  if (productId) {
    const product = await prisma.product.findUnique({
      where: { id: productId },
      include: { category: true, material: true },
    });
    if (!product || !product.isActive) {
      throw new AppError(404, `Изделие с идентификатором ${productId} не найдено`);
    }
    return {
      productId: product.id,
      buildId: null,
      title: product.name,
      price: Number(product.price),
      quantity,
      ...previewField,
    };
  }

  if (buildId) {
    const build = await prisma.build.findUnique({
      where: { id: buildId },
      include: BUILD_PREVIEW_INCLUDE,
    });
    if (!build || (build.userId !== null && build.userId !== userId)) {
      throw new AppError(404, `Сборка с идентификатором ${buildId} не найдена`);
    }

    const price = build.items.reduce((sum, row) => sum + Number(row.component?.price ?? 0), 0);
    const title = `${build.jewelryType} (авторская сборка ${build.article})`;

    return {
      productId: null,
      buildId: build.id,
      title,
      price: price || Number(build.totalPrice),
      quantity,
      ...previewField,
    };
  }

  if (!item.title || item.price === undefined) {
    throw new AppError(400, "Для позиции укажите productId, buildId либо title и price");
  }

  return {
    productId: null,
    buildId: null,
    title: item.title,
    price: Number(item.price),
    quantity,
    ...previewField,
  };
}

export async function listOrdersForUser(userId: number) {
  const orders = await prisma.order.findMany({
    where: { userId },
    include: INCLUDE,
    orderBy: { createdAt: "desc" },
  });

  // Older customized-build order items only saved their article in the title.
  // If the matching build still belongs to this account, recover its component images.
  const missingArticles = [...new Set(orders.flatMap((order) =>
    order.items
      .filter((item) => !item.preview && !item.product && !item.build)
      .map((item) => articleFromTitle(item.title))
      .filter((article): article is string => Boolean(article)),
  ))];

  let ordersWithBuildFallback = orders;
  if (missingArticles.length) {
    const builds = await prisma.build.findMany({
      where: {
        article: { in: missingArticles },
        OR: [{ userId }, { userId: null }],
      },
      include: BUILD_PREVIEW_INCLUDE,
    });
    const buildsByArticle = new Map(builds.map((build) => [build.article.toUpperCase(), build]));
    ordersWithBuildFallback = orders.map((order) => ({
      ...order,
      items: order.items.map((item) => {
        const article = articleFromTitle(item.title);
        const build = article ? buildsByArticle.get(article) : undefined;
        return build ? { ...item, build } : item;
      }),
    }));
  }

  return { items: ordersWithBuildFallback.map(toOrderDto), total: orders.length };
}

export async function createOrder(input: CreateOrderInput, userId?: number) {
  if (!DELIVERY_TYPES.includes(input.deliveryType as never)) {
    throw new AppError(400, `Способ получения: ${DELIVERY_TYPES.join(", ")}`);
  }

  if (input.deliveryType === "Курьер" && !input.address) {
    throw new AppError(400, "Для доставки курьером укажите адрес");
  }

  const deliveryPointId = toId(input.deliveryPointId);

  if (input.deliveryType !== "Курьер" && deliveryPointId) {
    const point = await prisma.pickupPoint.findUnique({ where: { id: deliveryPointId } });
    if (!point) throw new AppError(404, `Точка получения с идентификатором ${deliveryPointId} не найдена`);
  }

  const items = await Promise.all(input.items.map((item) => resolveItem(item, userId)));
  const itemsTotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const deliveryCost = DELIVERY_COST[input.deliveryType];
  const total = itemsTotal + deliveryCost;

  const order = await prisma.order.create({
    data: {
      orderNumber: await generateOrderNumber(),
      userId: userId ?? null,
      customerName: input.customerName.trim(),
      phone: input.phone.trim(),
      email: input.email?.trim() || null,
      deliveryType: input.deliveryType,
      address: input.address?.trim() || null,
      pickupPointId: deliveryPointId ?? null,
      comment: input.comment?.trim() || null,
      total,
      status: "new",
      items: { create: items },
    },
    include: INCLUDE,
  });

  return {
    ...toOrderDto(order),
    deliveryCost,
    itemsTotal,
  };
}
