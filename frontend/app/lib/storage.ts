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

  }
}

export function removeStorage(key: string): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(key);
  } catch {

  }
}

export function userStorageKey(key: string, userId: string | null): string {
  return `${key}:${userId ? `user:${encodeURIComponent(userId)}` : "guest"}`;
}

/**
 * Reads account-scoped data. Old unscoped data is migrated to the guest bucket,
 * never to an account, because its original owner cannot be determined safely.
 */
export function readUserStorage<T>(key: string, userId: string | null, fallback: T): T {
  const scopedKey = userStorageKey(key, userId);
  const scopedValue = readStorage<T | null>(scopedKey, null);
  if (scopedValue !== null) return scopedValue;

  if (userId === null) {
    const legacyValue = readStorage<T | null>(key, null);
    if (legacyValue !== null) {
      writeStorage(scopedKey, legacyValue);
      removeStorage(key);
      return legacyValue;
    }
  }

  return fallback;
}

export const STORAGE_KEYS = {
  cart: "noir-bijoux:cart",
  builds: "noir-bijoux:builds",
  orders: "noir-bijoux:orders",
} as const;
