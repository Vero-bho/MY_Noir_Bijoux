import { useRef, useState, type ChangeEvent } from "react";
import { Link, useNavigate } from "react-router";
import type { Route } from "./+types/profile.settings";

import ProfileSidebar from "~/components/ProfileSidebar";
import Button from "~/components/ui/Button";
import Input from "~/components/ui/Input";
import SectionTitle from "~/components/ui/SectionTitle";
import { useAuth } from "~/hooks/useAuth";

export function meta({}: Route.MetaArgs) {
  return [{ title: "Настройки профиля — Noir Bijoux", name: "robots", content: "noindex, nofollow" }];
}

export default function ProfileSettingsPage() {
  const { user, loading, profileError, signOut, updateAvatar } = useAuth();
  const navigate = useNavigate();
  const avatarInputRef = useRef<HTMLInputElement>(null);
  const [loggingOut, setLoggingOut] = useState(false);
  const [avatarUploading, setAvatarUploading] = useState(false);
  const [avatarNotice, setAvatarNotice] = useState("");
  const [avatarError, setAvatarError] = useState("");
  const [notice, setNotice] = useState("");

  const logOut = async () => {
    setLoggingOut(true);
    setNotice("");
    try {
      await signOut();
      navigate("/", { replace: true });
    } catch {
      setNotice("Не удалось завершить сессию. Проверьте подключение и попробуйте ещё раз.");
    } finally {
      setLoggingOut(false);
    }
  };

  const chooseAvatar = () => avatarInputRef.current?.click();

  const handleAvatarChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = "";
    if (!file) return;

    setAvatarNotice("");
    setAvatarError("");
    setAvatarUploading(true);
    try {
      await updateAvatar(file);
      setAvatarNotice("Фото профиля обновлено.");
    } catch (error) {
      setAvatarError(error instanceof Error ? error.message : "Не удалось загрузить фото профиля.");
    } finally {
      setAvatarUploading(false);
    }
  };

  return (
    <section className="mx-auto w-full max-w-7xl px-6 py-10 md:py-16">
      <SectionTitle title="Настройки профиля" subtitle="Ваш аккаунт Noir Bijoux" />

      <div className="grid gap-8 lg:grid-cols-[280px_1fr]">
        <ProfileSidebar />
        <div className="space-y-6 rounded-2xl border border-brand-plum bg-brand-purple/40 p-6">
          {loading ? (
            <p className="text-lg text-brand-mauve" role="status">Проверяем сессию…</p>
          ) : user ? (
            <>
              <p className="text-lg text-brand-mauve">
                Аккаунт защищён Supabase Auth. E-mail, имя и телефон отображаются из профиля; пароль хранится только в Supabase Auth.
              </p>
              <div className="flex flex-col gap-5 rounded-xl border border-brand-plum bg-brand-bg/30 p-5 sm:flex-row sm:items-center">
                <div className="relative flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-brand-mauve bg-brand-plum text-4xl text-brand-mauve">
                  <span>𝒩</span>
                  {user.avatarUrl && (
                    <img
                      src={user.avatarUrl}
                      alt="Фото профиля"
                      className="absolute inset-0 h-full w-full object-cover"
                      onError={(event) => { event.currentTarget.style.display = "none"; }}
                    />
                  )}
                </div>
                <div className="space-y-3">
                  <div>
                    <p className="text-xl text-brand-white">Фото профиля</p>
                    <p className="text-sm text-brand-mauve/80">JPG, PNG или WebP, не больше 5 МБ.</p>
                  </div>
                  <input
                    ref={avatarInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="sr-only"
                    aria-label="Выберите фото профиля"
                    onChange={handleAvatarChange}
                  />
                  <Button type="button" variant="outline" disabled={avatarUploading} onClick={chooseAvatar}>
                    {avatarUploading ? "Загружаем фото…" : user.avatarUrl ? "Изменить фото" : "Выбрать фото"}
                  </Button>
                  {avatarNotice && <p className="text-sm text-emerald-200" role="status">{avatarNotice}</p>}
                  {avatarError && <p className="text-sm text-red-200" role="alert">{avatarError}</p>}
                </div>
              </div>
              {profileError && <p className="rounded-xl border border-amber-700/70 p-4 text-amber-200" role="status">{profileError}</p>}
              <div className="grid gap-5 sm:grid-cols-2">
                <Input label="Имя" disabled value={user.fullName} />
                <Input label="Телефон" disabled value={user.phone ?? ""} placeholder="Не указан" />
              </div>
              <Input label="E-mail" type="email" disabled value={user.email} />
              <div className="flex flex-wrap gap-3">
                <Button type="button" variant="outline" disabled={loggingOut} onClick={logOut}>
                  {loggingOut ? "Выходим…" : "Выйти из аккаунта"}
                </Button>
                <Button to="/profile/history" variant="ghost">Мои заказы</Button>
              </div>
            </>
          ) : (
            <>
              <p className="text-lg text-brand-mauve">
                Войдите или создайте аккаунт через Supabase Auth. Оформлять заказ можно и без регистрации.
              </p>
              <div className="flex flex-wrap gap-3">
                <Button to="/login">Войти</Button>
                <Button to="/register" variant="outline">Создать аккаунт</Button>
              </div>
            </>
          )}

          {notice && <p className="rounded-xl border border-red-400/70 p-4 text-red-200" role="alert">{notice}</p>}
          <p className="text-sm text-brand-mauve/70">
            <Link to="/profile/history" className="hover:text-brand-white">Перейти к истории заказов</Link>
          </p>
        </div>
      </div>
    </section>
  );
}
