import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import type { Session } from "@supabase/supabase-js";

import { api } from "~/lib/api";
import { getSupabaseClient, isSupabaseConfigured } from "~/lib/supabase";

export interface AuthUser {
  id: number | null;
  supabaseUid: string;
  email: string;
  fullName: string;
  phone: string | null;
  avatarUrl: string | null;
  role: string;
}

interface AuthContextValue {
  user: AuthUser | null;
  loading: boolean;
  profileError: string | null;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (input: { fullName: string; email: string; phone?: string; password: string }) => Promise<{
    needsEmailConfirmation: boolean;
  }>;
  signOut: () => Promise<void>;
  updateAvatar: (file: File) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function userFromSession(session: Session): AuthUser {
  const metadata = session.user.user_metadata as Record<string, unknown>;
  const fullNameValue = metadata.full_name ?? metadata.name;
  const phoneValue = metadata.phone;
  const avatarValue = metadata.avatar_url;

  return {
    id: null,
    supabaseUid: session.user.id,
    email: session.user.email ?? "",
    fullName:
      typeof fullNameValue === "string" && fullNameValue.trim()
        ? fullNameValue.trim()
        : session.user.email ?? "Профиль",
    phone: typeof phoneValue === "string" && phoneValue.trim() ? phoneValue.trim() : null,
    avatarUrl: typeof avatarValue === "string" && avatarValue.trim() ? avatarValue.trim() : null,
    role: "client",
  };
}

function avatarStoragePath(url: string | null | undefined, userId: string): string | null {
  if (!url) return null;
  try {
    const marker = "/storage/v1/object/public/avatars/";
    const pathname = new URL(url).pathname;
    const markerIndex = pathname.indexOf(marker);
    if (markerIndex < 0) return null;
    const path = decodeURIComponent(pathname.slice(markerIndex + marker.length));
    return path.startsWith(`${userId}/`) ? path : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [profileError, setProfileError] = useState<string | null>(null);

  useEffect(() => {
    if (!isSupabaseConfigured) {
      setLoading(false);
      return;
    }

    let mounted = true;
    let authEventReceived = false;
    const supabase = getSupabaseClient();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      authEventReceived = true;
      if (!mounted) return;
      setSession(nextSession);
      setUser(nextSession ? userFromSession(nextSession) : null);
      setProfileError(null);
      setLoading(false);
    });

    void supabase.auth
      .getSession()
      .then(({ data, error }) => {
        if (!mounted || authEventReceived) return;
        if (error) {
          setSession(null);
          setUser(null);
          setProfileError("Не удалось восстановить сессию. Войдите в аккаунт ещё раз.");
        } else {
          setSession(data.session);
          setUser(data.session ? userFromSession(data.session) : null);
        }
        setLoading(false);
      })
      .catch(() => {
        if (!mounted || authEventReceived) return;
        setSession(null);
        setUser(null);
        setProfileError("Не удалось восстановить сессию. Войдите в аккаунт ещё раз.");
        setLoading(false);
      });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    const accessToken = session?.access_token;
    if (!accessToken) return;

    let active = true;
    void api
      .get<AuthUser>("/auth/me", 12000)
      .then((profile) => {
        if (!active) return;
        setUser(profile);
        setProfileError(null);
      })
      .catch(() => {
        if (active) setProfileError("Не удалось обновить данные профиля. Попробуйте ещё раз.");
      });

    return () => {
      active = false;
    };
  }, [session?.access_token]);

  const signIn = useCallback(async (email: string, password: string) => {
    const { data, error } = await getSupabaseClient().auth.signInWithPassword({
      email: email.trim().toLowerCase(),
      password,
    });
    if (error) throw error;

    setSession(data.session);
    setUser(data.session ? userFromSession(data.session) : null);
    setProfileError(null);
  }, []);

  const signUp = useCallback(
    async ({ fullName, email, phone, password }: {
      fullName: string;
      email: string;
      phone?: string;
      password: string;
    }) => {
      const emailRedirectTo =
        typeof window !== "undefined" ? new URL("/login", window.location.origin).toString() : undefined;
      const { data, error } = await getSupabaseClient().auth.signUp({
        email: email.trim().toLowerCase(),
        password,
        options: {
          data: {
            full_name: fullName.trim(),
            ...(phone?.trim() ? { phone: phone.trim() } : {}),
          },
          ...(emailRedirectTo ? { emailRedirectTo } : {}),
        },
      });
      if (error) throw error;

      setSession(data.session);
      setUser(data.session ? userFromSession(data.session) : null);
      setProfileError(null);
      return { needsEmailConfirmation: !data.session };
    },
    [],
  );

  const updateAvatar = useCallback(async (file: File) => {
    if (!session?.user) throw new Error("Войдите в аккаунт, чтобы изменить фото профиля.");
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      throw new Error("Выберите изображение в формате JPG, PNG или WebP.");
    }
    if (file.size > 5 * 1024 * 1024) {
      throw new Error("Размер фотографии не должен превышать 5 МБ.");
    }

    const extension = file.type === "image/png" ? "png" : file.type === "image/webp" ? "webp" : "jpg";
    const path = `${session.user.id}/${Date.now()}-${Math.random().toString(36).slice(2)}.${extension}`;
    const supabase = getSupabaseClient();
    const bucket = supabase.storage.from("avatars");
    const { data: uploaded, error: uploadError } = await bucket.upload(path, file, {
      cacheControl: "3600",
      contentType: file.type,
      upsert: false,
    });
    if (uploadError) throw new Error(uploadError.message);

    const { data: publicData } = bucket.getPublicUrl(uploaded.path);
    const { data, error: updateError } = await supabase.auth.updateUser({
      data: { avatar_url: publicData.publicUrl },
    });
    if (updateError) {
      await bucket.remove([uploaded.path]);
      throw updateError;
    }

    const metadata = data.user?.user_metadata as Record<string, unknown> | undefined;
    const avatarUrl = typeof metadata?.avatar_url === "string" ? metadata.avatar_url : publicData.publicUrl;
    const previousPath = avatarStoragePath(user?.avatarUrl, session.user.id);

    setUser((previous) => previous ? { ...previous, avatarUrl } : previous);
    setProfileError(null);

    if (previousPath && previousPath !== uploaded.path) {
      await bucket.remove([previousPath]);
    }

    try {
      const profile = await api.get<AuthUser>("/auth/me", 12000);
      setUser(profile);
    } catch {
      setProfileError("Фото загружено, но данные профиля не удалось обновить. Попробуйте ещё раз.");
    }
  }, [session?.user.id, user?.avatarUrl]);

  const signOut = useCallback(async () => {
    const { error } = await getSupabaseClient().auth.signOut({ scope: "local" });
    if (error) throw error;
    setSession(null);
    setUser(null);
    setProfileError(null);
  }, []);

  const value: AuthContextValue = { user, loading, profileError, signIn, signUp, signOut, updateAvatar };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth должен использоваться внутри <AuthProvider>");
  return context;
}
