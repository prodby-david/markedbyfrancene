# Product Backlog (Post-MVP Features & Deferred Roadmap)

Tracking list for everything **outside the lean v1 MVP** defined in [Product Vision and Scope](product-vision-and-scope.md) and [ADR 0003](../adr/0003-lean-v1-moscow-scope-cut.md). Keep this file synchronized whenever a feature is promoted into an active milestone, cut, or completed.

## Status Key

- **In MVP (v1 Complete in Code):** Built for the current v1 core (listed only as boundary context; see [Product Vision and Scope](product-vision-and-scope.md) for full spec).
- **MVP Gap (Pre-Launch):** Required before live client traffic on v1, tracked here so nothing slips through.
- **Deferred (Post-v1 - Could Have):** Removed from the v1 codebase and database schema via migration `2026_12_16_000003` to keep v1 small and maintainable.
- **Candidate (Future Idea):** Net-new enhancement not yet approved for a milestone.
- **Won't Have (Out of Scope):** Intentionally excluded unless business requirements change.

---

## 1. MVP Boundary Alignment (What Is Already in v1)

For quick comparison against the lists below, the current v1 MVP covers:

- **Auth & Roles:** Client registration, signed email verification, Sanctum SPA cookie sessions (`auth:sanctum`, bearer tokens rejected), password reset, client profile editing, and `client` / `admin` isolation.
- **Catalog:** Active services and global/service-scoped add-ons with server-computed 50% ceiling-half deposits (`PricingService`).
- **Scheduling:** Recurring weekly working hours, single-date overrides/blackouts, trailing 60-minute post-session travel buffer (`0` before / `60` after), `GET /api/availability/calendar`, and `GET /api/availability/slots`.
- **Checkout & Media:** Unified 5-step `/book` checkout with a 15-minute checkout lock (`checkout_hold_minutes = 15`), max 1 active unpaid initial checkout hold per client (`409 active_hold`), inline deposit receipt + inspo uploads (`private/staging/...` -> `private/...`), and `finfo` magic-byte checks.
- **Admin Ledger & Lifecycle:** `/admin/bookings` ledger (`/admin` redirects here) with approve, 24-hour re-upload request (`rejection_reason`), decline, official travel-fee confirmation, admin reschedule, `completed` / `no_show`, client self-cancellation (48h cutoff on confirmed bookings), queued `BookingLifecycleMail`, `bookings:expire-holds`, `bookings:send-24h-reminders`, `media:prune-orphans`, and `/terms` + `/privacy`.

---

## 2. Pre-Launch MVP Gaps (Finish Before Building Post-MVP Features)

| ID | Item | Area | Status | Notes / Acceptance Target |
| :--- | :--- | :--- | :--- | :--- |
| `V1-GAP-01` | Deposit payment destination details (GCash / bank account name, number, optional QR) | Web + API Mail | Done (set real values in `.env`) | Env-driven via `config/booking.php` (`BOOKING_GCASH_*`, `BOOKING_BANK_*`, `BOOKING_PAYMENT_QR_URL`) and `DepositPaymentInstructions`; exposed on `pending_deposit` `BookingResource`, `BookingNotificationService` emails, `/book` Step 5, and `DepositProofUploadModal`. |
| `V1-GAP-02` | PostgreSQL migration, rollback, and test verification | API / DB | Done | Verified `migrate`, `migrate:rollback --step=3`, `migrate`, and `vendor/bin/phpunit` (via consolidated `phpunit.xml`) on local PostgreSQL 18 (`marked_byfrancene_test`) and PostgreSQL 16 in GitHub Actions CI. |
| `V1-GAP-03` | Static SPA rewrite config & `apps/web/.env.example` | Web / Deploy | Done | Added `apps/web/vercel.json` (rewrites to `/index.html`) and `apps/web/.env.example` (`VITE_API_URL`). |
| `V1-GAP-04` | Expired-hold `409` recovery on `/book` Step 5 | Web | Done | `assertNotExpiredHold` returns `errors.hold_expired`; `useClientBookingSubmission` resets to Step 3 on both receipt upload and hold cancellation `409`s (covered by Vitest). |
| `V1-GAP-05` | Filter `/book` auto-resume query & server-side `/bookings` tabs | Web + API | Done | `/book` queries `status: 'action'`; `GET /api/bookings` returns `meta.bucket_counts` and `priority_booking`; `/bookings` filters server-side and `postAuth.ts` warms the matching query key (covered by PHPUnit + Vitest). |
| `V1-GAP-06` | Non-local admin account provisioning (`admin:create`) | API / Ops | Done | Added `php artisan admin:create` (interactive secret password prompt, `--promote` supported) in `CreateAdminUserCommand.php` (covered by PHPUnit). |
| `V1-GAP-07` | End-to-end live browser & worker verification | Full Stack | Open | Verify real Sanctum cookies/CORS on shared parent domain subdomains, S3/R2 presigned `PUT` CORS, SMTP delivery, `queue:work`, and `schedule:run`. |
| `V1-GAP-08` | GitHub Actions CI pipeline | DevOps | Done | Added `.github/workflows/ci.yml` running Pint, migrations + rollback check, `vendor/bin/phpunit` on PostgreSQL 16, ESLint, Vitest, and Vite build (verified passing on `master`). |

