import { isSupabaseConfigured } from "./supabase";

export function authErrorMessage(error: unknown): string {
  const message = error instanceof Error ? error.message : String(error ?? "");
  const normalized = message.toLowerCase();

  if (!isSupabaseConfigured || normalized.includes("supabase auth не настроен")) {
    return "Авторизация не настроена: добавьте URL проекта и публичный ключ Supabase в frontend/.env.";
  }
  if (normalized.includes("invalid login credentials") || normalized.includes("invalid email or password")) {
    return "Неверный e-mail или пароль.";
  }
  if (normalized.includes("email not confirmed")) {
    return "Подтвердите e-mail по ссылке из письма, затем войдите снова.";
  }
  if (normalized.includes("already registered") || normalized.includes("user already exists")) {
    return "Аккаунт с таким e-mail уже зарегистрирован. Попробуйте войти.";
  }
  if (normalized.includes("rate limit") || normalized.includes("too many requests")) {
    return "Слишком много попыток. Подождите немного и попробуйте снова.";
  }

  return message || "Не удалось выполнить запрос. Проверьте подключение и попробуйте ещё раз.";
}
