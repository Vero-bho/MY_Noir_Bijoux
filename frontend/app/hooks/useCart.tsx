import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import type { CartItem, SavedBuild } from "~/types";
import { getScopedStorageKey, STORAGE_KEYS, readStorage, writeStorage } from "~/lib/storage";
import { useAuth } from "./useAuth";

interface CartContextValue {
  items: CartItem[];
  count: number;
  total: number;
  ready: boolean;
  toast: string | null;
  addItem: (item: Omit<CartItem, "quantity">, quantity?: number) => void;
  removeItem: (key: string) => void;
  updateQuantity: (key: string, quantity: number) => void;
  clearCart: () => void;
  showToast: (message: string) => void;
}

const CartContext = createContext<CartContextValue | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  const { user, loading: authLoading } = useAuth();
  const storageKey = useMemo(
    () => getScopedStorageKey(STORAGE_KEYS.cart, user?.supabaseUid),
    [user?.supabaseUid],
  );
  const buildsStorageKey = useMemo(
    () => getScopedStorageKey(STORAGE_KEYS.builds, user?.supabaseUid),
    [user?.supabaseUid],
  );

  const [items, setItems] = useState<CartItem[]>([]);
  const [loadedStorageKey, setLoadedStorageKey] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const ready = !authLoading && loadedStorageKey === storageKey;

  useEffect(() => {
    if (authLoading) return;

    const storedCart = readStorage<CartItem[]>(storageKey, []);
    const storedBuilds = readStorage<SavedBuild[]>(buildsStorageKey, []);
    const hydratedCart = storedCart.map((item) => {
      if (item.kind !== "build" || item.buildComponents?.length || !item.article) return item;
      const build = storedBuilds.find((savedBuild) => savedBuild.article === item.article);
      if (!build) return item;
      return {
        ...item,
        image: item.image ?? build.components.find((component) => component.image)?.image,
        buildComponents: build.components,
      };
    });

    setItems(hydratedCart);
    setLoadedStorageKey(storageKey);
  }, [authLoading, buildsStorageKey, storageKey]);

  useEffect(() => {
    if (ready) writeStorage(storageKey, items);
  }, [items, ready, storageKey]);

  const showToast = useCallback((message: string) => {
    setToast(message);
    window.setTimeout(() => setToast(null), 2500);
  }, []);

  const addItem = useCallback(
    (item: Omit<CartItem, "quantity">, quantity = 1) => {
      if (!ready) return;
      setItems((prev) => {
        const existing = prev.find((row) => row.key === item.key);
        if (existing) {
          return prev.map((row) =>
            row.key === item.key ? { ...row, ...item, quantity: row.quantity + quantity } : row,
          );
        }
        return [...prev, { ...item, quantity }];
      });
      showToast(`${item.name} — добавлено в корзину`);
    },
    [ready, showToast],
  );

  const removeItem = useCallback((key: string) => {
    if (!ready) return;
    setItems((prev) => prev.filter((row) => row.key !== key));
  }, [ready]);

  const updateQuantity = useCallback(
    (key: string, quantity: number) => {
      if (!ready) return;
      if (quantity <= 0) {
        removeItem(key);
        return;
      }
      setItems((prev) => prev.map((row) => (row.key === key ? { ...row, quantity } : row)));
    },
    [ready, removeItem],
  );

  const clearCart = useCallback(() => {
    if (ready) setItems([]);
  }, [ready]);

  const visibleItems = ready ? items : [];
  const count = useMemo(() => visibleItems.reduce((sum, row) => sum + row.quantity, 0), [visibleItems]);
  const total = useMemo(
    () => visibleItems.reduce((sum, row) => sum + row.price * row.quantity, 0),
    [visibleItems],
  );

  const value: CartContextValue = {
    items: visibleItems,
    count,
    total,
    ready,
    toast,
    addItem,
    removeItem,
    updateQuantity,
    clearCart,
    showToast,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart должен использоваться внутри <CartProvider>");
  }
  return context;
}
