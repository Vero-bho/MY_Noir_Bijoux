import type { Route } from "./+types/constructor.bracelet";

import ConstructorPage from "~/components/ConstructorPage";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Конструктор браслета — Noir Bijoux" },
    {
      name: "description",
      content: "Создайте браслет Noir Bijoux: выберите основу из бусин, добавьте шармы и подберите размер 16, 17 или 18 см. Конструктор покажет итоговую цену."
    },
  ];
}

export default function ConstructorBraceletRoute() {
  return <ConstructorPage slug="bracelet" />;
}
