import { createClient, type User as SupabaseUser } from "@supabase/supabase-js";

import { env } from "../../config/env";
import { prisma } from "../../prisma/client";
import { AppError } from "../../utils/AppError";

let supabaseAuthClient: ReturnType<typeof createClient> | undefined;

function getSupabaseAuthClient() {
  if (!env.supabaseUrl || !env.supabaseAnonKey) {
    throw new AppError(503, "Авторизация Supabase не настроена на backend");
  }

  if (!supabaseAuthClient) {
    supabaseAuthClient = createClient(env.supabaseUrl, env.supabaseAnonKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
        detectSessionInUrl: false,
      },
    });
  }

  return supabaseAuthClient;
}

export async function verifySupabaseAccessToken(accessToken: string): Promise<SupabaseUser> {
  let result: Awaited<ReturnType<ReturnType<typeof getSupabaseAuthClient>["auth"]["getUser"]>>;
  try {
    result = await getSupabaseAuthClient().auth.getUser(accessToken);
  } catch {
    throw new AppError(503, "Сервис авторизации Supabase временно недоступен");
  }

  const { data, error } = result;
  if (error || !data.user) {
    const status = error?.status === 400 || error?.status === 401 ? 401 : 503;
    throw new AppError(
      status,
      status === 401
        ? "Сессия недействительна или истекла. Войдите снова."
        : "Не удалось проверить сессию в Supabase. Попробуйте позже.",
    );
  }
  return data.user;
}

export async function syncApplicationUser(authUser: SupabaseUser) {
  const email = authUser.email?.trim().toLowerCase();
  if (!email || email.length > 150) {
    throw new AppError(400, "Для аккаунта Supabase нужен e-mail длиной не более 150 символов");
  }

  const metadata = authUser.user_metadata as Record<string, unknown>;
  const fullNameValue = metadata.full_name ?? metadata.name;
  const fullName = (typeof fullNameValue === "string" && fullNameValue.trim()
    ? fullNameValue.trim()
    : email).slice(0, 150);
  const phoneValue = metadata.phone;
  const phone = typeof phoneValue === "string" && phoneValue.trim()
    ? phoneValue.trim().slice(0, 30)
    : null;
  const avatarValue = metadata.avatar_url;
  const avatarUrl = typeof avatarValue === "string" && avatarValue.trim()
    ? avatarValue.trim().slice(0, 400)
    : null;
  const profileData = { email, fullName, phone, avatarUrl };

  const bySupabaseUid = await prisma.user.findUnique({ where: { supabaseUid: authUser.id } });
  if (bySupabaseUid) {
    const changed =
      bySupabaseUid.email !== email ||
      bySupabaseUid.fullName !== fullName ||
      bySupabaseUid.phone !== phone ||
      bySupabaseUid.avatarUrl !== avatarUrl;
    if (!changed) return bySupabaseUid;
    return prisma.user.update({ where: { id: bySupabaseUid.id }, data: profileData });
  }

  // Link an existing row only after Supabase confirms ownership of the e-mail.
  const byEmail = await prisma.user.findFirst({
    where: { email: { equals: email, mode: "insensitive" } },
  });
  if (byEmail) {
    if (byEmail.supabaseUid && byEmail.supabaseUid !== authUser.id) {
      throw new AppError(409, "Этот e-mail уже связан с другим аккаунтом");
    }
    if (!authUser.email_confirmed_at) {
      throw new AppError(403, "Подтвердите e-mail перед подключением существующего профиля");
    }

    // Keep any legacy password value intact; it is no longer used for authentication.
    return prisma.user.update({
      where: { id: byEmail.id },
      data: { ...profileData, supabaseUid: authUser.id },
    });
  }

  // Upsert by Supabase UID makes the first profile sync safe under concurrent API requests.
  return prisma.user.upsert({
    where: { supabaseUid: authUser.id },
    create: {
      supabaseUid: authUser.id,
      ...profileData,
      password: null,
    },
    update: profileData,
  });
}
