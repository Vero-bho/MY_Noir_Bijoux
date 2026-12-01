import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import type { Order, OrderItem, OrderStatus } from "~/types";
import { getScopedStorageKey, STORAGE_KEYS, readStorage, writeStorage } from "~/lib/storage";
import { useAuth } from "./useAuth";

export interface NewOrderInput {
  customerName: string;
  phone: string;
  email?: string;
  deliveryType: Order["deliveryType"];
  deliveryPoint?: string;
  address?: string;
  comment?: string;
  items: OrderItem[];
  total: number;
}

export type PersistedOrderInfo = Pick<Order, "id" | "orderNumber" | "createdAt" | "status" | "total">;

interface OrdersContextValue {
  orders: Order[];
  ready: boolean;
  addOrder: (input: NewOrderInput, persisted?: PersistedOrderInfo) => Order;
  findOrder: (orderNumber: string) => Order | undefined;
}

const OrdersContext = createContext<OrdersContextValue | undefined>(undefined);

export function OrdersProvider({ children }: { children: ReactNode }) {
  const { user, loading: authLoading } = useAuth();
  const storageKey = useMemo(
    () => getScopedStorageKey(STORAGE_KEYS.orders, user?.supabaseUid),
    [user?.supabaseUid],
  );
  const [orders, setOrders] = useState<Order[]>([]);
  const [loadedStorageKey, setLoadedStorageKey] = useState<string | null>(null);
  const ready = !authLoading && loadedStorageKey === storageKey;

  useEffect(() => {
    if (authLoading) return;
    setOrders(readStorage<Order[]>(storageKey, []));
    setLoadedStorageKey(storageKey);
  }, [authLoading, storageKey]);

  useEffect(() => {
    if (ready) writeStorage(storageKey, orders);
  }, [orders, ready, storageKey]);

  const addOrder = useCallback((input: NewOrderInput, persisted?: PersistedOrderInfo) => {
    const order: Order = {
      id: persisted?.id ?? Date.now(),
      orderNumber: persisted?.orderNumber ?? String(1000 + Math.floor(Math.random() * 9000)),
      createdAt: persisted?.createdAt ?? new Date().toISOString(),
      status: (persisted?.status ?? "new") as OrderStatus,
      ...input,
      total: persisted?.total ?? input.total,
    };
    if (ready) setOrders((prev) => [order, ...prev]);
    return order;
  }, [ready]);

  const visibleOrders = ready ? orders : [];
  const findOrder = useCallback(
    (orderNumber: string) => visibleOrders.find((order) => order.orderNumber === orderNumber),
    [visibleOrders],
  );

  const value: OrdersContextValue = { orders: visibleOrders, ready, addOrder, findOrder };
  return <OrdersContext.Provider value={value}>{children}</OrdersContext.Provider>;
}

export function useOrders(): OrdersContextValue {
  const context = useContext(OrdersContext);
  if (!context) {
    throw new Error("useOrders должен использоваться внутри <OrdersProvider>");
  }
  return context;
}
