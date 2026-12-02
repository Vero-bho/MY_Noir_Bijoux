# Отчёт по практической работе 79–80

## SEO и аналитика: Lighthouse, Core Web Vitals и ручные проверки

**Проект:** Noir Bijoux — веб-приложение для визуального конструирования авторских украшений  
**Выполнила:** Вопилова В. С.  
**Группа:** ПР-24.102  
**Проверяемый адрес:** `https://noir-bijoux.localhost` (локальный адрес, не публичный)  
**Репозиторий проекта:** [Vero-bho/MY_Noir_Bijoux](https://github.com/Vero-bho/MY_Noir_Bijoux)  
**Репозиторий деплоя:** [Vero-bho/deploy_noir-bijoux](https://github.com/Vero-bho/deploy_noir-bijoux)  

## 1. Объём проверки и условия

Проверена локальная сборка Noir Bijoux по адресу `https://noir-bijoux.localhost`; это не публичный production-сайт. Исходные сводные замеры Lighthouse в PDF охватывали 15 маршрутов:

| Группа | Маршруты | Повторные прогоны в исходной сводке |
|---|---|---:|
| Публичные страницы | `/`, `/catalog`, `/about`, `/constructor`, четыре маршрута `/constructor/*`, три страницы `/product/*` | 3 на маршрут |
| Служебные страницы | `/login`, `/register`, `/cart`, `/checkout` | 3 на `/login` и `/register`, по 1 на `/cart` и `/checkout` |

Дополнительно приложены пять одиночных отчётов «AFTER» для `/about`, `/catalog`, `/product/earrings-black-rose`, `/login` и `/register`. Они созданы Lighthouse 13.4.1 на локальном адресе.

## 2. Lighthouse: оценки и метрики страниц

### 2.1. Категории Lighthouse

| Страница                       | Performance: все значения → медиана | Accessibility | Best Practices | SEO |
| ------------------------------ | ----------------------------------- | ------------- | -------------- | --- |
| `/`                            | 81, 97, 95 → **95**                 | 100           | 100            | 100 |
| `/catalog`                     | 97, 96, 94 → **96**                 | 88            | 100            | 100 |
| `/about`                       | 89, 92, 98 → **92**                 | 100           | 100            | 100 |
| `/constructor`                 | 95, 98, 97 → **97**                 | 100           | 100            | 100 |
| `/constructor/necklace`        | 97, 97, 97 → **97**                 | 100           | 100            | 100 |
| `/constructor/bracelet`        | 98, 96, 98 → **98**                 | 100           | 100            | 100 |
| `/constructor/earrings`        | 97, 97, 98 → **97**                 | 100           | 100            | 100 |
| `/constructor/ring`            | 97, 97, 95 → **97**                 | 100           | 100            | 100 |
| `/product/bracelet-dark-star`  | 96, 90, 92 → **92**                 | 100           | 100            | 100 |
| `/product/bracelet-lilith`     | 98, 98, 98 → **98**                 | 100           | 100            | 100 |
| `/product/earrings-black-rose` | 94, 90, 91 → **91**                 | 100           | 100            | 100 |
| `/login`                       | 99, 99, 98 → **99**                 | 95            | 100            | —   |
| `/registration` (`/register`)  | 99, 98, 99 → **99**                 | 95            | 100            | —   |
| `/cart`                        | 96 → **96**                         | 100           | 100            | —   |
| `/checkout`                    | 99→ **99**                          | 100           | 100            | —   |

### 2.2. Метрики загрузки Lighthouse из сводки PDF

| Страница | FCP | LCP | TBT | CLS | Speed Index |
|---|---:|---:|---:|---:|---:|
| `/` | 1,6 с | 2,3 с | 0 мс | 0,012 | 1,7 с |
| `/catalog` | 1,0 с | 1,0 с | 0 мс | 0 | 1,0 с |
| `/about` | 1,2 с | 1,3 с | 0 мс | 0,057 | 1,4 с |
| `/constructor` | 1,0 с | 1,1 с | 0 мс | 0 | 1,1 с |
| `/constructor/necklace` | 0,9 с | 1,2 с | 0 мс | 0 | 0,9 с |
| `/constructor/bracelet` | 0,9 с | 0,9 с | 0 мс | 0 | 0,9 с |
| `/constructor/earrings` | 1,0 с | 1,0 с | 0 мс | 0 | 1,0 с |
| `/constructor/ring` | 1,0 с | 1,0 с | 0 мс | 0 | 1,0 с |
| `/product/bracelet-dark-star` | 0,9 с | 1,0 с | 0 мс | 0,08 | 0,9 с |
| `/product/bracelet-lilith` | 0,9 с | 0,9 с | 0 мс | 0 | 0,9 с |
| `/product/earrings-black-rose` | 1,1 с | 1,2 с | 0 мс | 0,066 | 1,1 с |
| `/login` | 0,8 с | 0,8 с | 0 мс | 0,006 | 0,8 с |
| `/registration` (`/register`) | 0,8 с | 0,8 с | 0 мс | 0 | 0,8 с |
| `/cart` | 1,1 с | 1,1 с | 0 мс | 0,001 | 1,1 с |
| `/checkout` | 0,8 с | 0,8 с | 0 мс | 0,043 | 0,8 с |

### 2.3. Индивидуальные значения из Lighthouse HTML


#### 2.3.1. Оценки категорий в каждом HTML-отчёте

| HTML-отчёт | Фактическая страница (`finalDisplayedUrl`) | Performance | Accessibility | Best Practices | SEO |
|---|---|---:|---:|---:|---:|
| [about.html](reports/about.html) | `/about` | 89 | 100 | 100 | 100 |
| [catalog.html](reports/catalog.html) | `/catalog` | 96 | 88 | 100 | 100 |
| [checkout.html](reports/checkout.html) | `/checkout` | 99 | 100 | 100 | — |
| [constructor-bracelet.html](reports/constructor-bracelet.html) | `/constructor/bracelet` | 98 | 100 | 100 | 100 |
| [constructor-earrings.html](reports/constructor-earrings.html) | `/constructor/earrings` | 97 | 100 | 100 | 100 |
| [constructor-necklace.html](reports/constructor-necklace.html) | `/constructor/necklace` | 97 | 100 | 100 | 100 |
| [constructor-ring.html](reports/constructor-ring.html) | `/constructor/ring` | 97 | 100 | 100 | 100 |
| [constructor.html](reports/constructor.html) | `/constructor` | 95 | 100 | 100 | 100 |
| [home.html](reports/home.html) | `/` | 95 | 100 | 100 | 100 |
| [login.html](reports/login.html) | `/login` | 99 | 95 | 100 | — |
| [product-bracelet-dark-star.html](reports/product-bracelet-dark-star.html) | `/product/bracelet-dark-star` | 96 | 100 | 100 | 100 |
| [product-bracelet-earrings-rose.html](reports/product-bracelet-earrings-rose.html) | `/product/earrings-black-rose` | 94 | 100 | 100 | 100 |
| [product-bracelet-lilith.html](reports/product-bracelet-lilith.html) | `/product/bracelet-lilith` | 98 | 100 | 100 | 100 |
| [product-earrings-black-rose.html](reports/product-earrings-black-rose.html) | `/product/earrings-black-rose` | 90 | 100 | 100 | 100 |
| [registration.html](reports/registration.html) | `/register` | 99 | 95 | 100 | — |

#### 2.3.2. Метрики каждого HTML-отчёта

| HTML-отчёт | Страница | FCP | LCP | TBT | CLS | Speed Index | TTI |
|---|---|---:|---:|---:|---:|---:|---:|
| [about.html](reports/about.html) | `/about` | 1,0 с | 1,0 с | 0 мс | 0 | 3,3 с | 1,0 с |
| [catalog.html](reports/catalog.html) | `/catalog` | 1,1 с | 1,1 с | 0 мс | 0 | 1,1 с | 1,1 с |
| [checkout.html](reports/checkout.html) | `/checkout` | 0,8 с | 0,8 с | 0 мс | 0,043 | 0,8 с | 0,8 с |
| [constructor-bracelet.html](reports/constructor-bracelet.html) | `/constructor/bracelet` | 0,9 с | 1,0 с | 0 мс | 0 | 0,9 с | 1,0 с |
| [constructor-earrings.html](reports/constructor-earrings.html) | `/constructor/earrings` | 1,0 с | 1,0 с | 0 мс | 0 | 1,0 с | 1,0 с |
| [constructor-necklace.html](reports/constructor-necklace.html) | `/constructor/necklace` | 0,9 с | 1,2 с | 0 мс | 0,014 | 0,9 с | 1,2 с |
| [constructor-ring.html](reports/constructor-ring.html) | `/constructor/ring` | 0,9 с | 1,1 с | 0 мс | 0 | 0,9 с | 1,1 с |
| [constructor.html](reports/constructor.html) | `/constructor` | 1,1 с | 1,1 с | 0 мс | 0 | 1,1 с | 1,1 с |
| [home.html](reports/home.html) | `/` | 1,0 с | 1,4 с | 0 мс | 0,012 | 1,0 с | 1,4 с |
| [login.html](reports/login.html) | `/login` | 0,8 с | 0,8 с | 0 мс | 0,006 | 0,8 с | 0,8 с |
| [product-bracelet-dark-star.html](reports/product-bracelet-dark-star.html) | `/product/bracelet-dark-star` | 0,9 с | 1,0 с | 0 мс | 0,08 | 0,9 с | 1,0 с |
| [product-bracelet-earrings-rose.html](reports/product-bracelet-earrings-rose.html) | `/product/earrings-black-rose` | 1,1 с | 1,2 с | 0 мс | 0,066 | 1,1 с | 1,2 с |
| [product-bracelet-lilith.html](reports/product-bracelet-lilith.html) | `/product/bracelet-lilith` | 0,9 с | 0,9 с | 0 мс | 0 | 0,9 с | 0,9 с |
| [product-earrings-black-rose.html](reports/product-earrings-black-rose.html) | `/product/earrings-black-rose` | 0,8 с | 0,8 с | 0 мс | 0,19 | 0,8 с | 0,8 с |
| [registration.html](reports/registration.html) | `/register` | 0,8 с | 0,8 с | 0 мс | 0 | 0,8 с | 0,8 с |

### 2.4. Найденные Lighthouse-проблемы

На `/catalog` Accessibility равен 88: у фильтра цены и сортировки отсутствуют доступные подписи.

![Рисунок 1 — Lighthouse: нет доступных подписей у фильтра цены и сортировки](screenshots/01-lighthouse-catalog-label-select.png)

На `/login` и `/register` ссылки различаются только цветом; Lighthouse указывает контраст 2,14:1 и отсутствие подчёркивания.

![Рисунок 2 — Lighthouse: ссылки входа и регистрации различаются только цветом](screenshots/02-lighthouse-login-register-link-contrast.png)

Для изображений найдена возможность улучшить доставку. Оценочная экономия составляет до 429 КиБ на каталоге, 527 КиБ на конструкторе браслета и 644 КиБ на конструкторе кольца. Эти оценки относятся к разным страницам и не суммируются.

![Рисунок 3 — Lighthouse: Improve image delivery на каталоге](screenshots/03-lighthouse-catalog-image-delivery.png)

На `/about` и `/constructor` Lighthouse не обнаружил `fetchpriority="high"` у главного изображения. Отчёт указывает, что изображение уже обнаруживается в исходном HTML и не загружается лениво.

![Рисунок 4 — Lighthouse: LCP request discovery на странице «О мастере»](screenshots/04-lighthouse-about-lcp-discovery.png)

На странице `/product/earrings-black-rose` в одном запуске зафиксированы три сдвига макета и CLS 0,19. В таблице метрик для этой страницы указана медиана CLS 0,066, поэтому 0,19 — результат отдельного запуска, а не медиана.

![Рисунок 5 — Lighthouse: причины сдвигов макета на странице серёг](screenshots/05-lighthouse-product-layout-shifts.png)

Для изображений Supabase Storage отмечен срок кэширования около одного часа; оценочная экономия достигает 520 КиБ.

![Рисунок 6 — Lighthouse: срок кэширования изображений](screenshots/06-lighthouse-ring-cache-lifetime.png)

Оценочная задержка от блокирующих запросов в разных отчётах — 290–620 мс. Среди ресурсов показаны Google Fonts, CSS проекта и сторонний скрипт Kaspersky.

![Рисунок 7 — Lighthouse: блокирующие запросы и сторонний скрипт Kaspersky](screenshots/07-lighthouse-render-blocking-kaspersky.png)

Основной документ отвечал примерно за 40–100 мс. Lighthouse также отмечает отсутствие сжатия документа и небольшую потенциальную экономию — около 7–14 КиБ.

![Рисунок 8 — Lighthouse: задержка запроса документа и отсутствие сжатия](screenshots/08-lighthouse-document-latency-compression.png)

> В отчётах упоминаются примерно 197–209 КиБ неиспользуемого JavaScript и около 59 КиБ неминифицированного JavaScript. Часть влияния может быть связана со скриптом Kaspersky, обнаруженным во время замеров; эти объёмы нельзя целиком приписывать коду Noir Bijoux.

## 3. Core Web Vitals: локальные метрики

Порог «хорошо»: LCP до 2,5 с, INP до 200 мс, CLS до 0,1. Все три сценария ниже попали в зелёную зону. Это локальные показатели DevTools, а не полевые данные CrUX.

| Страница и действие | LCP | INP | CLS | Самое медленное взаимодействие |
|---|---:|---:|---:|---|
| `/catalog` — фильтр | 0,38 с — хорошо | 56 мс — хорошо | 0 — хорошо | `pointer` по элементу `input`, 56 мс |
| `/constructor/necklace` — выбор компонента | 0,23 с — хорошо | 48 мс — хорошо | 0,01 — хорошо | `pointer` по изображению компонента, 48 мс |
| `/cart` — изменение количества | 0,24 с — хорошо | 32 мс — хорошо | 0 — хорошо | `pointer`, 32 мс |
Фильтр:

![Рисунок 10 — Local metrics и Interactions для каталога](screenshots/10-cwv-catalog-local-metrics.jpg)

Выбор компонентов:
![Рисунок 11 — Local metrics и Interactions для конструктора колье](screenshots/11-cwv-necklace-local-metrics.jpg)

Корзина:
![Рисунок 12 — Local metrics корзины: LCP, INP и CLS](screenshots/12-cwv-cart-local-metrics.png)

![Рисунок 13 — Корзина: выбранный элемент управления количеством](screenshots/13-cwv-cart-quantity-elements.png)

## 4. Ручные проверки

| Проверка                   | Страница                                    | Результат                           | Комментарий                                                        |
| -------------------------- | ------------------------------------------- | ----------------------------------- | ------------------------------------------------------------------ |
| Атрибут `lang` у `<html>`  | Все страницы                                | Есть                                | В общей разметке задано `lang="ru"`                                |
| Тег `<title>`              | Публичные страницы                          | Есть                                | На снимках видны отдельные заголовки каталога и карточки товара    |
| Description                | Публичные страницы                          | Есть                                | Описание каталога и карточки товара соответствует содержимому      |
| Содержимое в исходном HTML | `/catalog`                                  | Есть                                | Приложен кадр Elements                                             |
| Атрибут `alt`              | `/catalog`                                  | Есть у выбранного изображения       | В DOM виден `alt` с названием товара «Браслет „Лилит“»             |
| Структура заголовков       | `/catalog` и страницы проекта               | Проверена                           | На снимках видны `<h1>` каталога и заголовок списка                |
| `noindex`                  | `/login`, `/register`, `/cart`, `/checkout` | «не найден»                         | Исходный снимок `/login` показывал 0 совпадений                    |
| `robots.txt`               | `/robots.txt`                               | Есть, открывается                   | Закрыт `/api/`, указан адрес sitemap на `.localhost`               |
| `sitemap.xml`              | `/sitemap.xml`                              | Файл есть, открыт в браузере        | На снимке показано 13 публичных URL`                               |
| Клавиатурная навигация     | Конструктор и ссылки                        | Фокус виден на показанных элементах | Есть рамка фокуса                                                  |
| Мобильный вид              | Главная и регистрация                       | Адаптивная верстка есть             | В шапке некоторые элементы переносятся или находятся у края экрана |

![Рисунок 14 — Метатеги каталога в DOM](screenshots/14-manual-catalog-meta.jpg)

![Рисунок 15 — Метатеги карточки «Браслет Лилит»](screenshots/15-manual-product-meta-lilith.jpg)

Тег noindex:
![Рисунок 16 — Исходник /login: поиск noindex дал 0 совпадений](screenshots/16-manual-login-noindex-not-found.png)

robot.txt:
![Рисунок 17 — Содержимое robots.txt](screenshots/17-manual-robots-txt.png)

Sitemap:
![Рисунок 18 — Открытый sitemap.xml: 13 публичных URL на локальном домене](screenshots/18-manual-sitemap.png)

Заголовки h1:
![Рисунок 19 — Заголовок h1 каталога в DevTools](screenshots/19-manual-catalog-heading-h1.jpg)

Атрибут alt:
![Рисунок 20 — DOM каталога: заголовок списка и alt изображения](screenshots/20-manual-catalog-headings-alt-dom.png)

Переключения Tab:
![Рисунок 21 — Видимый фокус на карточке конструктора](screenshots/21-manual-keyboard-focus-constructor.jpg)


Мобильная верстка:
![Рисунок 24 — Мобильная главная страница с открытым меню](screenshots/24-mobile-home-menu.jpg)

## 5. Сравнение с практической работой 70–71


![Рисунок 25 — Lighthouse SEO до изменений в работе 70–71: 82 балла](screenshots/before.png)

![Рисунок 26 — Lighthouse SEO после изменений в работе 70–71: 100 баллов](screenshots/after.png)


## 6. Сравнение с сайтом-аналогом в PageSpeed Insights

В работе 57–58 рассматривались SOKOLOV ATELIER, JWEEL и Pandora. Для замера выбран **SOKOLOV ATELIER** как ближайший аналог по тематике конструктора украшений: [https://atelier.sokolov.ru/](https://atelier.sokolov.ru/). PageSpeed Insights показывает мобильные полевые данные CrUX и отдельный лабораторный Lighthouse-результат.

| Показатель     | Noir Bijoux — локально, Desktop | SOKOLOV ATELIER — CrUX, Desktop | SOKOLOV ATELIER — Lighthouse, Desktop |
| -------------- | ------------------------------: | ------------------------------: | ------------------------------------: |
| LCP            |                    0,23–0,38 с¹ |                           3,4 с |                                38,4 с |
| INP            |                       32–56 мс¹ |                           85 мс |                                     — |
| CLS            |                         0–0,01¹ |                               0 |                                     0 |
| Performance    |                          91–98² |                               — |                                    44 |
| Accessibility  |                         88–100² |                               — |                                    75 |
| Best Practices |                            100² |                               — |                                    73 |
| SEO            |                            100² |                               — |                                    92 |


![Рисунок 27 — CrUX SOKOLOV ATELIER: мобильные полевые данные за 28 дней](screenshots/25-psi-sokolov-crux-mobile.png)


**Выводы по сравнению:**

1. По полевым данным SOKOLOV ATELIER не проходит оценку Core Web Vitals из-за LCP 3,4 с. INP 85 мс и CLS 0,01 находятся в хорошем диапазоне.
2. В мобильном Lighthouse SOKOLOV получил Performance 39, Accessibility 80, Best Practices 73 и SEO 92. Для публичных страниц Noir Bijoux в локальных отчётах соответствующие значения составляют 91–98, 88–100, 100 и 100; условия замеров различаются.
3. CLS у обоих проектов низкий: 0 у SOKOLOV и 0–0,01 в сценариях Noir Bijoux. В отчёте аналога также видны крупные потенциальные возможности оптимизации изображений и JavaScript; эти проблемы относятся к SOKOLOV и не добавляются в таблицу проблем Noir Bijoux.

## 7. Найденные проблемы и приоритеты

Приоритет 1 — в первую очередь. Приоритет 1* относится к будущей публикации: пока проект остаётся локальным, `.localhost` не является текущей помехой Lighthouse.

Таблица ниже фиксирует проблемы первоначальной проверки. Статус после новых одиночных прогонов и ограничения подтверждения описаны в разделе 8; высокий балл Lighthouse не означает, что каждый отдельный аудит прошёл.

### 7.1. Проблемы, влияние и способы исправления
 
| Приоритет | Проблема                                                                                            | Страница                                                                                         | Влияние                           | Сложность | Как исправить                                                                                                             |
| --------: | --------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ | --------------------------------- | --------- | ------------------------------------------------------------------------------------------------------------------------- |
|         1 | В `robots.txt` и `sitemap.xml` указан локальный адрес `noir-bijoux.localhost`                       | Весь сайт                                                                                        | Высокое перед публикацией         | Низкая    | Перед публикацией заменить `.localhost` на публичный домен; оставить только публичные URL.                                |
|         2 | В исходнике `/login` не найден `noindex` — поиск дал 0 совпадений                                   | `/login`                                                                                         | Среднее                           | Низкая    | Возвращать `title` и `robots` отдельными элементами `meta()`; затем проверить служебные маршруты.                         |
|         3 | У фильтра цены и списка сортировки нет доступных подписей                                           | `/catalog`                                                                                       | Среднее                           | Низкая    | Связать поля с `<label>` либо добавить корректные `aria-label`.                                                           |
|         4 | Ссылки «Регистрация» и «Войти» различаются только цветом; контраст 2,14:1                           | `/login`, `/register`                                                                            | Среднее                           | Низкая    | Повысить контраст и добавить подчёркивание или другой визуальный признак ссылки.                                          |
|         5 | У изображений товаров не зарезервировано место; в одном запуске CLS 0,19                            | Страницы товаров, особенно `/product/earrings-black-rose`                                        | Среднее                           | Низкая    | Задать `width`/`height` или `aspect-ratio`; отдельно учитывать, что 0,19 — отдельный запуск, а не медиана.                |
|         6 | У главных изображений отсутствует высокий приоритет загрузки                                        | `/about`, `/constructor`                                                                         | Среднее                           | Низкая    | Задать `fetchPriority="high"` для LCP-изображения.                                                                        |
|         7 | В мобильных кадрах элементы шапки переносятся и близко расположены к краю                           | Главная и регистрация (страницы, видимые на кадрах); остальные страницы отдельно не подтверждены | Среднее, если элементы обрезаются | Средняя   | Настроить размеры и отступы шапки; проверить отсутствие обрезания и горизонтальной прокрутки на каждом маршруте отдельно. |
|         8 | PNG-изображения крупнее фактического размера отображения; оценочная экономия до 644 КиБ на странице | Каталог, конструкторы, товары                                                                    | Среднее                           | Средняя   | Подготовить подходящие размеры и адаптивные версии WebP/AVIF. Оценки экономии разных страниц не суммировать.              |
|         9 | Первоначальный рендер блокируют CSS и внешние ресурсы; оценка задержки 290–620 мс                   | Страницы из Lighthouse-отчётов                                                                   | Среднее                           | Средняя   | Сократить критические CSS- и шрифтовые запросы; необязательные ресурсы загружать вне критического пути.                   |
|        10 | Сжатие HTML не включено; оценочная экономия 7–14 КиБ                                                | Страницы из Lighthouse-отчётов                                                                   | Низкое                            | Низкая    | Включить gzip или Brotli на production-сервере/прокси.                                                                    |
|        11 | Для части изображений Supabase Storage срок кэширования около часа; оценочная экономия до 520 КиБ   | Главная, каталог, конструкторы и товары                                                          | Низкое                            | Средняя   | Увеличить Cache-Control для неизменяемых публичных изображений; не применять автоматически к аватарам.                    |

**Внешний JavaScript:** Lighthouse сообщает примерно о 197–209 КиБ неиспользуемого и около 59 КиБ неминифицированного JS. Во время замеров найден внешний скрипт Kaspersky примерно на 170 КиБ; всю оценку нельзя приписывать приложению Noir Bijoux. До отдельного подтверждения этот пункт не получает самостоятельный приоритет проекта.

## 8. Исправления, повторные замеры и оставшиеся проблемы

| Страница                       | Performance | Accessibility | Best Practices | SEO |   FCP |   LCP |  TBT |   CLS | HTML-отчёт                                                                                     |
| ------------------------------ | ----------: | ------------: | -------------: | --: | ----: | ----: | ---: | ----: | ---------------------------------------------------------------------------------------------- |
| `/about`                       |          99 |           100 |            100 | 100 | 0,8 с | 0,9 с | 0 мс |     0 | [about_AFTER.html](reports/after/about_AFTER.html)                                             |
| `/catalog`                     |          97 |           100 |            100 | 100 | 0,9 с | 1,0 с | 0 мс |     0 | [catalog_AFTER.html](reports/after/catalog_AFTER.html)                                         |
| `/product/earrings-black-rose` |          98 |           100 |            100 | 100 | 0,8 с | 1,1 с | 0 мс | 0,003 | [product-earrings-black-rose_AFTER.html](reports/after/product-earrings-black-rose_AFTER.html) |
| `/login`                       |          99 |           100 |            100 |   — | 0,8 с | 0,8 с | 0 мс |     0 | [login_AFTER.html](reports/after/login_AFTER.html)                                             |
| `/register`                    |          99 |           100 |            100 |   — | 0,8 с | 0,8 с | 0 мс |    0  | [registration_AFTER.html](reports/after/registration_AFTER.html)                               |

### Что показали новые прогоны

- **Каталог:** проверки подписей формы `label` и `select-name` проходят; `color-contrast` тоже проходит. Accessibility в новом одиночном прогоне — 100 против 88 в исходной сводке. Это подтверждает подписи фильтра/сортировки и контраст в данном запуске, но не решает оставшуюся проблему LCP каталога (см. ниже).
- **Вход и регистрация:** `color-contrast` проходит, Accessibility в новых отчётах — 100 против 95 в исходной сводке. При этом один отдельный невзвешенный аудит доступного имени корзины всё ещё выдаёт замечание; итоговый балл категории его не отражает.
- **`/login`:** приложенный снимок исходного HTML теперь показывает `<meta name="robots" content="noindex, nofollow">`. Это подтверждено только для страницы входа; для `/register`, `/cart` и `/checkout` нужны отдельные снимки исходника.
- **`/about`:** LCP-изображение имеет `fetchpriority="high"`, обнаруживается в исходном документе и не загружается лениво. В этом прогоне LCP — 0,9 с; аудит LCP request discovery проходит.
- **Карточка серёг:** LCP-изображение также имеет `fetchpriority="high"`, доступно в исходном документе и не загружается лениво. CLS в новом прогоне — 0,003, тогда как в исходном индивидуальном отчёте был 0,19, а в сводной таблице — медиана 0,066. Это заметное улучшение в одном запуске, но из-за предупреждения Lighthouse и отсутствия серии повторов пока не следует объявлять проблему окончательно устранённой.