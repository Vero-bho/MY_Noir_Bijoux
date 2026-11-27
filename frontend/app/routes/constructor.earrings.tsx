import type { Route } from "./+types/constructor.earrings";

import ConstructorPage from "~/components/ConstructorPage";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Конструктор серёг — Noir Bijoux" },
    {
      name: "description",
      content: "Сконструируйте серьги Noir Bijoux: выберите замок и декоративный камень, сочетайте детали и проверьте стоимость перед оформлением заказа."
    },
  ];
}

export default function ConstructorEarringsRoute() {
  return <ConstructorPage slug="earrings" />;
}