---

## 3. Deferred Post-v1 Features (Could Have - Removed from v1)

Every item below matches the **Could Have** list in [Product Vision and Scope](product-vision-and-scope.md) and [ADR 0003](../adr/0003-lean-v1-moscow-scope-cut.md). None exist in the active v1 schema or routes; each can be re-introduced in a focused milestone once v1 is live and stable.

| ID | Feature | Former Artifacts / Reference | Re-Introduction Trigger | Status |
| :--- | :--- | :--- | :--- | :--- |
| `POST-01` | Verified Client Reviews & Admin Moderation | `reviews` table, `/reviews`, `/admin/reviews` | Once completed v1 bookings generate real testimonials worth moderating and publishing. | Deferred (Post-v1) |
| `POST-02` | Dynamic Portfolio Lookbook Gallery & Admin CMS | `portfolio_items` table, `/portfolio`, `/admin/portfolio` | When static curated reference cards on `/` need frequent uploads/reordering without redeploys. | Deferred (Post-v1) |
| `POST-03` | Client Self-Service Rescheduling | `bookings.reschedule_count`, `POST /api/bookings/{booking}/reschedule` | When manual admin rescheduling creates noticeable DM overhead. | Deferred (Post-v1) |
| `POST-04` | Admin Overview Dashboard | `GET /api/admin/overview`, `/admin/overview` | When booking volume justifies summary KPI cards beyond the `/admin/bookings` status-count pills. | Deferred (Post-v1) |
| `POST-05` | Bulk Date-Range Schedule Overrides & Plan-Month UI | `POST /api/admin/availability/overrides/bulk` | When the artist frequently blocks multi-day trips or holidays at once. | Deferred (Post-v1) |
| `POST-06` | Public `/availability` Page & Duplicate Month Endpoint | `/availability`, `GET /api/availability/month`, `ignore_booking_id` | If prospects want to check dates before creating an account (note: `GET /api/availability/calendar` already exists). | Deferred (Post-v1) |
| `POST-07` | Client Ride-Hailing Fare Screenshot Upload | `bookings.travel_fee_proof_*`, `travel-fee-proof` routes | Only if numeric one-way fare estimates + manual admin confirmation cause frequent fare disputes. | Deferred (Post-v1) |

---

## 4. Candidate Future Enhancements (Post-v1 - Not Yet Approved)

Use this section to park new ideas during v1 development so they do not creep into the active sprint.

| ID | Idea | Value / Problem Solved | Dependency / Notes | Status |
| :--- | :--- | :--- | :--- | :--- |
| `IDEA-01` | Admin payment-account settings (configurable GCash/bank/QR in DB) | Lets Francene rotate bank/wallet details without editing env vars or redeploying. | Only needed if payment details change often; start static/env-based in `V1-GAP-01`. | Candidate |
| `IDEA-02` | Admin email notification when travel fee changes or client cancels/uploads inspo | Keeps artist informed without polling `/admin/bookings`. | Evaluate noise level after live usage. | Candidate |
| `IDEA-03` | Client notification when admin confirms or updates official travel fee | Implemented in `BookingNotificationService::sendTravelFeeUpdated()` (shows updated 50% deposit due while `pending_deposit`, or remaining balance otherwise). | Tie into `BookingNotificationService` and `BookingLifecycleMail`. | Done |
| `IDEA-04` | Expanded frontend UI & E2E test suite (Playwright / Vitest) | Covers `/book` wizard, auth flows, `AdminServicesPage`, and `AdminSchedulePage` end-to-end. | Add incrementally after `V1-GAP-08` CI is running. | Candidate |
| `IDEA-05` | Exportable booking ledger CSV / simple earnings report | Helps track monthly deposits and completed session totals. | Lightweight query over `bookings`; keep read-only. | Candidate |
| `IDEA-06` | Calendar `.ics` invite attachment on confirmed bookings | Lets client and artist save confirmed appointments directly to Google/Apple Calendar. | Pure PHP generator; no external API needed. | Candidate |
| `IDEA-07` | Error tracking & uptime alerting (e.g., Sentry / health monitor) | Catches queue failures, failed uploads, and 500s quickly in production. | Decide hosting provider first. | Candidate |

---

## 5. Won't Have (Explicitly Out of Scope)

Aligned with [Product Vision and Scope](product-vision-and-scope.md) and [ADR 0003](../adr/0003-lean-v1-moscow-scope-cut.md):

- Online payment gateway integrations (PayMongo, Stripe, direct e-wallet APIs).
- SMS or mobile push notifications.
- Loyalty points, coupons, or referral programs.
- Native mobile applications (iOS / Android).

---

## 6. How to Promote a Backlog Item

1. Confirm all `V1-GAP-*` pre-launch blockers affecting the item are closed.
2. Move the item into **Product Vision and Scope** and record a new ADR if it changes schema, state-machine, or architectural rules.
3. Update affected specs (`database-schema.md`, `api-contract.md`, `frontend-routes-and-screens.md`, workflows) alongside the implementation.
4. Keep **one item per PR** so commits and rollbacks stay clean.
