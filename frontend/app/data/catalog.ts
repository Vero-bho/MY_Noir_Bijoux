import type { CatalogProduct, JewelryType, JewelryTypeInfo } from "~/types";

export const catalogProducts: CatalogProduct[] = [
  {
    id: 1,
    name: "Браслет «Dark Star»",
    slug: "bracelet-dark-star",
    type: "Браслет",
    typeSlug: "bracelet",
    material: "Ювелирный сплав",
    price: 3200,
    image: "https://bodhbogijnymkquhzwxa.supabase.co/storage/v1/object/public/assets/catalog/bracelet-dark-star.png",
    description: "Браслет из цепи с шармом-звездой ручной сборки Noir Bijoux. Выберите размер 16, 17 или 18 см и добавьте украшение в заказ.",
  },
  {
    id: 2,
    name: "Браслет «Лилит»",
    slug: "bracelet-lilith",
    type: "Браслет",
    typeSlug: "bracelet",
    material: "Серебро 925",
    price: 3900,
    image: "https://bodhbogijnymkquhzwxa.supabase.co/storage/v1/object/public/assets/catalog/bracelet-lilith.png",
    description: "Браслет из чёрных бусин с серебряным шармом ручной сборки Noir Bijoux. Доступны размеры 16, 17 и 18 см — выберите подходящий при заказе.",
  },
  {
    id: 3,
    name: "Серьги «Чёрная роза»",
    slug: "earrings-black-rose",
    type: "Серьги",
    typeSlug: "earrings",
    material: "Чёрный родий",
    price: 3400,
    image: "https://bodhbogijnymkquhzwxa.supabase.co/storage/v1/object/public/assets/catalog/earrings-black-rose.png",
    description: "Серьги с тёмными камнями и фурнитурой с покрытием чёрным родием. Авторская ручная сборка Noir Bijoux — изучите детали и оформите заказ онлайн.",
  },
  {
    id: 4,
    name: "Колье «Оникс капля»",
    slug: "necklace-onyx-drop",
    type: "Колье",
    typeSlug: "necklace",
    material: "Серебро 925",
    price: 5200,
    image: "https://bodhbogijnymkquhzwxa.supabase.co/storage/v1/object/public/assets/catalog/necklace-onyx-drop.png",
    description: "Колье с подвеской из чёрного оникса и фурнитурой из серебра 925 пробы. Выберите длину 35 см (чокер) или 60 см (матине) и оформите заказ.",
  },
  {
    id: 5,
    name: "Колье «Ночная Роза»",
    slug: "necklace-rose",
    type: "Колье",
    typeSlug: "necklace",
    material: "Серебро 925",
    price: 4500,
    image: "https://bodhbogijnymkquhzwxa.supabase.co/storage/v1/object/public/assets/catalog/necklace-rose.png",
    description: "Колье на цепочке с подвеской-розой ручной сборки Noir Bijoux. Доступны длины 35 см (чокер) и 60 см (матине) — выберите вариант при заказе.",
  },
];

export const productTypes: JewelryType[] = ["Колье", "Браслет", "Серьги", "Кольцо"];

export const productMaterials: string[] = [
  "Серебро 925",
  "Ювелирный сплав",
  "Чёрный родий",
];

export const jewelryTypes: JewelryTypeInfo[] = [
  {
    type: "Колье",
    slug: "necklace",
    icon: "۶ৎ𝒩",
    description: "Создайте уникальное ожерелье, выбрав основу, подвески, бусины и фурнитуру.",
    image: "https://bodhbogijnymkquhzwxa.supabase.co/storage/v1/object/public/assets/catalog/necklace-rose.png",
  },
  {
    type: "Браслет",
    slug: "bracelet",
    icon: "ʚଓℬ",
    description: "Соберите браслет из бусин, шармов и подходящей застёжки.",
    image: "https://bodhbogijnymkquhzwxa.supabase.co/storage/v1/object/public/assets/catalog/bracelet-dark-star.png",
  },
  {
    type: "Кольцо",
    slug: "ring",
    icon: "𑣲𝓡",
    description: "Выберите профиль, камень и размер кольца.",
    image: "https://bodhbogijnymkquhzwxa.supabase.co/storage/v1/object/public/assets/components/ring/profile-classic-silver.png",
  },
  {
    type: "Серьги",
    slug: "earrings",
    icon: "𐙚ℰ",
    description: "Сконструируйте серьги, сочетая замки и камни.",
    image: "https://bodhbogijnymkquhzwxa.supabase.co/storage/v1/object/public/assets/catalog/earrings-black-rose.png",
  },
];

export function getProductBySlug(slug: string): CatalogProduct | undefined {
  return catalogProducts.find((product) => product.slug === slug);
}
