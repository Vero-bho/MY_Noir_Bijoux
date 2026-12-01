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

function listFiles(directory) {
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const entryPath = path.join(directory, entry.name);
    return entry.isDirectory() ? listFiles(entryPath) : [entryPath];
  });
}

console.log("SEO-проверка Noir Bijoux\n");

const routesConfig = read("app/routes.ts");
const robotsRoute = read("app/routes/robots.ts");
const sitemapRoute = read("app/routes/sitemap.ts");
const siteUrlHelper = read("app/lib/siteUrl.ts");
const robotsPath = path.join(PUBLIC, "robots.txt");
const sitemapPath = path.join(PUBLIC, "sitemap.xml");

check("/robots.txt зарегистрирован как серверный resource route", /route\("robots\.txt",\s*"routes\/robots\.ts"\)/.test(routesConfig));
check("/sitemap.xml зарегистрирован как серверный resource route", /route\("sitemap\.xml",\s*"routes\/sitemap\.ts"\)/.test(routesConfig));
check("robots.txt закрывает только API и сохраняет crawl для noindex страниц", /"Disallow: \/api\/"/.test(robotsRoute) && !/Disallow:\s*\\?"?\/(login|register|cart|checkout|profile)/i.test(robotsRoute));
check("robots.txt строит absolute Sitemap URL на основе входящего запроса", /getPublicOrigin\(request\)/.test(robotsRoute) && /\$\{origin\}\/sitemap\.xml/.test(robotsRoute));
check("sitemap перечисляет публичные страницы и текущие товары", /PUBLIC_PATHS\s*=/.test(sitemapRoute) && /catalogProducts\.map\(\(product\) => `\/product\/\$\{encodeURIComponent\(product\.slug\)\}`\)/.test(sitemapRoute));
check("sitemap XML экранируется и отдаётся с application/xml", /function escapeXml/.test(sitemapRoute) && /application\/xml; charset=utf-8/.test(sitemapRoute));
check("каноническая схема учитывает X-Forwarded-Proto от Nginx", /new URL\(request\.url\)/.test(siteUrlHelper) && /x-forwarded-proto/.test(siteUrlHelper));
check("старые статические SEO-файлы удалены", !fs.existsSync(robotsPath) && !fs.existsSync(sitemapPath));

const catalogSource = read("app/data/catalog.ts").split("export const productTypes")[0];
const productSlugs = [...catalogSource.matchAll(/slug:\s*["']([^"']+)["']/g)].map((match) => match[1]);
const requiredPaths = [
  "/",
  "/catalog",
  "/about",
  "/constructor",
  "/constructor/necklace",
  "/constructor/bracelet",
  "/constructor/earrings",
  "/constructor/ring",
];
const publicPathBlock = sitemapRoute.match(/const PUBLIC_PATHS = \[([\s\S]*?)\] as const;/)?.[1] ?? "";
const listedPaths = [...publicPathBlock.matchAll(/["']([^"']+)["']/g)].map((match) => match[1]);
check("sitemap содержит все статические публичные маршруты", JSON.stringify(listedPaths) === JSON.stringify(requiredPaths));
check("sitemap добавляет все текущие товарные slug", productSlugs.length === 5 && /catalogProducts\.map/.test(sitemapRoute), `найдено ${productSlugs.length}`);
check("служебные страницы не добавлены в sitemap", !/\/(login|register|cart|checkout|profile\/)/.test(`${publicPathBlock}\n${sitemapRoute}`));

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
check("карточка товара резервирует квадратное место под изображение", /aspect-square[\s\S]*?fetchPriority="high"[\s\S]*?object-contain/.test(productRoute));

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
  const hasSeparateRobotsMeta = /\{\s*name:\s*["']robots["'],\s*content:\s*["']noindex, nofollow["']\s*\}/.test(source);
  check(`${route}: закрыта отдельным SSR meta descriptor noindex`, hasSeparateRobotsMeta);
}
const notFoundSource = read("app/routes/not-found.tsx");
check("маршрут 404 возвращает HTTP 404", /return data\(null,\s*\{\s*status:\s*404\s*\}\)/.test(notFoundSource));

const root = read("app/root.tsx");
const appCss = read("app/app.css");
check("корневой HTML задаёт русский язык документа", /<html lang="ru">/.test(root));
check("Oranienbaum подключён локально с preload", /oranienbaum-cyrillic\.woff2/.test(root) && !/fonts\.googleapis\.com|fonts\.gstatic\.com/.test(root));
check("локальные WOFF2-файлы и OFL лицензия добавлены", ["oranienbaum-cyrillic-ext.woff2", "oranienbaum-cyrillic.woff2", "oranienbaum-latin.woff2", "OFL.txt"].every((file) => fs.existsSync(path.join(PUBLIC, "fonts", file))));
check("глобальный CSS содержит локальные @font-face и видимый focus-visible", /@font-face/.test(appCss) && /:where\(a, button, input, select, textarea\):focus-visible/.test(appCss));

const filterPanel = read("app/components/FilterPanel.tsx");
check("слайдер цены имеет связанную видимую label", /<label htmlFor="catalog-max-price"/.test(filterPanel) && /id="catalog-max-price"/.test(filterPanel));
check("селект сортировки имеет связанную видимую label", /<label htmlFor="catalog-sort"/.test(filterPanel) && /id="catalog-sort"/.test(filterPanel));
const login = read("app/routes/login.tsx");
const register = read("app/routes/register.tsx");
check("ссылки входа и регистрации постоянно подчёркнуты", /to="\/register" className="[^"]*underline/.test(login) && /to="\/login" className="[^"]*underline/.test(register));

const header = read("app/components/Header.tsx");
check("шапка адаптирована к узким экранам", /px-3 py-3/.test(header) && /min-\[380px\]:inline/.test(header));
check("мобильное меню имеет доступные aria-состояния", /aria-expanded=\{menuOpen\}/.test(header) && /aria-controls="mobile-navigation"/.test(header));
check("ARIA-контрол мобильного меню всегда указывает на существующий nav", /<nav\s+id="mobile-navigation"/.test(header) && !/\{\s*menuOpen\s*&&/.test(header));
check("ссылка профиля в мобильной шапке имеет доступное имя", /aria-label=\{`Профиль \$\{user\.fullName \|\| user\.email\}`\}/.test(header));

let imageCount = 0;
const imagesMissingAlt = [];
for (const file of listFiles(APP).filter((file) => file.endsWith(".tsx"))) {
  const source = fs.readFileSync(file, "utf8");
  for (const imageMatch of source.matchAll(/<img\b([\s\S]*?)\/?>(?=\s|\s|$)/g)) {
    imageCount += 1;
    if (!/\balt\s*=/.test(imageMatch[1])) imagesMissingAlt.push(path.relative(APP, file));
  }
}
check("все изображения имеют alt-текст или пустой alt для декора", imageCount > 0 && imagesMissingAlt.length === 0, `найдено ${imageCount}`);

const about = read("app/routes/about.tsx");
const constructorRoute = read("app/routes/constructor.tsx");
check("фото мастера имеет высокий приоритет и резерв места", /fetchPriority="high"/.test(about) && /aspect-square/.test(about));
check("первое изображение конструктора получает высокий приоритет", /index === 0 \? "high" : "auto"/.test(constructorRoute));

const failures = results.filter((result) => !result.passed);
console.log(`\n──────── ИТОГ ────────\nуспешно: ${results.length - failures.length} | ошибок: ${failures.length}`);
for (const failure of failures) console.log(`  ОШИБКА: ${failure.label}`);
if (failures.length) process.exitCode = 1;
