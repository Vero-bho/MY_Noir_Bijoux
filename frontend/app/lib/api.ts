import { getSupabaseClient, isSupabaseConfigured } from "./supabase";

const RAW_BASE = (import.meta.env.VITE_API_URL as string | undefined) ?? "/api";

export const API_BASE = RAW_BASE.replace(/\/$/, "");

async function request<T>(path: string, init?: RequestInit, timeoutMs = 2500): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const headers = new Headers(init?.headers);
    if (init?.body !== undefined && !headers.has("Content-Type")) {
      headers.set("Content-Type", "application/json");
    }

    if (typeof window !== "undefined" && isSupabaseConfigured && !headers.has("Authorization")) {
      const { data, error } = await getSupabaseClient().auth.getSession();
      if (!error && data.session?.access_token) {
        headers.set("Authorization", `Bearer ${data.session.access_token}`);
      }
    }

    const response = await fetch(`${API_BASE}${path}`, {
      ...init,
      headers,
      signal: init?.signal ?? controller.signal,
    });

    if (!response.ok) {
      const errorBody = await response.json().catch(() => null) as { message?: unknown } | null;
      const message = typeof errorBody?.message === "string"
        ? errorBody.message
        : `Запрос ${path} завершился со статусом ${response.status}`;
      const requestError = new Error(message);
      Object.assign(requestError, { status: response.status });
      throw requestError;
    }

    return (await response.json()) as T;
  } finally {
    clearTimeout(timer);
  }
}

export const api = {
  get: <T>(path: string, timeoutMs = 2500) => request<T>(path, undefined, timeoutMs),
  post: <T>(path: string, body: unknown, timeoutMs = 2500) =>
    request<T>(path, { method: "POST", body: JSON.stringify(body) }, timeoutMs),
  patch: <T>(path: string, body: unknown) =>
    request<T>(path, { method: "PATCH", body: JSON.stringify(body) }),
  remove: <T>(path: string) => request<T>(path, { method: "DELETE" }),
};

export async function tryApi<T>(call: () => Promise<T>, fallback: T): Promise<{ data: T; online: boolean }> {
  try {
    const data = await call();
    return { data, online: true };
  } catch {
    return { data: fallback, online: false };
  }
}
