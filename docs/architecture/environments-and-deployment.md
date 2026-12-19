# Environments and Deployment

## Environment Matrix

| Component | Local Development | Automated Testing | Production Target |
| :--- | :--- | :--- | :--- |
| **Frontend (`apps/web`)** | Vite 8 dev server (`http://localhost:5173`) | `pnpm --filter web lint`, `test`, `build` | Static SPA host / CDN (`https://markedbyfrancene.com`) |
| **Backend (`apps/api`)** | PHP / Laravel Serve (`http://localhost:8000`) | PHPUnit (`php -d extension=pdo_sqlite vendor/bin/phpunit`) + Pint | Managed PHP/Laravel container or PaaS (`https://api.markedbyfrancene.com`) |
| **PostgreSQL** | Local PostgreSQL 16+ | Ephemeral PostgreSQL test DB or SQLite `:memory:` | **Neon** or **Supabase** managed PostgreSQL (`sslmode=require`) |
| **Private Object Storage** | `BOOKING_PRIVATE_DISK=local` (`serve => false`, HMAC-signed upload/view routes) | `Storage::fake('s3')` / `Storage::fake('local')` | Amazon S3 or Cloudflare R2 private bucket (`private/staging/...` & `private/...`) |
| **Queue & Scheduler** | `php artisan queue:work` + `schedule:work` | `QUEUE_CONNECTION=sync` | Dedicated queue worker + 1-minute scheduler cron (`schedule:run`) |
| **Email** | Mailpit / `log` mailer | `MAIL_MAILER=array` | Transactional SMTP / API mailer |

## Required Environment Variables (Placeholders)

### `apps/api/.env`

- `APP_URL`, `FRONTEND_URL` (used for CORS origin, password reset URLs, email verification links, and mail CTA links), `SANCTUM_STATEFUL_DOMAINS`, `SESSION_DOMAIN`, `SESSION_SECURE_COOKIE`
- `TRUSTED_PROXIES` (empty by default, or comma-separated proxy CIDRs / `*` behind reverse proxies)
- `DB_CONNECTION=pgsql`, `DB_HOST`, `DB_PORT`, `DB_DATABASE`, `DB_USERNAME`, `DB_PASSWORD`
- `BOOKING_PRIVATE_DISK=local` (or `s3` in production)
- `FILESYSTEM_DISK=local` (or S3/R2 credentials `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_DEFAULT_REGION`, `AWS_BUCKET`, `AWS_ENDPOINT` when using `s3`)

### `apps/web/.env`

- `VITE_API_URL` (origin of `apps/api`, e.g., `http://localhost:8000`)

## Production Seeders & PostgreSQL Constraints

- `DatabaseSeeder` strictly guards sample fixture seeding to `app()->environment(['local', 'testing'])` so accidental `db:seed` runs in staging/production cannot create dummy accounts or catalog data.
- Enable `btree_gist` (`CREATE EXTENSION IF NOT EXISTS btree_gist;`) in PostgreSQL so GiST exclusion constraints on `tstzrange(occupied_start_at, occupied_end_at, '[)')` match across local and managed PostgreSQL instances.
