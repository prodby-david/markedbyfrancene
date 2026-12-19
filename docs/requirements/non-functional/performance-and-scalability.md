# Non-Functional Requirements: Performance and Scalability

## Scope

Defines API latency targets, PostgreSQL indexing, TanStack Query caching policies, asynchronous job offloading, and code-split mobile delivery.

## Requirements

- **NFR-PRF-01 — API Response Latency:** Public read endpoints (`GET /api/services`, `GET /api/availability/calendar`, `GET /api/availability/slots`) target under `200 ms` p95 server execution under typical solo-artist concurrency.
- **NFR-PRF-02 — Database Indexing:** PostgreSQL indexes target the actual v1 query shapes: GiST partial exclusion index on `bookings (occupied_start_at, occupied_end_at)`, B-tree indexes on `bookings (user_id, start_at)` and `(status, hold_expires_at)`, `availability_overrides (date)`, functional lowercase index `idx_users_email_lower`, and FK/unique indexes on proofs and inspo media.
- **NFR-PRF-03 — Client Cache & Invalidations:** `apps/web` uses normalized query keys in `queryKeys.ts`, differentiated `staleTime` values (5 min catalog/auth, 30s client bookings, 15s admin bookings, 0 ms live slot picks), and conditional loading (fetching `/api/admin/addons` only when `services.length === 0`).
- **NFR-PRF-04 — Asynchronous Mail & Direct Media Offloading:** Clients stream receipts and inspo media straight to private staging URLs without proxying upload bytes through API endpoints, and queued mail jobs keep request latency low.
- **NFR-PRF-05 — Bundle Efficiency:** Routes split public, client, and admin pages cleanly via `lazyRoute.tsx` so mobile guests never download admin portal code.
