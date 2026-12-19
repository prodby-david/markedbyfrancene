# ADR 0002: Server-Authoritative Pricing, Verified Presigned Uploads, and Scope Pruning

- **Status:** Accepted (partially superseded by [ADR 0003](0003-lean-v1-moscow-scope-cut.md): initial checkout holds use a 15-minute lock while admin re-upload windows use 24 hours, portfolio image uploads are deferred to post-v1, and private uploads promote from `private/staging/...` to immutable `private/...` keys)
- **Date:** 2026-12-16
- **Related ADRs:** [ADR 0001](0001-home-service-only-and-travel-buffer.md), [ADR 0003](0003-lean-v1-moscow-scope-cut.md)

## Context

A full-stack audit across `apps/api` and `apps/web` surfaced three systemic integrity and scope mismatches:

1. **Dual-source deposit rules:** `services.deposit_centavos` coexisted alongside a stated "50% deposit" rule, creating drift between service settings, copy, and `PricingService::calculateDepositCentavos()`.
2. **Trusting presigned upload metadata:** Client upload completion requests supplied `object_key`, `mime_type`, and `file_size_bytes` without verifying storage object existence, real byte count, or magic-byte MIME content on the configured disk, and local development environments without S3/R2 needed a compatible local storage fallback.
3. **Unbacked frontend loyalty module:** `apps/web` contained placeholder UI, routes, and legal promises for a Loyalty feature with no backing schema or API endpoints in `apps/api`.

## Decision

1. **Drop `services.deposit_centavos` and compute deposit strictly server-side:**
   - Remove the `deposit_centavos` column from `services` via migration and remove writable deposit inputs from admin catalog endpoints and forms.
   - Always compute `deposit_required_centavos` server-side as the 50% ceiling half (`intdiv(max(0, $totalCentavos) + 1, 2)`) of `base_price_centavos + addons_total_centavos + travel_fee_centavos` in `PricingService`.
   - Expose read-only computed `deposit_centavos` previews via `ServiceResource`.
2. **Verify every uploaded private object and support S3/R2 plus `local` storage:**
   - Support both private S3/R2 object storage (production) and Laravel's `local` disk (development/testing) with signed upload and temporary preview URLs.
   - Enforce strict UUIDv7 object key structure and ownership (`private/{folder}/{booking_id}/{uuid}.{ext}`), object existence on disk, actual byte size within `booking.max_upload_bytes`, `finfo` magic-byte MIME verification (deleting invalid objects immediately), and cross-booking object-key uniqueness.
   - Generate server-assigned object keys (`portfolio/{uuid}.{ext}`) for portfolio image uploads, ignoring any client-supplied key, and reject non-HTTP(S) URLs such as `javascript:` or `blob:`.
   - Run `media:prune-orphans` on schedule to remove unreferenced private uploads older than the grace window.
3. **Prune unbacked Loyalty UI and copy:**
   - Remove placeholder Loyalty pages, navigation entries, types, constants, and legal terms until loyalty rules are specified and implemented in `apps/api` and PostgreSQL.

## Consequences

- Clients cannot manipulate deposits, travel fees, or upload metadata via forged payloads or spoofed MIME headers.
- Booking totals and deposits scale deterministically with add-ons and travel fees without manual drift per service.
- `local` and S3/R2 storage environments share one verified upload lifecycle.
