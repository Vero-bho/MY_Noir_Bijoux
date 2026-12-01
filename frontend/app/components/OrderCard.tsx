import { useState } from "react";

import type { Order, OrderItem, OrderPreviewComponent } from "~/types";
import { ORDER_STATUS_LABELS, formatDate, formatPrice } from "~/lib/format";
import { handleAssetError } from "~/lib/assetFallback";

interface OrderCardProps {
  order: Order;
}

function previewLayerZ(component: OrderPreviewComponent): number {
  if (component.slot === "stone") return 100;
  return Math.min(Math.max(Number(component.layerZ) || 1, 1), 99);
}

function OrderItemArtwork({ item, sizeClass }: { item: OrderItem; sizeClass: string }) {
  const components = item.preview?.components?.filter((component) => Boolean(component.image)) ?? [];

  if (components.length > 0) {
    return (
      <div
        role="img"
        aria-label={`Эскиз изделия: ${item.title}`}
        className={`relative isolate shrink-0 overflow-hidden rounded-xl border border-brand-plum bg-brand-bg/60 ${sizeClass}`}
      >
        {components.map((component, index) => (
          <img
            key={`${component.name}-${index}`}
            src={component.image}
            alt=""
            onError={(event) => handleAssetError(event, component.image)}
            className="absolute inset-0 h-full w-full object-contain"
            style={{ zIndex: previewLayerZ(component) }}
          />
        ))}
      </div>
    );
  }

  if (item.preview?.image) {
    return (
      <div className={`relative shrink-0 overflow-hidden rounded-xl border border-brand-plum bg-brand-bg/60 ${sizeClass}`}>
        <img
          src={item.preview.image}
          alt={item.title}
          onError={(event) => handleAssetError(event, item.preview?.image)}
          className="h-full w-full object-contain"
        />
      </div>
    );
  }

  return (
    <div
      role="img"
      aria-label={`Изображение изделия «${item.title}» пока недоступно`}
      className={`flex shrink-0 items-center justify-center overflow-hidden rounded-xl border border-brand-plum bg-brand-bg/60 ${sizeClass}`}
    >
      <span aria-hidden="true" className="text-3xl text-brand-mauve">𝒩</span>
    </div>
  );
}

export default function OrderCard({ order }: OrderCardProps) {
  const [open, setOpen] = useState(false);
  const detailsId = `order-details-${order.id}`;
  const previewItems = order.items.slice(0, 3);

  return (
    <article className="rounded-2xl border border-brand-plum bg-brand-purple/40 p-5 sm:p-6">
      <div className="flex flex-col gap-5 sm:flex-row">
        <div role="group" aria-label="Изделия в заказе" className="flex shrink-0 flex-wrap content-start gap-2">
          {previewItems.map((item, index) => (
            <OrderItemArtwork key={`${item.key}-${index}`} item={item} sizeClass="h-20 w-20 sm:h-24 sm:w-24" />
          ))}
          {order.items.length > previewItems.length && (
            <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-xl border border-brand-plum bg-brand-bg/60 text-lg text-brand-mauve sm:h-24 sm:w-24">
              +{order.items.length - previewItems.length}
            </div>
          )}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h2 className="mb-2 text-2xl font-normal text-brand-white">Заказ № {order.orderNumber}</h2>
              <p className="text-lg text-brand-mauve">Дата: {formatDate(order.createdAt)}</p>
              <p className="text-lg text-brand-mauve">Сумма: {formatPrice(order.total)}</p>
              <p className="text-lg text-brand-mauve">Получение: {order.deliveryType}</p>
              {order.deliveryPoint && <p className="text-brand-mauve">{order.deliveryPoint}</p>}
            </div>

            <div className="flex flex-col items-start gap-3 sm:items-end">
              <span className="rounded-full border border-brand-mauve px-4 py-1 text-brand-mauve">
                {ORDER_STATUS_LABELS[order.status] ?? order.status}
              </span>
              <button
                type="button"
                aria-expanded={open}
                aria-controls={detailsId}
                onClick={() => setOpen((prev) => !prev)}
                className="rounded-xl border border-brand-mauve px-4 py-2 text-lg text-brand-mauve transition-colors hover:bg-brand-mauve hover:text-brand-bg"
              >
                {open ? "Скрыть детали" : "Детали заказа"}
              </button>
            </div>
          </div>
        </div>
      </div>

      <div id={detailsId} hidden={!open} className="mt-6 border-t border-dashed border-brand-plum pt-5">
        <p className="mb-3 text-lg text-brand-mauve">Состав заказа</p>
        <ul className="space-y-3">
          {order.items.map((item, index) => (
            <li key={`${item.key}-${index}`} className="grid grid-cols-[56px_minmax(0,1fr)_auto] items-center gap-3 text-lg sm:grid-cols-[72px_minmax(0,1fr)_auto] sm:gap-4">
              <OrderItemArtwork item={item} sizeClass="h-14 w-14 sm:h-16 sm:w-16" />
              <span className="min-w-0">{item.title} × {item.quantity}</span>
              <span className="whitespace-nowrap text-brand-white">{formatPrice(item.price * item.quantity)}</span>
            </li>
          ))}
        </ul>

        <div className="mt-4 space-y-1 text-brand-mauve">
          <p>Получатель: {order.customerName}</p>
          <p>Телефон: {order.phone}</p>
          {order.email && <p>E-mail: {order.email}</p>}
          {order.address && <p>Адрес: {order.address}</p>}
          {order.comment && <p>Комментарий: {order.comment}</p>}
        </div>
      </div>
    </article>
  );
}
