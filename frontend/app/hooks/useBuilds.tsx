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
import { demoBuilds } from "~/data/demoBuilds";
import { getScopedStorageKey, STORAGE_KEYS, readStorage, writeStorage } from "~/lib/storage";
import { useAuth } from "./useAuth";

interface BuildsContextValue {
  builds: SavedBuild[];
  ready: boolean;
  saveBuild: (build: SavedBuild) => void;
  removeBuild: (id: string) => void;
  isSaved: (article: string) => boolean;
  toCartItem: (build: SavedBuild) => Omit<CartItem, "quantity">;
}

const BuildsContext = createContext<BuildsContextValue | undefined>(undefined);

export function BuildsProvider({ children }: { children: ReactNode }) {
  const { user, loading: authLoading } = useAuth();
  const isGuest = !user?.supabaseUid;
  const storageKey = useMemo(
    () => getScopedStorageKey(STORAGE_KEYS.builds, user?.supabaseUid),
    [user?.supabaseUid],
  );
  const [builds, setBuilds] = useState<SavedBuild[]>([]);
  const [loadedStorageKey, setLoadedStorageKey] = useState<string | null>(null);
  const ready = !authLoading && loadedStorageKey === storageKey;

  useEffect(() => {
    if (authLoading) return;

    // Demo content is shown only in the guest area. It is never exposed as an
    // account's saved data.
    const fallback = isGuest ? demoBuilds : [];
    setBuilds(readStorage<SavedBuild[]>(storageKey, fallback));
    setLoadedStorageKey(storageKey);
  }, [authLoading, isGuest, storageKey]);

  useEffect(() => {
    if (ready) writeStorage(storageKey, builds);
  }, [builds, ready, storageKey]);

  const saveBuild = useCallback((build: SavedBuild) => {
    if (!ready) return;
    setBuilds((prev) => [build, ...prev.filter((row) => row.id !== build.id)]);
  }, [ready]);

  const removeBuild = useCallback((id: string) => {
    if (!ready) return;
    setBuilds((prev) => prev.filter((row) => row.id !== id));
  }, [ready]);

  const visibleBuilds = ready ? builds : [];
  const isSaved = useCallback(
    (article: string) => visibleBuilds.some((row) => row.article === article),
    [visibleBuilds],
  );

  const toCartItem = useCallback(
    (build: SavedBuild): Omit<CartItem, "quantity"> => ({
      key: `build-${build.article}`,
      kind: "build",
      id: Number(build.id.replace(/\D/g, "")) || Date.now(),
      name: `${build.jewelryTitle} (авторская сборка ${build.article})`,
      price: build.totalPrice,
      article: build.article,
      image: build.components.find((component) => component.image)?.image,
      buildComponents: build.components,
    }),
    [],
  );

  const value: BuildsContextValue = {
    builds: visibleBuilds,
    ready,
    saveBuild,
    removeBuild,
    isSaved,
    toCartItem,
  };
  return <BuildsContext.Provider value={value}>{children}</BuildsContext.Provider>;
}

export function useBuilds(): BuildsContextValue {
  const context = useContext(BuildsContext);
  if (!context) {
    throw new Error("useBuilds должен использоваться внутри <BuildsProvider>");
  }
  return context;
}
