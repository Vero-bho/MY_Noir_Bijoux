import { useEffect, useState } from "react";
import type { Route } from "./+types/profile.history";

import Layout from "~/components/Layout";
import OrderCard from "~/components/OrderCard";
import ProfileSidebar from "~/components/ProfileSidebar";
import Button from "~/components/ui/Button";
import SectionTitle from "~/components/ui/SectionTitle";
import { catalogProducts } from "~/data/catalog";
import { allComponents } from "~/data/constructorComponents";
import { useAuth } from "~/hooks/useAuth";
import { useBuilds } from "~/hooks/useBuilds";
import { useOrders } from "~/hooks/useOrders";
import { api } from "~/lib/api";
import type { DeliveryType, Order, OrderItemPreview, OrderStatus, SavedBuild } from "~/types";

interface ApiOrderItem {
  id: number;
  title: string;
  price: number;
  quantity: number;
  productId?: number | null;
  buildId?: number | null;
  preview?: OrderItemPreview | null;
}

interface ApiOrder {
  id: number;
  orderNumber: string;
  createdAt: string;
  customerName: string;
  phone: string;
  email: string | null;
  deliveryType: DeliveryType;
  deliveryPointId: number | null;
  address: string | null;
  comment: string | null;
  total: number;
  status: OrderStatus;
  items: ApiOrderItem[];
}

function mapOrder(order: ApiOrder): Order {
  return {
    id: Number(order.id),
    orderNumber: String(order.orderNumber),
    createdAt: String(order.createdAt),
    customerName: String(order.customerName),
    phone: String(order.phone),
    email: order.email ?? undefined,
    deliveryType: order.deliveryType,
    deliveryPoint: order.deliveryPointId ? `Точка получения № ${order.deliveryPointId}` : undefined,
    address: order.address ?? undefined,
    comment: order.comment ?? undefined,
    total: Number(order.total),
    status: order.status,
    items: (order.items ?? []).map((item) => {
      const product = catalogProducts.find(
        (candidate) => candidate.id === item.productId || candidate.name === item.title,
      );
      return {
        key: String(item.id),
        title: String(item.title),
        price: Number(item.price),
        quantity: Number(item.quantity),
        preview: item.preview ?? (product ? { image: product.image } : undefined),
      };
    }),
  };
}

function previewFromBuildArticle(title: string, builds: SavedBuild[]): OrderItemPreview | undefined {
  const article = title.match(/\bNB-(?:NK|BR|ER|RG)(?:-\d+)+\b/i)?.[0]?.toUpperCase();
  if (!article) return undefined;

  const savedBuild = builds.find((candidate) => candidate.article.toUpperCase() === article);
  const savedComponents = savedBuild?.components.flatMap((component) =>
    component.image
      ? [{ name: component.name, image: component.image, slot: component.slot, layerZ: component.layerZ }]
      : [],
  ) ?? [];
  if (savedComponents.length) return { components: savedComponents };

  // Older order records stored the build article but not its image snapshot.
  // Build articles contain the selected component IDs, so reconstruct the preview from the catalog.
  const [, typeCode, rawIds] = article.match(/^NB-(NK|BR|ER|RG)-(.+)$/i) ?? [];
  const jewelryTypeByCode = { NK: "necklace", BR: "bracelet", ER: "earrings", RG: "ring" } as const;
  const jewelryType = typeCode ? jewelryTypeByCode[typeCode.toUpperCase() as keyof typeof jewelryTypeByCode] : undefined;
  if (!jewelryType || !rawIds) return undefined;

  const componentIds = rawIds.split("-").map(Number).filter((id) => Number.isInteger(id) && id > 0);
  const components = componentIds.flatMap((id) => {
    const component = allComponents.find((candidate) => candidate.id === id && candidate.jewelryType === jewelryType);
    return component?.image
      ? [{ name: component.name, image: component.image, slot: component.slot, layerZ: component.layerZ }]
      : [];
  });
  return components.length ? { components } : undefined;
}

export function meta({}: Route.MetaArgs) {
  return [
    { title: "История заказов — Noir Bijoux" },
    { name: "robots", content: "noindex, nofollow" },
  ];
}

export default function ProfileHistoryPage() {
  const { user, loading: authLoading, profileError } = useAuth();
  const { orders: localOrders, ready } = useOrders();
  const { builds } = useBuilds();
  const [accountOrders, setAccountOrders] = useState<Order[] | null>(null);
  const [remoteLoading, setRemoteLoading] = useState(false);
  const [remoteError, setRemoteError] = useState("");

  useEffect(() => {
    if (!user) {
      setAccountOrders(null);
      setRemoteError("");
      setRemoteLoading(false);
      return;
    }

    let active = true;
    setAccountOrders(null);
    setRemoteError("");
    setRemoteLoading(true);
    void api
      .get<{ items: ApiOrder[] }>("/orders/mine", 12000)
      .then((response) => {
        if (active) setAccountOrders((response.items ?? []).map(mapOrder));
      })
      .catch(() => {
        if (active) setRemoteError("Не удалось загрузить историю заказов. Попробуйте обновить страницу.");
      })
      .finally(() => {
        if (active) setRemoteLoading(false);
      });

    return () => {
      active = false;
    };
  }, [user?.supabaseUid]);

  const sourceOrders = user ? accountOrders ?? [] : localOrders;
  const visibleOrders = sourceOrders.map((order) => ({
    ...order,
    items: order.items.map((item) => ({
      ...item,
      preview: item.preview ?? previewFromBuildArticle(item.title, builds),
    })),
  }));
  const loading = authLoading || !ready || (Boolean(user) && remoteLoading && accountOrders === null);

  return (
    <Layout>
      <SectionTitle title="Мои заказы" />

      <div className="grid gap-8 lg:grid-cols-[280px_1fr]">
        <ProfileSidebar />

        <div className="space-y-6">
          {loading && <p className="text-lg text-brand-mauve" role="status">Загружаем заказы…</p>}

          {profileError && user && (
            <p className="rounded-xl border border-amber-700/70 p-4 text-amber-200" role="status">{profileError}</p>
          )}
          {remoteError && user && (
            <div className="rounded-xl border border-red-400/70 p-4 text-red-200" role="alert">
              Не удалось загрузить заказы аккаунта: {remoteError}. Локальные гостевые заказы не смешиваются с заказами аккаунта.
            </div>
          )}

          {!loading && !remoteError && visibleOrders.length === 0 && (
            <div className="rounded-2xl border border-dashed border-brand-plum p-10 text-center">
              <p className="text-2xl text-brand-mauve">Заказов пока нет</p>
              <p className="mt-3 text-lg text-brand-mauve/80">Оформите первый заказ — он появится здесь.</p>
              <div className="mt-8 flex flex-wrap justify-center gap-4">
                <Button to="/catalog">В каталог</Button>
                <Button to="/constructor" variant="outline">В конструктор</Button>
              </div>
            </div>
          )}

          {visibleOrders.map((order) => <OrderCard key={order.id} order={order} />)}
        </div>
      </div>
    </Layout>
  );
}
