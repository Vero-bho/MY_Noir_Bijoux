import type { Route } from "./+types/constructor.necklace";

import ConstructorPage from "~/components/ConstructorPage";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Конструктор колье — Noir Bijoux" },
    {
      name: "description",
      content: "Соберите колье Noir Bijoux: выберите основу — чокер, цепочку или бусины — и добавьте подвеску. Проверьте состав и цену перед заказом."
    },
  ];
}

export default function ConstructorNecklaceRoute() {
  return <ConstructorPage slug="necklace" />;
}
