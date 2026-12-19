# ONETAP — Digital Identity Platform

Премиальная цифровая визитка, которая открывается по NFC-ссылке. Каждый пользователь получает персональный адрес вида `onetap.kg/alexander`, редактирует профиль через защищённую админ-панель и раздаёт настоящий VCF-файл контакта.

**ONE TAP. YOUR WORLD.**

---

## 1. Стек

| Слой | Решение |
|---|---|
| Фреймворк | Next.js 15 (App Router, SSR), React 19, TypeScript |
| Данные | Prisma 6 + SQLite (локально) / PostgreSQL (продакшн) |
| Авторизация | bcryptjs + подписанные JWT (jose) в httpOnly-cookie, middleware |
| Валидация | Zod |
| QR | `qrcode` (генерация в браузере, без запросов к серверу) |
| Стили | Кастомный CSS с токенами тем, без UI-фреймворков |

---

## 2. Структура проекта

```
prisma/
  schema.prisma          User → Profile → Visit
  seed.ts                демо-данные и учётные записи
public/
  avatar-default.svg     аватар по умолчанию
  favicon.svg
  uploads/               загруженные фотографии
src/
  app/
    page.tsx                          лендинг и каталог профилей
    [slug]/page.tsx                   SSR профиля, SEO, JSON-LD
    [slug]/ProfileView.tsx            клиентский UI профиля
    admin/                            панель управления
    api/[slug]/visit/route.ts         счётчик посещений
    api/[slug]/vcard/route.ts         генерация VCF
    api/admin/...                     логин, профили, пользователи, загрузка
  components/                         UI-компоненты, иконки
  lib/
    db.ts, auth.ts, session.ts, cookies.ts
    profile.ts                        нормализация ссылок, vCard
    validation.ts, i18n.ts, slug.ts, rate-limit.ts
  middleware.ts                       защита /admin и /api/admin
```

---

## 3. Быстрый старт

Требуется Node.js 20+.

```powershell
cd onetap
npm install
npm run db:push
npm run db:seed:local
npm run dev:local
```

Откройте http://localhost:3000.

### Демо-доступы (после seed)

| Роль | Логин | Пароль | Что видит |
|---|---|---|---|
| ADMIN | `shaqirovvv` (или `shaqirovvv@onetap.kg`) | `kon20088002` | все профили, управление пользователями |
| OWNER | `owner@onetap.kg` | `kon20088002` | только свой профиль `/alexander` |

Профили: `/alexander` (персональный) и `/onetap` (компания).

> Обязательно смените пароли и `SESSION_SECRET` перед публикацией.

### Переменные окружения

Скопируйте `.env.example` в `.env`:

```env
DATABASE_URL="file:./dev.db"
SESSION_SECRET="длинная-случайная-строка"
NEXT_PUBLIC_BASE_URL="http://localhost:3000"
```

Для локальной разработки используется SQLite и `prisma/schema.sqlite.prisma`. Основная схема `prisma/schema.prisma` настроена на PostgreSQL — это то, что уедет на Vercel.

`NEXT_PUBLIC_BASE_URL` используется для канонических URL, VCF и ссылок в админке. Если его не задать, приложение само возьмёт адрес из `VERCEL_URL` на Vercel или `http://localhost:3000` локально. QR и «поделиться» всегда используют фактический адрес страницы.

---

## 4. Что реализовано

### Публичный профиль `/{slug}`
- Аватар, имя, должность, организация, локализованное описание RU/KG/EN.
- Шесть контактов с оригинальными иконками: Instagram, WhatsApp, Telegram, сайт, телефон, email.
- Переключатели темы и языка; выбор сохраняется в `localStorage`.
- `SAVE CONTACT` — сервер отдаёт настоящий `text/vcard` с CRLF, полями `N`, `FN`, `ORG`, `TITLE`, `TEL`, `EMAIL`, `URL` и заголовком `Content-Disposition: attachment`.
- «Поделиться» через `navigator.share` с fallback на копирование, копирование ссылки, QR-код.
- Счётчик посещений с дедупликацией по cookie на 24 часа (запись в таблицу `Visit`).
- Появление элементов с staggered-анимацией, поддержка `prefers-reduced-motion`.
- SEO: динамические title/description, canonical, OpenGraph, Twitter Card, JSON-LD `Person`.
- Адаптив под Android и iPhone (safe viewport, тач-состояния, размеры 360px+).

