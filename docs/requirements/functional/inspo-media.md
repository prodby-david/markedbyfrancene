# Functional Requirements: Inspo Media

## Scope

Covers private client makeup inspiration image attachments on bookings. (Homepage featured looks are curated static reference cards in `apps/web`; dynamic portfolio CMS was deferred to post-v1 per [ADR 0003](../../adr/0003-lean-v1-moscow-scope-cut.md).)

## Requirements

- **FR-MED-01 — Client Inspo Photo Attachments:** During Step 5 of `/book` or while a booking is active (`pending_deposit`, `pending_verification`, `confirmed`) on `/bookings/:id`, the owning client may attach up to `booking.max_inspo_per_booking` (`5`) makeup inspiration photos with optional style captions (`max:255`).
- **FR-MED-02 — Private Staging-to-Immutable Storage & Validation:** Client inspo images upload via `POST /api/bookings/{booking}/inspo/presign` into `private/staging/inspo/{booking_id}/{uuid}.{ext}` (`image/jpeg`, `image/png`, `image/webp` only, up to `booking.max_upload_bytes` / 5 MB). On `POST /api/bookings/{booking}/inspo`, `MediaPresignService` verifies file existence, byte bounds, and `finfo` magic-byte MIME content before promoting the object to an immutable `private/inspo/{booking_id}/{uuid}.{ext}` key.
- **FR-MED-03 — Strict Access & Deletion:** Inspo photos are served exclusively via short-lived (`10`-minute) signed URLs to the owning client and `admin` (included in `BookingResource` / `AdminBookingResource` responses on detail/admin reads). Only the owning client may attach or delete (`DELETE /api/bookings/{booking}/inspo/{inspoMedia}`) inspo images while the booking is active.

## Acceptance Criteria

- A client attempting to attach more than `5` inspo images to one booking receives HTTP `422`.
- Non-image payloads or spoofed MIME files are deleted from staging storage and rejected with HTTP `422`.
- Cross-booking deletion (`{inspoMedia}` not belonging to `{booking}`) returns HTTP `404` via scoped route binding; cross-client access returns HTTP `403`.
