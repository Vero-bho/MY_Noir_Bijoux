import type { Route } from "./+types/robots";

import { getPublicOrigin } from "~/lib/siteUrl";

export function loader({ request }: Route.LoaderArgs) {
  const origin = getPublicOrigin(request);
  const body = [
    "User-agent: *",
    "Disallow: /api/",
    `Sitemap: ${origin}/sitemap.xml`,
    "",
  ].join("\n");

  return new Response(body, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
