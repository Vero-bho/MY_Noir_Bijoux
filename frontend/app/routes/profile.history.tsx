import { useEffect, useState } from "react";
import type { Route } from "./+types/profile.history";

import Layout from "~/components/Layout";
import OrderCard from "~/components/OrderCard";
import ProfileSidebar from "~/components/ProfileSidebar";
import Button from "~/components/ui/Button";
import SectionTitle from "~/components/ui/SectionTitle";
import { useAuth } from "~/hooks/useAuth";
import { useOrders } from "~/hooks/useOrders";
import { api } from "~/lib/api";
import type { DeliveryType, Order, OrderStatus } from "~/types";

interface ApiOrderItem {
  id: number;
  title: string;
  price: number;
  quantity: number;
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
    items: (order.items ?? []).map((item) => ({
      key: String(item.id),
      title: String(item.title),
      price: Number(item.price),
      quantity: Number(item.quantity),
    })),
  };
}

export function meta({}: Route.MetaArgs) {
  return [{ title: "История заказов — Noir Bijoux", name: "robots", content: "noindex, nofollow" }];
}

export default function ProfileHistoryPage() {
  const { user, loading: authLoading, profileError } = useAuth();
  const { orders: localOrders, ready } = useOrders();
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
      .catch((error: unknown) => {
        if (active) {
          setRemoteError(error instanceof Error ? error.message : "Не удалось загрузить заказы из аккаунта.");
        }
      })
      .finally(() => {
        if (active) setRemoteLoading(false);
      });

    return () => {
      active = false;
    };
  }, [user?.supabaseUid]);

  const visibleOrders = user ? accountOrders ?? [] : localOrders;
  const loading = authLoading || !ready || (Boolean(user) && remoteLoading && accountOrders === null);

  return (
    <Layout>
      <SectionTitle title="Мои заказы" />

      <div className="mb-8 rounded-2xl border border-brand-plum bg-brand-purple/40 p-6">
        <p className="text-lg text-brand-mauve">
          {user
            ? `Заказы аккаунта (${user.email}) загружаются из базы и доступны после входа на любом устройстве.`
            : "Оформление доступно без регистрации. История гостевых заказов хранится только в этом браузере. Войдите, чтобы новые заказы сохранялись в аккаунте."
          }
        </p>
      </div>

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
