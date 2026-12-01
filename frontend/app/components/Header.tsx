import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router";

import { useAuth } from "~/hooks/useAuth";
import { useCart } from "~/hooks/useCart";

const NAV_ITEMS = [
  { to: "/catalog", label: "Каталог" },
  { to: "/constructor", label: "Конструктор" },
  { to: "/about", label: "О мастере" },
  { to: "/profile/history", label: "Заказы" },
];

export default function Header() {
  const { count, toast, showToast } = useCart();
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const linkClass = ({ isActive }: { isActive: boolean }) =>
    isActive ? "text-brand-white" : "text-brand-mauve transition-colors hover:text-brand-white";

  const logOut = async () => {
    try {
      await signOut();
      setMenuOpen(false);
      showToast("Вы вышли из аккаунта");
      navigate("/");
    } catch {
      showToast("Не удалось завершить сессию. Попробуйте ещё раз.");
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b border-brand-plum bg-brand-purple/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3 py-3 sm:gap-6 sm:px-6 sm:py-5">
        <Link to="/" className="flex shrink-0 items-center gap-2 tracking-widest" aria-label="Noir Bijoux — на главную">
          <span className="text-4xl text-brand-mauve md:text-5xl" aria-hidden="true">𝒩</span>
          <span className="hidden whitespace-nowrap text-xl min-[380px]:inline sm:text-2xl md:text-3xl">Noir Bijoux</span>
        </Link>

        <nav aria-label="Основная навигация" className="hidden items-center gap-6 text-xl lg:flex">
          {NAV_ITEMS.map((item) => (
            <NavLink key={item.to} to={item.to} className={linkClass}>
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-2 text-base sm:gap-4 sm:text-lg md:text-xl">
          {user ? (
            <>
              <NavLink
                to="/profile/settings"
                aria-label={`Профиль ${user.fullName || user.email}`}
                className={({ isActive }) => `${linkClass({ isActive })} inline-flex items-center gap-2`}
                title={user.email}
              >
                <span className="relative flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full border border-brand-mauve bg-brand-plum text-sm text-brand-mauve">
                  <span>𝒩</span>
                  {user.avatarUrl && (
                    <img
                      src={user.avatarUrl}
                      alt=""
                      className="absolute inset-0 h-full w-full object-cover"
                      onError={(event) => { event.currentTarget.style.display = "none"; }}
                    />
                  )}
                </span>
                <span className="hidden max-w-32 truncate sm:inline">{user.fullName || "Профиль"}</span>
              </NavLink>
              <button type="button" onClick={logOut} className="hidden text-brand-mauve hover:text-brand-white md:inline">
                Выйти
              </button>
            </>
          ) : (
            <NavLink to="/login" className={linkClass}>
              Войти
            </NavLink>
          )}
          <NavLink
            to="/cart"
            aria-label={`Корзина, товаров: ${count}`}
            className={({ isActive }) => `${linkClass({ isActive })} inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap`}
          >
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className="h-6 w-6">
              <path strokeLinecap="round" strokeLinejoin="round" d="M3.5 4.5h2l2.1 10.1a2 2 0 0 0 2 1.6h7.8a2 2 0 0 0 1.9-1.4l1.3-6.3H6.2M10 20a.8.8 0 1 1-1.6 0 .8.8 0 0 1 1.6 0Zm8 0a.8.8 0 1 1-1.6 0 .8.8 0 0 1 1.6 0Z" />
            </svg>
            <span className="sm:hidden">{count}</span>
            <span className="hidden sm:inline">Корзина ({count})</span>
          </NavLink>
          <button
            type="button"
            aria-label={menuOpen ? "Закрыть меню" : "Открыть меню"}
            aria-controls="mobile-navigation"
            aria-expanded={menuOpen}
            className="shrink-0 rounded-md p-1 text-2xl text-brand-mauve lg:hidden"
            onClick={() => setMenuOpen((value) => !value)}
          >
            {menuOpen ? "×" : "☰"}
          </button>
        </div>
      </div>

      <nav
        id="mobile-navigation"
        aria-label="Мобильная навигация"
        className={`${menuOpen ? "flex" : "hidden"} flex-col gap-4 border-t border-brand-plum px-3 py-5 text-xl sm:px-6 lg:hidden`}
      >
        {NAV_ITEMS.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={linkClass}
            onClick={() => setMenuOpen(false)}
          >
            {item.label}
          </NavLink>
        ))}
        {user ? (
          <>
            <NavLink to="/profile/settings" className={linkClass} onClick={() => setMenuOpen(false)}>
              Профиль: {user.fullName || user.email}
            </NavLink>
            <button type="button" className="text-left text-brand-mauve hover:text-brand-white" onClick={logOut}>
              Выйти
            </button>
          </>
        ) : (
          <>
            <NavLink to="/login" className={linkClass} onClick={() => setMenuOpen(false)}>
              Войти
            </NavLink>
            <NavLink to="/register" className={linkClass} onClick={() => setMenuOpen(false)}>
              Регистрация
            </NavLink>
          </>
        )}
      </nav>

      {toast && (
        <div className="fixed bottom-6 right-6 z-50 rounded-xl border border-brand-mauve bg-brand-plum px-6 py-4 text-lg text-brand-white shadow-2xl">
          {toast}
        </div>
      )}
    </header>
  );
}
