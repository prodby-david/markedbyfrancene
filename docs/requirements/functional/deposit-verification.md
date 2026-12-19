# Functional Requirements: Deposit Verification

## Scope

Covers 15-minute checkout locks vs. 24-hour re-upload holds, staged-to-immutable private deposit receipt uploads, server verification, admin deposit approval/rejection/decline, and official round-trip travel-fee confirmation.

## Requirements

- **FR-DEP-01 — Dual-Window Temporary Holds:** New bookings enter `pending_deposit` with a **15-minute checkout lock** (`checkout_hold_minutes = 15`). If Admin requests a clearer receipt via `request-reupload`, the booking returns to `pending_deposit` with a **24-hour re-upload window** (`reupload_hold_hours = 24`). Expired holds fail presign/attach with `409 Conflict`.
- **FR-DEP-02 — Staged Presigned Private Deposit Uploads:** Clients upload receipts (JPEG, PNG, WebP, or PDF up to `5 MB`) to signed staging keys `private/staging/deposits/{booking_id}/{uuid}.{ext}` via `POST /api/bookings/{booking}/deposit-proof/presign`.
- **FR-DEP-03 — Verification, Key Promotion & Rollback:** On `POST /api/bookings/{booking}/deposit-proof`, `MediaPresignService` verifies staging existence, byte bounds, `finfo` magic bytes, and cross-booking key uniqueness before promoting the object to immutable `private/deposits/{booking_id}/{uuid}.{ext}` (deleting invalid uploads immediately and compensating on persistence failure). Inside a row-locked transaction, the booking moves to `pending_verification`, clears `hold_expires_at`, and notifies the Artist.
- **FR-DEP-04 — Admin Verification Actions:**
  - **Approve (`POST .../deposit/approve`):** Marks pending proof `approved`, stamps `reviewed_by` + `reviewed_at`, moves booking to `confirmed`, clears `hold_expires_at`, and emails client.
  - **Request Re-Upload (`POST .../deposit/request-reupload`):** Requires `rejection_reason` (`max:1000`), marks pending proof `rejected`, returns booking to `pending_deposit` with `hold_expires_at = now() + 24 hours`, and emails client.
  - **Decline (`POST .../decline`):** Rejects pending proofs, moves booking to `declined_by_admin` with `cancellation_reason`, frees slot, and emails client.
- **FR-DEP-05 — Official Travel Fee Confirmation:** Artist (Admin) sets or updates official round-trip `travel_fee_centavos` via `PATCH /api/admin/bookings/{booking}/travel-fee` on un-expired active bookings, stamping `travel_fee_confirmed_at` and recalculating `total_centavos` + 50% `deposit_required_centavos`.
- **FR-DEP-06 — Strict Proof Privacy:** Receipts are served solely to the owning client and `admin` via short-lived (`10`-minute) signed URLs (`GET /api/bookings/{booking}/deposit-proof/url`).
