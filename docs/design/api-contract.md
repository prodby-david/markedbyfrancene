# API Contract (`apps/api`)

## Conventions

- **Base Prefix:** `/api` (plus `/sanctum/csrf-cookie` for CSRF initialization, `/` for app liveness, and HMAC-signed `/storage/private-upload/{path}` & `/storage/private-view/{path}` when running with the `local` private disk).
- **Authentication:** Cookie-based Laravel Sanctum SPA stateful sessions (`auth:sanctum`). `Authorization: Bearer ...` headers are explicitly ignored/rejected with `401`.
- **Response Envelope:** Single resources wrap in `{ "data": ... }`; paginated endpoints return `{ "data": [...], "meta": { "current_page", "last_page", "per_page", "total", ... }, "links": { ... } }` (`GET /api/admin/bookings` includes `meta.status_counts`; client `GET /api/bookings` includes `meta.bucket_counts` and top-level `priority_booking`).
- **Validation & Conflict Errors:** `422 Unprocessable Entity` and `409 Conflict` return `{ "message": "...", "errors": { ... } }`. Auth, ownership, and missing-resource errors return explicit `401`, `403`, and `404` JSON payloads on `api/*`.

## Rate Limiters (`AppServiceProvider`)

| Limiter | Quota | Scope | Applied Routes |
| :--- | :--- | :--- | :--- |
| `auth-login` | 5/min per email+IP, 20/min per IP | Login brute-force defense | `POST /api/login` |
| `auth-register` | 5/min per IP | Account spam prevention | `POST /api/register` |
| `auth-password` | 5/min per email+IP, 20/min per IP | Forgot/reset password | `POST /api/forgot-password`, `POST /api/reset-password` |
| `auth-verification` | 6/min per user ID or IP | Verify & resend links | `GET /api/email/verify/{id}/{hash}`, `POST /api/email/verification-notification` |
| `booking-write` | 15/min per user ID or IP | Client booking create & cancel | `POST /api/bookings`, `POST /api/bookings/{booking}/cancel` |
| `upload-presign` | 20/min per user ID or IP | Signed URL & media attachment | Deposit proof & inspo presign + store endpoints |
| `public-read` | 120/min per IP | Public catalog & availability | `GET /api/services*`, `GET /api/availability/*` |

## Health & Authentication Endpoints

| Method | Path | Access | Notes |
| :--- | :--- | :--- | :--- |
| `GET` | `/` | Public | Returns `{ "name": ..., "status": "ok" }` |
| `GET` | `/api/health` | Public | Returns `{ "status": "success", "message": "Makeup Reservation API is running." }` |
| `GET` | `/sanctum/csrf-cookie` | Public | Sets `XSRF-TOKEN` cookie for SPA mutations |
| `POST` | `/api/register` | Public | Name (`min:2`), lowercase unique email, PH mobile (`^(\+63|0)9\d{9}$`), password (`min:8`, letters+numbers, confirmed); queues verification email after commit |
| `POST` | `/api/login` | Public | Credential login; regenerates session cookie |
| `POST` | `/api/forgot-password` | Public | Returns generic non-enumerating success response and emails `/reset-password` link |
| `POST` | `/api/reset-password` | Public | Validates token/email/password, resets password, rotates remember token, invalidates sessions |
| `GET` | `/api/email/verify/{id}/{hash}` | Signed URL | UUID-constrained `{id}`; idempotent verification for guest or authenticated requests |
| `POST` | `/api/email/verification-notification` | `auth:sanctum` | Re-sends verification notification |
| `POST` | `/api/logout` | `auth:sanctum` | Invalidates session (`204 No Content`) |
| `GET` | `/api/user` | `auth:sanctum` | Returns `UserResource` |
| `PATCH` | `/api/user/profile` | `auth:sanctum` | Updates `name` and `phone` |

## Public Discovery & Availability Endpoints (`throttle:public-read`)

| Method | Path | Query / Behavior |
| :--- | :--- | :--- |
| `GET` | `/api/services` | Active services ordered by `sort_order`, including active scoped/global add-ons and server-computed 50% `deposit_centavos` preview |
| `GET` | `/api/services/{service:slug}` | Single active service detail (`404` if inactive/missing) |
| `GET` | `/api/availability/calendar` | `?month=YYYY-MM&service_id=<uuid>&addon_ids[]=<uuid>` - monthly per-day `{ date, status, open_slots_count }` summary |
| `GET` | `/api/availability/slots` | `?date=YYYY-MM-DD&service_id=<uuid>&addon_ids[]=<uuid>` - available slots (`start_time`, `start_at_manila`, `start_at_utc`, `end_at_manila`, `end_at_utc`) |

## Client Booking & Private Media Endpoints

