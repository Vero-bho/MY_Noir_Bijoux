import type { Route } from "./+types/profile.favorites";

import Layout from "~/components/Layout";
import ProfileSidebar from "~/components/ProfileSidebar";
import Button from "~/components/ui/Button";
import SectionTitle from "~/components/ui/SectionTitle";
import { useBuilds } from "~/hooks/useBuilds";
import { useCart } from "~/hooks/useCart";
import { formatDate, formatPrice } from "~/lib/format";
import { handleAssetError } from "~/lib/assetFallback";
import { useAuth } from "~/hooks/useAuth";

export function meta({}: Route.MetaArgs) {
  return [{ title: "Избранные сборки — Noir Bijoux", name: "robots", content: "noindex, nofollow" }];
}

export default function ProfileFavoritesPage() {
  const { builds, ready, removeBuild, toCartItem } = useBuilds();
  const { addItem, ready: cartReady } = useCart();
  const { user } = useAuth();
  const subtitle = user
    ? "Сборки разделены по аккаунтам на этом устройстве"
    : "Доступны без регистрации на этом устройстве";

  return (
    <Layout>
      <SectionTitle title="Сохранённые сборки" subtitle={subtitle} />

      <div className="grid gap-8 lg:grid-cols-[280px_1fr]">
        <ProfileSidebar />

        <div className="space-y-6">
          {!ready ? (
            <p className="text-lg text-brand-mauve" role="status">Загружаем сборки этого аккаунта…</p>
          ) : builds.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-brand-plum p-10 text-center">
              <p className="text-2xl text-brand-mauve">Сохранённых сборок пока нет</p>
              <p className="mt-3 text-lg text-brand-mauve/80">
                Соберите украшение в конструкторе и нажмите «Сохранить в избранное».
              </p>
              <div className="mt-8">
                <Button to="/constructor">Открыть конструктор</Button>
              </div>
            </div>
          ) : null}

          {ready && builds.map((build) => (
            <article
              key={build.id}
              className="flex flex-col gap-6 rounded-2xl border border-brand-plum bg-brand-purple/40 p-6 lg:flex-row"
            >
              <div className="relative h-40 w-full shrink-0 overflow-hidden rounded-xl border border-brand-plum bg-brand-bg/60 lg:h-44 lg:w-44">
                {build.components
                  .filter((component) => component.image)
                  .map((component) => (
                    <img
                      key={component.name}
                      src={component.image}
                      alt={component.name}
                      onError={(event) => handleAssetError(event, component.image)}
                      className="absolute inset-0 h-full w-full object-contain"
                      style={{ zIndex: component.layerZ }}
                    />
                  ))}
              </div>

              <div className="flex flex-1 flex-col">
                <h2 className="text-2xl font-normal">
                  {build.jewelryTitle} · {build.article}
                </h2>
                <p className="mt-1 text-brand-mauve">Сохранено {formatDate(build.createdAt)}</p>

                <ul className="mt-4 space-y-1 text-lg text-brand-mauve">
                  {build.components.map((component) => (
                    <li key={component.name} className="flex justify-between gap-4">
                      <span>{component.name}</span>
                      <span className="text-brand-white">{formatPrice(component.price)}</span>
                    </li>
                  ))}
                </ul>

                <p className="mt-5 text-3xl text-brand-mauve">{formatPrice(build.totalPrice)}</p>

                <div className="mt-5 flex flex-wrap gap-3">
                  <Button disabled={!cartReady} onClick={() => addItem(toCartItem(build))}>В корзину</Button>
                  <Button variant="outline" to={`/constructor/${build.jewelryType}`}>
                    Изменить
                  </Button>
                  <Button variant="ghost" onClick={() => removeBuild(build.id)}>
                    Удалить
                  </Button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </Layout>
  );
}
