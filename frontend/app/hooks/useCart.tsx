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
import { readUserStorage, userStorageKey, writeStorage, STORAGE_KEYS } from "~/lib/storage";
import { useAuth } from "~/hooks/useAuth";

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

interface ScopedCartState {
  key: string;
  items: CartItem[];
}

const CartContext = createContext<CartContextValue | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  const { user, loading: authLoading } = useAuth();
  const userId = user?.supabaseUid ?? null;
  const storageKey = userStorageKey(STORAGE_KEYS.cart, userId);
  const [storedState, setStoredState] = useState<ScopedCartState | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const ready = !authLoading && storedState?.key === storageKey;
  const items = ready ? storedState.items : [];

  useEffect(() => {
    if (authLoading) return;

    const storedCart = readUserStorage<CartItem[]>(STORAGE_KEYS.cart, userId, []);
    const storedBuilds = readUserStorage<SavedBuild[]>(STORAGE_KEYS.builds, userId, []);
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

    setStoredState({ key: storageKey, items: hydratedCart });
  }, [authLoading, storageKey, userId]);

  useEffect(() => {
    if (ready) writeStorage(storageKey, items);
  }, [items, ready, storageKey]);

  const showToast = useCallback((message: string) => {
    setToast(message);
    window.setTimeout(() => setToast(null), 2500);
  }, []);

  const addItem = useCallback(
    (item: Omit<CartItem, "quantity">, quantity = 1) => {
      if (!ready) {
        showToast("Загружаем вашу корзину — попробуйте ещё раз через секунду.");
        return;
      }

      setStoredState((previous) => {
        const currentItems = previous?.key === storageKey ? previous.items : [];
        const existing = currentItems.find((row) => row.key === item.key);
        const nextItems = existing
          ? currentItems.map((row) =>
              row.key === item.key ? { ...row, ...item, quantity: row.quantity + quantity } : row,
            )
          : [...currentItems, { ...item, quantity }];
        return { key: storageKey, items: nextItems };
      });
      showToast(`${item.name} — добавлено в корзину`);
    },
    [ready, showToast, storageKey],
  );

  const removeItem = useCallback((key: string) => {
    if (!ready) return;
    setStoredState((previous) => {
      if (!previous || previous.key !== storageKey) return previous;
      return { ...previous, items: previous.items.filter((row) => row.key !== key) };
    });
  }, [ready, storageKey]);

  const updateQuantity = useCallback(
    (key: string, quantity: number) => {
      if (!ready) return;
      if (quantity <= 0) {
        removeItem(key);
        return;
      }
      setStoredState((previous) => {
        if (!previous || previous.key !== storageKey) return previous;
        return {
          ...previous,
          items: previous.items.map((row) => (row.key === key ? { ...row, quantity } : row)),
        };
      });
    },
    [ready, removeItem, storageKey],
  );

  const clearCart = useCallback(() => {
    if (!ready) return;
    setStoredState((previous) =>
      previous?.key === storageKey ? { ...previous, items: [] } : previous,
    );
  }, [ready, storageKey]);

  const count = useMemo(() => items.reduce((sum, row) => sum + row.quantity, 0), [items]);
  const total = useMemo(() => items.reduce((sum, row) => sum + row.price * row.quantity, 0), [items]);

  const value: CartContextValue = {
    items,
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
