# ADR 0003: Lean v1 Scope Cut (MoSCoW) and Unified 15-Minute Checkout Flow

- **Status:** Accepted
- **Date:** 2026-12-17
- **Related ADRs:** [ADR 0001](0001-home-service-only-and-travel-buffer.md), [ADR 0002](0002-server-authoritative-deposit-and-upload-verification.md)

## Context

Following an end-to-end codebase audit and re-establishment of the product's target users, user problem, and booking experience, two structural issues blocked fast maintenance and clean operations:

1. **Feature bloat beyond v1 priorities:** Reviews, Portfolio CMS, client self-rescheduling, admin overview aggregation, bulk multi-date schedule actions, public availability preview pages, duplicate monthly schedule endpoints, and ride-hailing fare-proof uploads expanded routes, components, and tests beyond what is essential to launch and operate cleanly.
2. **2-hour unpaid slot hoarding vs. immediate checkout payment:** Granting a 2-hour `pending_deposit` hold on creation allowed a single unverified or indecisive client to lock desirable slots without submitting payment. At the same time, allowing multiple simultaneous checkout locks let one user block multiple dates.

## Re-Established Product Alignment

- **Target Users:** Home-service makeup clients in Metro Manila/nearby areas (`client` role) booking occasion sessions, and the solo artist/owner (`admin` role, Francene) managing packages, working hours, deposit verification, and confirmed appointments.
- **User Problem:** Clients need clear pricing (50% deposit upfront + transparent travel estimate) and live slot certainty without manual DM back-and-forth; the artist needs double-booking protection, immediate payment submission, and a focused ledger to inspect receipts and schedule changes.
- **User Journey:** Browse services -> Sign in/verify -> Complete the unified 5-step `/book` checkout (Service -> Address, Add-ons, One-Way Fare Estimate -> Date & Slot -> Review & 15-min Lock -> Inline 50% Deposit Receipt + Optional Inspo Upload) -> Track status or cancel (> 48h on confirmed) on `/bookings` & `/bookings/:id` -> Artist verifies deposit on `/admin/bookings`.
- **Intended Outcome:** Higher booking conversion with zero unpaid multi-slot hoarding, strict server authority, and a compact, readable codebase.

## Decision

### 1. MoSCoW Scope Cut & Database Pruning

- **Must Have (v1 Core):** Auth/account verification (`auth:sanctum` cookie-only SPA sessions, bearer rejection), active service & add-on catalog, weekly hours + single-date overrides/blackouts (trailing 60-min travel buffer), unified 5-step `/book` checkout, private staging-to-immutable uploads for deposit receipts & client inspo photos, admin bookings ledger + verification drawer (approve, request 24h re-upload with `rejection_reason`, decline, reschedule, confirm travel fee, mark `completed`/`no_show`), client cancellation (48h cutoff on confirmed), queued lifecycle emails, hold expiration, and orphan cleanup.
- **Should Have (v1 Light — Kept):** Automated 24-hour pre-appointment reminders (`bookings:send-24h-reminders`) and plain-English `/terms` & `/privacy`.
- **Could Have (Deferred to Post-v1 & Pruned in Migration `2026_12_16_000003`):**
  - Verified Reviews & Moderation (`reviews` table and routes removed).
  - Portfolio Lookbook CMS (`portfolio_items` table and CMS routes removed; landing page retains static curated reference looks linking to `/services`).
  - Client Self-Service Rescheduling (`bookings.reschedule_count` column and `/api/bookings/{booking}/reschedule` removed; Admin Reschedule retained).
  - Admin Overview Dashboard (`GET /api/admin/overview` and `/admin` Overview removed; `/admin` redirects to `/admin/bookings`).
  - Bulk Date-Range Overrides (`POST /api/admin/availability/overrides/bulk` and multi-date/plan-month UI removed; single-date overrides and weekly rules retained).
  - Public `/availability` Page & Duplicate Monthly Summary (`GET /api/availability/month` and `ignore_booking_id` removed; `GET /api/availability/calendar` + `slots` retained for `/book`).
  - Ride-Hailing Fare Screenshot Upload (`bookings.travel_fee_proof_*` columns and `travel-fee-proof` routes removed; numeric `estimated_one_way_fare_centavos` and admin `PATCH /api/admin/bookings/{booking}/travel-fee` retained).
- **Won't Have:** Online payment gateways, SMS/push delivery, native mobile apps, and loyalty programs.

### 2. Unified 5-Step `/book` Checkout with 15-Minute Lock & Anti-Hoarding Guard

- Creating a booking immediately locks the slot inside a PostgreSQL transaction + GiST exclusion constraint with a **15-minute checkout hold** (`booking.checkout_hold_minutes = 15`).
- A client may hold **at most 1 active unpaid initial checkout hold** (`pending_deposit` without uploaded `deposit_proofs`, `hold_expires_at` unelapsed) at a time; attempting a second booking returns HTTP `409 Conflict` with `errors.active_hold` while `/book` auto-resumes the active hold at Step 5.
- Returning a booking via admin `request-reupload` grants a generous **24-hour re-upload window** (`booking.reupload_hold_hours = 24`) with required `rejection_reason` and is exempt from the initial-checkout hoarding block because at least one `deposit_proofs` row exists.
- Lazy stale-hold expiration runs on booking creation and slot queries via `SlotAvailabilityService::expireStaleHoldsForUser()`, dispatching expiry notification mail cleanly after commit.

### 3. Private Staging-to-Immutable Upload Lifecycle

- Presigned uploads target staging keys (`private/staging/{deposits|inspo}/{booking_id}/{uuid}.{ext}`), are verified on the configured disk (`exists`, size <= `max_upload_bytes`, `finfo` magic-byte MIME), and are promoted inside a compensating flow to immutable keys (`private/{deposits|inspo}/{booking_id}/{uuid}.{ext}`) before committing persistence.
- `LocalPrivateMediaController` provides bounded HMAC-signed upload/view routes when running on the `local` filesystem disk (`serve => false`).

## Supersession Notes

- **Partially supersedes ADR 0001:** Drops `GET /api/availability/month` and `travel_fee_proof_*` screenshot storage while keeping the home-service model (`service_address`), single trailing 60-minute travel allowance (`0` before / `60` after), and `GET /api/availability/calendar` + `GET /api/availability/slots`.
- **Partially supersedes ADR 0002:** Shortens initial booking checkout holds from 2 hours to 15 minutes (keeping 24 hours exclusively for admin-requested re-uploads), removes portfolio public key generation, and introduces staging-to-immutable private key promotion.

## Consequences

- Simpler codebase and documentation matching strictly what runs in v1.
- Immediate checkout conversion without multi-hour unpaid slot locks.
- Reversible post-v1 roadmap: features deferred under Could Have can be re-introduced cleanly when v1 stabilizes.