| Method | Path | Access | Notes |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/bookings` | Client (`role:client`) | Paginated (`?status=action|upcoming|past|<BookingStatus>&page=&per_page=`, default 25) returning `meta.bucket_counts` (`action`, `upcoming`, `past`) and nullable `priority_booking` |
| `POST` | `/api/bookings` | Verified Client (`role:client`, `verified`) | Requires offset-bearing `start_at` (`Z`/`+08:00`) & `service_address`; optional `estimated_one_way_fare_centavos` (0-5,000,000); creates `pending_deposit` with **15-minute checkout lock**; returns `409` (`errors.active_hold`) if client already holds an active unpaid initial checkout hold |
| `GET` | `/api/bookings/{booking}` | Owner Client / Admin | Full `BookingResource` with fresh signed `inspo_media` preview URLs (internal `object_key` omitted from media resources); when `status` is `pending_deposit`, also includes nullable `deposit_payment` (`{ channels: [{ label, account_name, account_number }], qr_image_url }`) |
| `POST` | `/api/bookings/{booking}/cancel` | Owner Client | Cancels eligible active booking (`48h` cutoff on `confirmed`, optional `reason`); rejects expired holds (`409` with `errors.hold_expired`) |
| `POST` | `/api/bookings/{booking}/deposit-proof/presign` | Owner Client | Rejects non-`pending_deposit` or elapsed holds (`409` with `errors.hold_expired`); issues staging key `private/staging/deposits/{booking_id}/{uuid}.{ext}` (`jpg/png/webp/pdf`, <= 5 MB) |
| `POST` | `/api/bookings/{booking}/deposit-proof` | Owner Client | Accepts `object_key` (plus optional `payment_reference`, `amount_centavos`); rejects elapsed holds (`409` with `errors.hold_expired`); verifies staged object exists, size <= `max_upload_bytes`, `finfo` MIME; promotes to `private/deposits/...`; transitions booking to `pending_verification` and clears `hold_expires_at` |
| `GET` | `/api/bookings/{booking}/deposit-proof/url` | Owner Client / Admin | Returns 10-minute signed GET URL (`?proof_id=<uuid>`) |
| `POST` | `/api/bookings/{booking}/inspo/presign` | Owner Client | Rejects elapsed holds (`409` with `errors.hold_expired`) or terminal bookings (`409`); issues staging key `private/staging/inspo/{booking_id}/{uuid}.{ext}` (images only) |
| `POST` | `/api/bookings/{booking}/inspo` | Owner Client | Accepts `object_key` (plus optional `caption`); verifies staged image, promotes to `private/inspo/...`, persists row (max `5` per booking) |
| `DELETE` | `/api/bookings/{booking}/inspo/{inspoMedia}` | Owner Client | Scoped route binding (`404` cross-booking); rejects expired holds (`409` with `errors.hold_expired`); deletes DB row and private object |

## Admin Endpoints (`auth:sanctum`, `role:admin`)

| Method | Path | Notes |
| :--- | :--- | :--- |
| `GET` | `/api/admin/bookings` | Paginated (`?status=&search=&page=&per_page=`) with `meta.status_counts` |
| `GET` | `/api/admin/bookings/{booking}` | Full `AdminBookingResource` (`BookingResource` + client `client_name`, `client_email`, `client_phone`) |
| `POST` | `/api/admin/bookings/{booking}/deposit/approve` | Approves pending proof, confirms booking, clears `hold_expires_at`, queues confirmation mail |
| `POST` | `/api/admin/bookings/{booking}/deposit/request-reupload` | Requires `rejection_reason` (`max:1000`); rejects latest pending proof, sets `pending_deposit` with **24-hour `hold_expires_at`** |
| `POST` | `/api/admin/bookings/{booking}/decline` | Declines non-terminal, un-expired booking (`409` on expired hold) with `reason` |
| `POST` | `/api/admin/bookings/{booking}/reschedule` | Admin reschedule (`start_at` or `date` + `start_time` `!Y-m-d` / `H:i`); rejects expired holds (`409`) |
| `POST` | `/api/admin/bookings/{booking}/complete` | Marks `confirmed` booking as `completed` |
| `POST` | `/api/admin/bookings/{booking}/no-show` | Marks `confirmed` booking as `no_show` |
| `PATCH` | `/api/admin/bookings/{booking}/travel-fee` | Confirms official round-trip `travel_fee_centavos`, stamps `travel_fee_confirmed_at`, recalculates `total_centavos` & 50% deposit; rejects expired holds (`409`) |
| `GET/POST/PUT\|PATCH/DELETE` | `/api/admin/services` & `/{service}` | Service package CRUD (`409` on delete if referenced by bookings) |
| `GET/POST/PUT\|PATCH/DELETE` | `/api/admin/addons` & `/{serviceAddon}` | Scoped/global add-on CRUD (`409` on delete if referenced by bookings) |
| `GET/PUT` | `/api/admin/availability/rules` | Lists and replaces recurring weekly working rules (`0..6`) |
| `GET/POST/DELETE` | `/api/admin/availability/overrides` & `/{availabilityOverride}` | Single-date overrides/blackouts returning affected booking `conflicts` on save and delete |
