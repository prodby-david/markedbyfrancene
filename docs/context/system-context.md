# System Context

## Boundary Overview

**Marked by Francene** operates as a decoupled web application made of a React SPA (`apps/web`) communicating over HTTPS with a stateful Laravel JSON API (`apps/api`). Persistent state, private object storage, and outbound email are delegated to dedicated backing services.

```mermaid
flowchart TB
    Client["Client Browser (SPA)"]
    Admin["Artist / Admin Browser (SPA)"]
    WebHost["Static / Edge SPA Host (apps/web)"]
    API["Laravel 13 JSON API (apps/api)"]
    Worker["Laravel Queue Worker and Scheduler"]
    DB["PostgreSQL (Local / Neon or Supabase Prod)"]
    PrivateStore["Private Object Storage (S3/R2 Prod or Signed Local Dev)"]
    Mail["Transactional SMTP / Email Provider"]

    Client -->|"Loads bundle"| WebHost
    Admin -->|"Loads bundle"| WebHost
    Client -->|"HTTPS JSON + Sanctum Cookies"| API
    Admin -->|"HTTPS JSON + Sanctum Cookies"| API
    Client -->|"Direct PUT to Staging Key via Signed URL"| PrivateStore
    API -->|"SQL Queries, Row Locks and GiST Constraints"| DB
    API -->|"Signed Staging PUT, Key Promotion and Signed View"| PrivateStore
    API -->|"Dispatches Queued Jobs"| Worker
    Worker -->|"Expires Holds, Sends Reminders and Prunes Orphans"| DB
    Worker -->|"Delivers Transactional Emails"| Mail
```

## External Dependencies and Responsibilities

| External System | Interaction Pattern | Purpose |
| :--- | :--- | :--- |
| **PostgreSQL** (`pgAdmin 4` locally; `Neon` or `Supabase` in production) | TCP / TLS SQL over PDO (`pgsql`) | Relational store for users, catalog, availability rules/overrides, bookings, add-ons, deposit proofs, inspo metadata, and GiST slot-locking constraints. |
| **Private Object Storage** (S3/R2 in production; HMAC-signed `local` routes in local dev) | Direct `PUT` to `private/staging/...`, server-side verification & move to `private/...`, short-lived signed `GET` | Isolates downpayment receipts and client inspiration photos with zero public URL exposure. |
| **Transactional Email Service** | SMTP or provider API triggered via Laravel Queue Worker | Asynchronous delivery of verification links, password resets, lifecycle updates, and 24-hour reminders. |