### Админ-панель `/admin`
- Вход по email/паролю, JWT в httpOnly-cookie, middleware + серверная проверка на каждом запросе.
- Ограничение попыток входа (10 на 10 минут с IP).
- Создание, редактирование и удаление профилей.
- Изменение имени, фото (загрузка файла с проверкой MIME и сигнатуры, до 4 МБ), описаний на трёх языках, всех контактов.
- Включение/отключение каждой кнопки отдельно.
- Выбор темы и языка по умолчанию, публикация/скрытие профиля.
- Роли `ADMIN` / `OWNER`: владелец видит только свои карточки, администратор — все и может создавать пользователей.

### Безопасность
- Zod-валидация всех входящих данных, whitelist slug и URL фотографии.
- Пароли хешируются bcrypt (12 раундов); в БД никогда не попадают открытые пароли.
- Заголовки `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`.
- Внешние ссылки открываются с `noopener noreferrer`.

---

## 5. Как привязать NFC-карту

1. Запишите на карту NDEF-запись типа URL: `https://onetap.kg/alexander`.
2. Для каждого владельца создайте отдельный профиль в `/admin` и используйте его slug.
3. QR-код на странице профиля ведёт на тот же адрес — можно печатать его на карте как запасной способ доступа.

---

## 6. Публикация

**GitHub → Vercel:** полная пошаговая инструкция в [DEPLOY.md](DEPLOY.md). Проект уже подготовлен: PostgreSQL-схема, миграция, `vercel.json`, загрузка фото в Vercel Blob.

**VPS / Node-сервер:** можно использовать SQLite (`prisma/schema.sqlite.prisma`) или PostgreSQL. Для SQLite: `npm run dev:local` либо собрать сборку с SQLite-схемой. Позади поставьте Nginx с TLS; `prisma/dev.db` и `public/uploads` должны быть на постоянном диске и в бэкапе.

### Чек-лист перед запуском

- [x] `SESSION_SECRET` сгенерирован (значение в `.env.vercel.local`)
- [x] Логин и пароль админки изменены на `shaqirovvv` / `kon20088002`
- [ ] `DATABASE_URL` и `BLOB_READ_WRITE_TOKEN` добавлены в Vercel
- [ ] `NEXT_PUBLIC_BASE_URL` указывает на рабочий домен (не обязательно — есть fallback на `VERCEL_URL`)
- [ ] TLS включён (иначе cookie не будет `Secure`)
- [ ] Домен и DNS настроены
- [ ] Бэкапы БД настроены

---

## 7. Полезные команды

```powershell
npm run dev             # разработка (PostgreSQL / Vercel-режим)
npm run dev:local       # разработка с SQLite
npm run build           # production-сборка под PostgreSQL
npm run start           # запуск собранного приложения
npm run db:push         # синхронизация SQLite-схемы
npm run db:seed:local   # демо-данные в SQLite
npm run db:seed:prod    # демо-данные в PostgreSQL (DATABASE_URL задан)
npm run db:studio       # визуальный просмотр SQLite-БД
npm run db:migrate:deploy # миграции PostgreSQL
```

---

## 8. Проверенные сценарии

- `GET /alexander` → страница с корректными ссылками `instagram.com/onetap_kg`, `wa.me/996220233693`, `t.me/shaqirovvv`.
- `GET /api/alexander/vcard` → файл `alexander.vcf`, `text/vcard`, имя/телефон/email/сайт/организация заполнены.
- `POST /api/alexander/visit` → счётчик увеличивается один раз в сутки на браузер.
- `POST /api/admin/login` → httpOnly-cookie; `/admin`, `/api/admin/profiles` доступны только с ней.
- OWNER не видит чужие профили и не имеет доступа к управлению пользователями.
- Загрузка PNG через админку → файл сохраняется в `public/uploads` и отображается в профиле.
- Отключение кнопки в админке убирает её из профиля и из JSON-LD.
