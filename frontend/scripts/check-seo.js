import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(HERE, "..");
const APP = path.join(ROOT, "app");
const PUBLIC = path.join(ROOT, "public");
const results = [];

function check(label, passed, detail = "") {
  results.push({ label, passed });
  console.log(`  ${passed ? "✔" : "✘"} ${label}${detail ? ` — ${detail}` : ""}`);
}

function read(relative) {
  return fs.readFileSync(path.join(ROOT, relative), "utf8");
}

function getOrigin(url) {
  try {
    return new URL(url).origin;
  } catch {
    return "";
  }
}

console.log("SEO-проверка Noir Bijoux\n");

const robots = fs.readFileSync(path.join(PUBLIC, "robots.txt"), "utf8");
const sitemap = fs.readFileSync(path.join(PUBLIC, "sitemap.xml"), "utf8");
const sitemapUrls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
const sitemapOrigins = sitemapUrls.map(getOrigin);
const siteOrigin = sitemapOrigins[0] ?? "";
const catalogSource = read("app/data/catalog.ts").split("export const productTypes")[0];
const productSlugs = [...catalogSource.matchAll(/slug:\s*["']([^"']+)["']/g)].map((match) => match[1]);
const expectedPaths = [
  "/",
  "/catalog",
  "/about",
  "/constructor",
  "/constructor/necklace",
  "/constructor/bracelet",
  "/constructor/earrings",
  "/constructor/ring",
  ...productSlugs.map((slug) => `/product/${slug}`),
];
const actualPaths = sitemapUrls.map((url) => {
  try {
    const parsed = new URL(url);
    return parsed.origin === siteOrigin ? parsed.pathname : "";
  } catch {
    return "";
  }
});

check("robots.txt указывает на sitemap.xml того же сайта", robots.includes(`Sitemap: ${siteOrigin}/sitemap.xml`));
check("robots.txt закрывает API от индексации", /^Disallow:\s*\/api\//m.test(robots));
check("robots.txt не блокирует страницы с noindex", !/^Disallow:\s*\/(login|register|cart|checkout|profile)(\/|$)/m.test(robots));
check("sitemap содержит корректный urlset", /<urlset\s+xmlns="http:\/\/www\.sitemaps\.org\/schemas\/sitemap\/0\.9">/.test(sitemap) && /<\/urlset>\s*$/.test(sitemap));
check("URL sitemap абсолютные, HTTPS и на одном origin", sitemapUrls.length > 0 && Boolean(siteOrigin) && sitemapOrigins.every((origin) => origin === siteOrigin) && sitemapUrls.every((url) => url.startsWith("https://")));
check("в robots.txt и sitemap нет placeholder-домена example.com", !sitemap.includes("example.com") && !robots.includes("example.com"));
check("URL sitemap уникальны", new Set(sitemapUrls).size === sitemapUrls.length);
check("sitemap покрывает публичные маршруты и товары текущего каталога", JSON.stringify(actualPaths) === JSON.stringify(expectedPaths), `найдено ${sitemapUrls.length}`);
check("закрытые пользовательские страницы не попали в sitemap", !/(\/login|\/register|\/cart|\/checkout|\/profile\/)/.test(sitemap));

const publicRouteFiles = [
  "routes/home.tsx",
  "routes/catalog.tsx",
  "routes/about.tsx",
  "routes/constructor.tsx",
  "routes/constructor.necklace.tsx",
  "routes/constructor.bracelet.tsx",
  "routes/constructor.earrings.tsx",
  "routes/constructor.ring.tsx",
  "routes/product.$slug.tsx",
];
const staticTitles = [];
const staticDescriptions = [];
for (const route of publicRouteFiles) {
  const source = fs.readFileSync(path.join(APP, route), "utf8");
  const hasRouteMeta = /export function meta\(/.test(source);
  const hasTitle = /title\s*:/.test(source);
  const hasDescription = /name:\s*["']description["']/.test(source);
  check(`${route}: title и description заданы в route meta`, hasRouteMeta && hasTitle && hasDescription);

  const title = source.match(/\{\s*title:\s*"([^"]+)"/);
  const description = source.match(/name:\s*["']description["'],\s*content:\s*(["'`])([\s\S]*?)\1/);
  if (title) staticTitles.push(title[1]);
  if (description) staticDescriptions.push(description[2]);
}
check("статические title уникальны", new Set(staticTitles).size === staticTitles.length, `проверено ${staticTitles.length}`);
check("статические description уникальны", new Set(staticDescriptions).size === staticDescriptions.length, `проверено ${staticDescriptions.length}`);

const productRoute = read("app/routes/product.$slug.tsx");
check("несуществующий товар получает noindex", /if \(!product\)[\s\S]*?name:\s*["']robots["'],\s*content:\s*["']noindex, nofollow/.test(productRoute));
check("известный товар получает собственные title и description", /title:\s*`\$\{product\.name\} — Noir Bijoux`[\s\S]*?name:\s*["']description["'],\s*content:\s*product\.description/.test(productRoute));

const noindexRoutes = [
  "routes/login.tsx",
  "routes/register.tsx",
  "routes/cart.tsx",
  "routes/checkout.tsx",
  "routes/profile.history.tsx",
  "routes/profile.favorites.tsx",
  "routes/profile.settings.tsx",
  "routes/not-found.tsx",
];
for (const route of noindexRoutes) {
  const source = fs.readFileSync(path.join(APP, route), "utf8");
  check(`${route}: закрыта метатегом noindex`, /name:\s*["']robots["']/.test(source) && /noindex,\s*nofollow/.test(source));
}

const root = read("app/root.tsx");
const appCss = read("app/app.css");
check("корневой HTML задаёт язык документа ru", /<html lang="ru">/.test(root));
check("в интерфейсе задан видимый клавиатурный focus-visible", /:where\(a, button, input, select, textarea\):focus-visible/.test(appCss));

const failures = results.filter((result) => !result.passed);
console.log(`\n──────── ИТОГ ────────\nуспешно: ${results.length - failures.length} | ошибок: ${failures.length}`);
for (const failure of failures) console.log(`  ОШИБКА: ${failure.label}`);
if (failures.length) process.exitCode = 1;
