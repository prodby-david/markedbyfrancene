# System Architecture

## Architectural Style

**Marked by Francene** uses a decoupled **Single-Page Application + Stateful JSON API** architecture inside a single repository:

- **`apps/web` (Client Tier):** React 19 + TypeScript 6 + Vite 8 + Tailwind CSS v4 SPA responsible for presentation, client-side routing, TanStack Query state coordination, and direct signed staging uploads for private booking media.
- **`apps/api` (Application & Domain Tier):** Laravel 13 + PHP 8.3 JSON API responsible for cookie-only Sanctum SPA authentication, authorization policies, dynamic schedule calculation, transactional 15-minute checkout locks, booking lifecycle transitions, signed upload issuance, and staging-to-immutable object verification.
- **`apps/api` Background Processes (Async Tier):** Laravel Queue Worker and Scheduler handling hold expirations (`bookings:expire-holds`), 24-hour reminders (`bookings:send-24h-reminders`), orphan media cleanup (`media:prune-orphans`), and queued emails (`BookingLifecycleMail`).
- **Backing Infrastructure:** PostgreSQL (local PostgreSQL in dev; Neon or Supabase in production), private object storage (S3/R2 in production or bounded signed `local` routes in development), and transactional SMTP/email delivery.

```mermaid
flowchart TB
    subgraph ClientTier["Client Tier (Browser)"]
        SPA["apps/web (React 19 + Vite 8 + TanStack Query + Axios)"]
    end

    subgraph AppTier["Application Tier (apps/api)"]
        API["Laravel 13 JSON API + Sanctum"]
        Scheduler["Laravel Scheduler"]
        Worker["Queue Worker"]
    end

    subgraph DataTier["Data and Media Tier"]
        PG["PostgreSQL (Core Data and GiST Slot Locks)"]
        PrivateStore["Private Object Storage (S3/R2 or Signed Local)"]
        Email["Transactional Email Service"]
    end

    SPA -->|"HTTPS /api/* + Sanctum Cookie"| API
    SPA -->|"Signed PUT (staging) & Signed GET"| PrivateStore
    API -->|"Transactions, FOR UPDATE & GiST Locks"| PG
    API -->|"Presign Staging, Verify MIME & Promote Key"| PrivateStore
    API -->|"Enqueue Jobs"| PG
    Scheduler -->|"Periodic Commands"| PG
    Worker -->|"Process Jobs"| PG
    Worker -->|"Deliver Emails"| Email
```

## Key Cross-App Principles

- **Separation of Concerns:** UI markup and client state remain exclusively in `apps/web`; domain validation, pricing calculations, slot availability, and persistence remain exclusively in `apps/api`.
- **Single Source of Truth:** Server responses dictate booking totals, hold deadlines, and transition eligibility; frontend validation only mirrors UX constraints.
- **Staging-to-Immutable Media Integrity:** Deposit receipts and client inspo photos upload straight to isolated staging keys before server verification promotes them into immutable final keys, avoiding PHP worker saturation without trusting client metadata.
