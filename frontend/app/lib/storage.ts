export function readStorage<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function writeStorage<T>(key: string, value: T): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage can be unavailable in private browsing or when the quota is exceeded.
  }
}

export function removeStorage(key: string): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(key);
  } catch {
    // Storage can be unavailable in private browsing.
  }
}

/**
 * Keep browser-persisted account data separate for every Supabase identity.
 * Unauthenticated data is isolated under the guest scope and is never copied
 * into a signed-in account automatically.
 */
export function getScopedStorageKey(key: string, supabaseUid?: string | null): string {
  const scope = supabaseUid ? `user:${encodeURIComponent(supabaseUid)}` : "guest";
  return `${key}:${scope}`;
}

export const STORAGE_KEYS = {
  cart: "noir-bijoux:cart",
  builds: "noir-bijoux:builds",
  orders: "noir-bijoux:orders",
} as const;
