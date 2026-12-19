# Workflow: Deposit Verification

## Trigger

A client submits their 50% downpayment receipt on Step 5 of `/book` (within the 15-minute checkout lock) or on `/bookings/:id` (during checkout or within the 24-hour re-upload window).

## Sequence Diagram

```mermaid
sequenceDiagram
    participant Client as Client Browser
    participant API as apps/api
    participant Store as Private Storage (S3/R2 or Signed Local)
    participant DB as PostgreSQL
    participant Admin as Artist (Admin) Browser
    participant Queue as Queue Worker

    Client->>API: POST /api/bookings/{id}/deposit-proof/presign
    API-->>Client: Signed staging PUT URL + private/staging/deposits/... key
    Client->>Store: PUT receipt image/PDF
    Store-->>Client: 200 OK
    Client->>API: POST /api/bookings/{id}/deposit-proof (object_key, payment_reference)
    API->>Store: Verify size & finfo magic bytes; promote to private/deposits/...
    API->>DB: Lock booking FOR UPDATE, verify pending_deposit & unelapsed hold
    API->>DB: Insert deposit_proofs (pending), status=pending_verification, hold_expires_at=null
    API->>Queue: Notify Admin (/admin/bookings?inspect={id}) and Client
    API-->>Client: 201 Created

    Admin->>API: GET /api/admin/bookings?status=pending_verification
    Admin->>API: GET /api/bookings/{id}/deposit-proof/url
    API-->>Admin: 10-min Signed GET URL
    Admin->>Store: Inspect receipt image/PDF

    alt Valid Receipt
        Admin->>API: POST /api/admin/bookings/{id}/deposit/approve
        API->>DB: Set proof=approved, booking=confirmed, hold_expires_at=null
        API->>Queue: Dispatch Confirmed email
    else Blurry / Incomplete Receipt
        Admin->>API: POST /api/admin/bookings/{id}/deposit/request-reupload (rejection_reason)
        API->>DB: Set proof=rejected (rejection_reason), booking=pending_deposit (+24h hold)
        API->>Queue: Dispatch Re-upload Requested email
    else Invalid / Declined Booking
        Admin->>API: POST /api/admin/bookings/{id}/decline (reason)
        API->>DB: Set pending proofs=rejected, booking=declined_by_admin (slot freed)
        API->>Queue: Dispatch Declined email
    end
```

## Concurrency & Edge-Case Guards

- Staging objects only promote into immutable `private/deposits/...` paths after magic-byte MIME and byte-bound validation succeed; if database commit fails after promotion, the promoted destination object is deleted in rollback.
- `DepositVerificationService` locks the booking row (`SELECT ... FOR UPDATE`) and checks `assertNotExpiredHold()` (`409` if elapsed), preventing concurrent upload vs. hold-expiration races.
- Rejecting a proof requires a non-empty `rejection_reason` (`max:1000`, `422` otherwise) and grants 24 hours (`reupload_hold_hours = 24`) for the client to upload a replacement from `/bookings/:id`.
