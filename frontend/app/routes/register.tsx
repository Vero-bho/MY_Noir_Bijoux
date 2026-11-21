import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router";
import type { Route } from "./+types/register";

import Button from "~/components/ui/Button";
import Input from "~/components/ui/Input";
import { useAuth } from "~/hooks/useAuth";
import { authErrorMessage } from "~/lib/authError";
import { isSupabaseConfigured } from "~/lib/supabase";

export function meta({}: Route.MetaArgs) {
  return [{ title: "Регистрация — Noir Bijoux", name: "robots", content: "noindex, nofollow" }];
}

export default function RegisterPage() {
  const { signUp } = useAuth();
  const navigate = useNavigate();
  const [notice, setNotice] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting) return;

    const form = event.currentTarget;
    const values = new FormData(form);
    const fullName = String(values.get("fullName") ?? "").trim();
    const email = String(values.get("email") ?? "").trim();
    const phone = String(values.get("phone") ?? "").trim();
    const password = String(values.get("password") ?? "");
    const repeatedPassword = String(values.get("repeatedPassword") ?? "");

    if (fullName.length < 2) {
      setNotice("Укажите имя не короче двух символов.");
      return;
    }
    if (password.length < 8) {
      setNotice("Пароль должен содержать не менее 8 символов.");
      return;
    }
    if (password !== repeatedPassword) {
      setNotice("Пароли не совпадают.");
      return;
    }

    setSubmitting(true);
    setNotice("");
    try {
      const result = await signUp({ fullName, email, phone, password });
      if (result.needsEmailConfirmation) {
        setNotice("Аккаунт создан. Проверьте почту и подтвердите адрес по ссылке, затем войдите.");
        form.reset();
      } else {
        navigate("/profile/history", { replace: true });
      }
    } catch (error) {
      setNotice(authErrorMessage(error));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="grid min-h-[calc(100vh-160px)] lg:grid-cols-2">
      <div className="hidden flex-col justify-center gap-6 border-r border-brand-plum bg-brand-purple/40 p-14 lg:flex">
        <p className="text-8xl leading-none text-brand-mauve">𝒩</p>
        <p className="text-3xl text-brand-white">Noir Bijoux</p>
        <p className="text-2xl text-brand-mauve">Сохраняйте историю заказов в своём аккаунте</p>
      </div>

      <div className="flex items-center justify-center p-8">
        <div className="w-full max-w-md">
          <h1 className="text-4xl font-normal">Создать аккаунт</h1>
          <p className="mb-10 mt-3 text-lg text-brand-mauve">Регистрация защищена Supabase Auth.</p>

          <form className="space-y-5" onSubmit={submit}>
            <Input label="Имя и фамилия" name="fullName" autoComplete="name" placeholder="Имя Фамилия" required />
            <Input label="E-mail" name="email" type="email" autoComplete="email" placeholder="mail@example.com" required />
            <Input label="Телефон" name="phone" type="tel" autoComplete="tel" placeholder="+7 (999) 000-00-00" />
            <Input label="Пароль" name="password" type="password" autoComplete="new-password" placeholder="Не менее 8 символов" minLength={8} required />
            <Input label="Повторите пароль" name="repeatedPassword" type="password" autoComplete="new-password" placeholder="Повторите пароль" minLength={8} required />
            <Button type="submit" fullWidth size="lg" disabled={!isSupabaseConfigured || submitting}>
              {submitting ? "Создаём аккаунт…" : "Зарегистрироваться"}
            </Button>
          </form>

          {!isSupabaseConfigured && (
            <p className="mt-5 rounded-xl border border-amber-700/70 bg-amber-950/30 p-4 text-amber-200" role="status">
              Supabase Auth не настроен. Заполните VITE_SUPABASE_URL и VITE_SUPABASE_ANON_KEY в frontend/.env и перезапустите frontend.
            </p>
          )}
          {notice && <p className="mt-5 rounded-xl border border-brand-plum p-4 text-brand-mauve" role="status">{notice}</p>}

          <p className="mt-8 text-center text-lg text-brand-mauve">
            Уже есть аккаунт? <Link to="/login" className="text-brand-white hover:text-brand-mauve">Войти</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
