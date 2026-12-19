# ONETAP — GitHub → Vercel

Проект уже подготовлен для Vercel:

- `prisma/schema.prisma` — PostgreSQL (SQLite на Vercel не работает);
- `prisma/migrations/20261219000000_init/migration.sql` — миграция таблиц;
- `vercel.json` — перед сборкой сам выполняет `prisma migrate deploy`;
- `/api/admin/upload` — сохраняет фото в Vercel Blob, если задан `BLOB_READ_WRITE_TOKEN`;
- логин админки изменён на `shaqirovvv`, пароль `kon20088002`.

## 1. Что залить на GitHub

Папка проекта: `C:\Users\NnN\onetap`.

**Не добавляйте в репозиторий:** `node_modules`, `.next`, `.env`, `.env.vercel.local`, `prisma/dev.db`, загруженные фото из `public/uploads`. Всё это уже в `.gitignore`.

Готовый `SESSION_SECRET` лежит в `.env.vercel.local`. Файл в `.gitignore` — в GitHub он не попадёт, но значение оттуда нужно скопировать в Vercel.

## 2. Что создать один раз в Vercel

1. **Базу PostgreSQL** — Neon, Supabase или Vercel Postgres. Скопируйте connection string.
2. **Blob store** в разделе Storage → Blobs. Скопируйте `BLOB_READ_WRITE_TOKEN`.
3. Импортируйте GitHub-репозиторий в Vercel (New Project → Import). Framework определится как Next.js автоматически.

## 3. Переменные окружения

Vercel → Project → Settings → Environment Variables. Добавьте для **Production** (и Preview при желании):

| Name | Value |
|---|---|
| `DATABASE_URL` | строка подключения к PostgreSQL с `?schema=public&sslmode=require` |
| `SESSION_SECRET` | `DGXTLEyDVJyY5Krh-rUVcE-f72zc1tIdEH_Fdau2C6pXxekFk6C5SiEWy82tFZkE` |
| `NEXT_PUBLIC_BASE_URL` | `https://ваш-проект.vercel.app` (или ваш домен) |
| `BLOB_READ_WRITE_TOKEN` | токен из Blob store |

`NEXT_PUBLIC_BASE_URL` можно добавить и после первого деплоя — тогда надо будет сделать Redeploy, чтобы подставился адрес в QR/VCF/метаданных. QR и ссылка «поделиться» на странице используют `window.location`, поэтому работают даже без него.

## 4. Деплой

При пуше в GitHub Vercel сам соберёт проект: `prisma migrate deploy && npm run build`. Таблицы создадутся автоматически.

## 5. Заполнить базу (один раз)

После того как `DATABASE_URL` в Vercel настроен, выполните локально в PowerShell:

```powershell
$env:DATABASE_URL = "postgresql://user:password@host:5432/onetap?schema=public&sslmode=require"
npm run db:seed:prod
```

`db:seed:prod` сначала перегенерирует Prisma Client под PostgreSQL, затем заполнит базу. Обычный `npm run db:seed` использует тот клиент, который сгенерирован сейчас локально (SQLite), поэтому для боевой базы нужен именно `db:seed:prod`.

Команда создаст пользователей и демо-профили `/alexander` и `/onetap`. Повторный запуск безопасен — он обновит данные, а не дублирует их.

## 6. Вход и NFC

Откройте `https://ваш-проект.vercel.app/admin`:

- **Логин:** `shaqirovvv` (или `shaqirovvv@onetap.kg`)
- **Пароль:** `kon20088002`

В админке создайте карточку клиента, выберите владельца, заполните контакты и сохраните. Ссылка вида `https://ваш-проект.vercel.app/ivan-petrov` — именно её записывайте на NFC-карту как NDEF URL. QR на профиле ведёт туда же.

## Локальная разработка после перехода на PostgreSQL

Основная схема теперь PostgreSQL. Чтобы продолжать работать локально с SQLite:

```powershell
npm run dev:local      # перегенерирует Prisma Client под SQLite и запустит сервер
npm run db:push        # создаст prisma/dev.db
npm run db:seed:local  # заполнит демо-данными
```

`npm run build` всегда собирает проект под PostgreSQL — так что то, что лежит в GitHub, готово к Vercel.
