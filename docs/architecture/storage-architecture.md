# Storage Architecture

## Media Classification

In v1, **Marked by Francene** manages strictly private operational uploads (deposit receipts and client inspiration photos) on the configured `booking.private_disk` (`local` in development/testing or Amazon S3/R2 in production, with public filesystem serving disabled via `'serve' => false` on `local`):

| Media Type | Visibility | Staging Prefix | Immutable Final Prefix | Cache Policy |
| :--- | :--- | :--- | :--- | :--- |
| **Deposit Proof Receipts** | Strictly Private | `private/staging/deposits/{booking_id}/{uuid}.{ext}` | `private/deposits/{booking_id}/{uuid}.{ext}` | `Cache-Control: private, no-store` |
| **Client Inspo Photos** | Strictly Private | `private/staging/inspo/{booking_id}/{uuid}.{ext}` | `private/inspo/{booking_id}/{uuid}.{ext}` | `Cache-Control: private, no-store` |

Homepage editorial photography is bundled statically with `apps/web`.

## Staging-to-Immutable Private Upload Flow

```mermaid
sequenceDiagram
    participant Browser as Client / Admin Browser
    participant API as apps/api (Laravel)
    participant Store as Private Disk (S3/R2 or Local Signed Routes)

    Browser->>API: POST /api/bookings/{id}/deposit-proof/presign (mime, size)
    API->>API: Authorize owner, pending_deposit status & unelapsed hold, MIME & size limits
    API-->>Browser: 200 OK (upload_url, object_key under private/staging/, required_headers)

    Browser->>Store: PUT upload_url (binary stream; max_bytes enforced)
    Store-->>Browser: 200 OK

    Browser->>API: POST /api/bookings/{id}/deposit-proof (object_key, reference_no)
    API->>Store: Verify existence, byte size & finfo magic-byte MIME
    API->>Store: Promote object to immutable private/deposits/{id}/{uuid}.{ext}
    API-->>Browser: 201 Created (Booking transitions to pending_verification)

    Note over Browser,Store: Viewing Receipt (Admin or Owner)
    Browser->>API: GET /api/bookings/{id}/deposit-proof/url
    API-->>Browser: 200 OK (10-minute signed GET URL for immutable private/ key)
    Browser->>Store: GET signed_url
```

## Security Controls

- **Staging Prefix Quarantine:** Presigned uploads only permit keys under `private/staging/...`. Public/signed read routes (`GET /storage/private-view/{path}` on `local` and S3 read presigns) never serve unverified `private/staging/` objects and block path traversal (`..`, null bytes, non-printable chars).
- **Streaming Upload Bounds & Overwrite Block:** `LocalPrivateMediaController::upload` streams the request body into a bounded buffer matching `min(config('booking.max_upload_bytes'), signed max_bytes)` (`413` if exceeded, `422` if empty, `409` if target key already exists), with CSRF exempted only on HMAC-signed `storage/private-upload/*`.
- **Compensating Rollback & Orphan Pruning:** If DB persistence fails after promoting a staged object, the promoted destination key is deleted in rollback; abandoned files older than 24 hours across `private/staging`, `private/deposits`, and `private/inspo` are purged daily by `media:prune-orphans`.
