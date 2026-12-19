# Product Vision and Scope

## Purpose

**Marked by Francene** is a focused web reservation system for a solo home-service hair and makeup artist (Francene). It replaces manual social-media DMs and spreadsheets with live slot availability, transparent Philippine Peso pricing, an atomic 15-minute checkout lock with inline deposit receipt submission, and a clean admin booking ledger.

## Target Users, Problem, Journey, and Intended Outcome

- **Target Users:** Home-service event/bridal makeup clients (`client` role) booking in `Asia/Manila`, and the solo artist/administrator (`admin` role, Francene) managing packages, schedule availability, deposit verification, and session fulfillment.
- **User Problem:** Prospective clients struggle to see accurate open time slots and total session + travel costs upfront, while the artist loses hours manually preventing double-bookings and chasing blurry or unverified downpayment screenshots.
- **Core User Journey:**
  1. Prospective client explores curated looks and active makeup packages (`/`, `/services`) with upfront 50% downpayment calculation and travel-fee expectations.
  2. Client creates and verifies their account (`/register`, `/verify-email`), then completes the unified 5-step `/book` checkout (Service -> Address, Add-ons, and Optional One-Way Ride-Hailing Estimate -> Date & Slot -> Review & 15-min Slot Lock -> Inline 50% Deposit Receipt + Optional Inspo Photo Upload).
  3. Client tracks reservation state or cancels outside the 48-hour cutoff on `/bookings` and `/bookings/:id`; refreshing `/book` while an initial unpaid checkout hold is active automatically resumes Step 5.
  4. Artist (Admin) verifies payment proofs on `/admin/bookings` (approve, request 24-hour re-upload with `rejection_reason`, decline, confirm official round-trip travel fee, reschedule, or mark `completed` / `no_show`).
- **Intended Outcome:** Eliminate double-bookings and multi-hour unpaid slot hoarding, cut booking coordination overhead to minutes, and maintain a lean, easy-to-maintain v1 codebase.

## MoSCoW v1 Scope Prioritization

### Must Have (In-Scope v1 Core)

- **Authentication & Role Isolation:** Registration, signed email verification, Sanctum SPA cookie sessions (`auth:sanctum` with bearer tokens rejected), password reset, client profile editing, and `client` / `admin` boundaries.
- **Service & Add-On Catalog:** Active service packages and global/service-scoped add-ons with server-computed 50% ceiling-half deposits (`PricingService`).
- **Availability & Travel Buffer:** Recurring weekly working hours and single-date overrides/blackouts (`Asia/Manila`) with a trailing 60-minute post-session travel allowance (`0` before / `60` after), plus `GET /api/availability/calendar` and `GET /api/availability/slots`.
- **Unified 5-Step `/book` Checkout & Anti-Hoarding:** Atomic booking creation with a 15-minute checkout lock (`checkout_hold_minutes = 15`), maximum 1 active unpaid initial checkout hold per client (`409 active_hold`), and inline deposit receipt upload.
- **Private Staging-to-Immutable Media:** Deposit receipts and client inspo attachments (`private/staging/...` -> `private/...`) with `finfo` magic-byte verification, short-lived signed access, and bounded `local` disk dev routes.
- **Admin Ledger & Fulfillment:** Paginated `/admin/bookings` ledger (`/admin` redirects here) with verification drawer actions, official travel-fee confirmation, admin reschedule, `completed` / `no_show` outcomes, and client self-cancellation (48h cutoff on confirmed bookings).
- **Notifications & Cleanup:** Queued `BookingLifecycleMail` updates, `bookings:expire-holds`, and `media:prune-orphans`.

### Should Have (v1 Light — Included)

- Scheduled 24-hour pre-appointment reminder emails (`bookings:send-24h-reminders`).
- Plain-English `/terms` and `/privacy` policy pages synchronized to v1 behavior.

### Could Have (Deferred to Post-v1 Roadmap)

Deferred out of v1 codebase and database schema via [ADR 0003](../adr/0003-lean-v1-moscow-scope-cut.md):

- Verified client reviews & admin review moderation (`reviews`).
- Dynamic public portfolio lookbook gallery & admin portfolio CMS (`portfolio_items`; `/` retains curated static reference cards linking to `/services`).
- Client self-service rescheduling (`reschedule_count` and `/api/bookings/{booking}/reschedule`; admin reschedule stays active).
- Admin overview dashboard (`GET /api/admin/overview`), bulk date-range schedule overrides (`overrides/bulk`), public `/availability` page, `GET /api/availability/month`, and client ride-hailing fare screenshot uploads (`travel_fee_proof_*`).

### Won't Have

- Online payment gateway integrations (PayMongo, Stripe, direct wallet APIs).
- SMS or mobile push notifications, loyalty/points systems, and native mobile applications.
