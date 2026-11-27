import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

import type { CartItem, SavedBuild } from "~/types";
import { demoBuilds } from "~/data/demoBuilds";
import { readUserStorage, userStorageKey, writeStorage, STORAGE_KEYS } from "~/lib/storage";
import { useAuth } from "~/hooks/useAuth";

interface BuildsContextValue {
  builds: SavedBuild[];
  ready: boolean;
  saveBuild: (build: SavedBuild) => void;
  removeBuild: (id: string) => void;
  isSaved: (article: string) => boolean;
  toCartItem: (build: SavedBuild) => Omit<CartItem, "quantity">;
}

interface ScopedBuildsState {
  key: string;
  builds: SavedBuild[];
}

const BuildsContext = createContext<BuildsContextValue | undefined>(undefined);

export function BuildsProvider({ children }: { children: ReactNode }) {
  const { user, loading: authLoading } = useAuth();
  const userId = user?.supabaseUid ?? null;
  const storageKey = userStorageKey(STORAGE_KEYS.builds, userId);
  const [storedState, setStoredState] = useState<ScopedBuildsState | null>(null);

  const ready = !authLoading && storedState?.key === storageKey;
  const builds = ready ? storedState.builds : [];

  useEffect(() => {
    if (authLoading) return;

    const fallback = userId ? [] : demoBuilds;
    setStoredState({
      key: storageKey,
      builds: readUserStorage<SavedBuild[]>(STORAGE_KEYS.builds, userId, fallback),
    });
  }, [authLoading, storageKey, userId]);

  useEffect(() => {
    if (ready) writeStorage(storageKey, builds);
  }, [builds, ready, storageKey]);

  const saveBuild = useCallback((build: SavedBuild) => {
    if (!ready) return;
    setStoredState((previous) => {
      const currentBuilds = previous?.key === storageKey ? previous.builds : [];
      return {
        key: storageKey,
        builds: [build, ...currentBuilds.filter((row) => row.id !== build.id)],
      };
    });
  }, [ready, storageKey]);

  const removeBuild = useCallback((id: string) => {
    if (!ready) return;
    setStoredState((previous) => {
      if (!previous || previous.key !== storageKey) return previous;
      return { ...previous, builds: previous.builds.filter((row) => row.id !== id) };
    });
  }, [ready, storageKey]);

  const isSaved = useCallback(
    (article: string) => builds.some((row) => row.article === article),
    [builds],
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

  const value: BuildsContextValue = { builds, ready, saveBuild, removeBuild, isSaved, toCartItem };
  return <BuildsContext.Provider value={value}>{children}</BuildsContext.Provider>;
}

export function useBuilds(): BuildsContextValue {
  const context = useContext(BuildsContext);
  if (!context) {
    throw new Error("useBuilds должен использоваться внутри <BuildsProvider>");
  }
  return context;
}
