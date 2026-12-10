# Company Contact (Astro)

Сайт Marvel Power Group на Astro: три страницы (главная, Electricity, Renewable), форма обратной связи с письмом и контактом в HubSpot, оптимизация под поисковики и AI-ассистентов (SEO и GEO). Перенос WordPress-версии [company-contact](https://github.com/rizzexr-forge/company-contact).

## Стек

Astro 7, TypeScript, адаптер `@astrojs/node`, Vitest. Письма через Resend, контакты через HubSpot API (без SDK).

## Запуск

Нужны Node.js 22.23.4 или новее и Git.

```bash
git clone https://github.com/rizzexr-forge/company-contact-astro.git
cd company-contact-astro
npm install
cp .env.example .env
npm run dev
```

Сайт: http://localhost:4321 (открывайте через `localhost`, не через `127.0.0.1`).

| Команда | Что делает |
|---|---|
| `npm run dev` | сервер разработки |
| `npm test` | тесты |
| `npm run build` | сборка в `dist/` |
| `node dist/server/entry.mjs` | запуск собранного сайта |

## Настройки (`.env`)

| Переменная | Значение |
|---|---|
| `RESEND_API_KEY` | ключ API Resend |
| `MAIL_TO` | куда приходят сообщения. Без своего домена в Resend это e-mail владельца аккаунта |
| `MAIL_FROM` | адрес отправителя (необязательно) |
| `HUBSPOT_TOKEN` | токен приватного приложения HubSpot |

Без ключей сайт работает, но форма вернёт ошибку отправки. Файл `.env` в git не попадает.

## Структура

```text
src/
  pages/          index, electricity, renewable, api/contact, robots.txt, llms.txt
  layouts/        Base.astro: <head>, SEO-теги, JSON-LD
  components/     ContactForm, TeamCard, JsonLd
  content/team/   данные команды (по JSON-файлу на человека)
  lib/            site.ts (данные сайта), schema.ts (JSON-LD), contact.ts (логика формы)
public/           css, js, картинки и шрифты
```

Команда вынесена в Content Collections: карточка редактируется в одном JSON-файле, схема в `src/content.config.ts` проверяет поля при запуске.

## Форма

`POST /api/contact` (`src/pages/api/contact.ts`). Проверки по порядку:

1. Origin запроса совпадает с адресом сайта (защита от CSRF).
2. Honeypot-поле `website` пустое.
3. Time-trap: с загрузки страницы прошло не меньше 3 секунд.
4. Обязательные поля заполнены, e-mail корректен (адреса с кириллицей проходят).
5. Лимит: 5 запросов за 10 минут с одного IP.

Сообщение очищается: остаются только теги `b`, `i`, `strong`, `em`, `br`, `p`, `div` без атрибутов. Затем уходит письмо и создаётся контакт в HubSpot. Каждый запрос, в том числе отклонённый, пишется в лог сервера одной JSON-строкой.

## SEO и GEO

- На каждой странице `title`, `description`, canonical и Open Graph (`Base.astro`). Тексты хранятся в `src/lib/site.ts`.
- JSON-LD (schema.org): организация, сайт, страница, хлебные крошки и люди из команды (`src/lib/schema.ts`).
- `/llms.txt`: краткое описание сайта для языковых моделей, собирается из тех же данных.
- `/robots.txt`: явно разрешает AI-ботов (поиск ChatGPT, Claude, Perplexity и др.) и указывает sitemap. Боты, которые собирают данные для обучения моделей (`GPTBot`, `ClaudeBot`, `Google-Extended`, `Applebot-Extended`), можно убрать из списка в `src/pages/robots.txt.ts`.
- `sitemap-index.xml` создаётся при сборке.
- Страницы отдаются как готовый HTML без JavaScript, поэтому их читают и краулеры, которые JS не выполняют.

Перед публикацией замените `site` в `astro.config.mjs` на настоящий домен: от него зависят canonical, sitemap и JSON-LD.

## Ограничения

- Счётчик лимита хранится в памяти процесса: сбрасывается при перезапуске и не общий между несколькими экземплярами.
- Время для time-trap приходит из браузера и может быть подделано.
- Текст сообщения нигде не сохраняется, только в письме. E-mail и IP попадают в лог сервера.
- Запрос в HubSpot выполняется синхронно после отправки письма. Дубликат контакта не считается ошибкой.
- Ссылки на LinkedIn в `src/content/team` пока общие, поэтому в JSON-LD не попадают.
