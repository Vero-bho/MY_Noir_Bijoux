import type { Route } from "./+types/sitemap";

import { catalogProducts } from "~/data/catalog";
import { getPublicOrigin } from "~/lib/siteUrl";

const PUBLIC_PATHS = [
  "/",
  "/catalog",
  "/about",
  "/constructor",
  "/constructor/necklace",
  "/constructor/bracelet",
  "/constructor/earrings",
  "/constructor/ring",
] as const;

function escapeXml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

export function loader({ request }: Route.LoaderArgs) {
  const origin = getPublicOrigin(request);
  const paths = [
    ...PUBLIC_PATHS,
    ...catalogProducts.map((product) => `/product/${encodeURIComponent(product.slug)}`),
  ];
  const entries = paths
    .map((path) => `  <url><loc>${escapeXml(new URL(path, `${origin}/`).toString())}</loc></url>`)
    .join("\n");
  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    entries,
    "</urlset>",
    "",
  ].join("\n");

  return new Response(xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
