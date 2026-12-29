# Non-Functional Requirements: Security and Privacy

## Scope

Defines cookie authentication, bearer rejection, CORS/proxy controls, private storage isolation, staging-to-immutable upload hygiene, rate limits, and secret protection.

## Requirements

- **NFR-SEC-01 - Cookie-Only Sanctum Sessions & CSRF Protection:** Authenticated API calls require HTTPS, HTTP-only SameSite cookies, and CSRF validation (`X-XSRF-TOKEN`). Bearer personal access tokens are explicitly rejected via `Sanctum::getAccessTokenFromRequestUsing` (`401`). CSRF exemption applies strictly to HMAC-signed `storage/private-upload/*`.
- **NFR-SEC-02 - Strict CORS & Proxy Headers:** `config/cors.php` enables `supports_credentials = true` and trims `FRONTEND_URL` with zero wildcard origins. `bootstrap/app.php` trusts configured proxies while excluding `X-Forwarded-Host`.
- **NFR-SEC-03 - Authorization Policies:** Every resource endpoint enforces `BookingPolicy` or `role` middleware verifying ownership or `admin` role.
- **NFR-SEC-04 - Staging-to-Immutable Storage Isolation:** Receipts and inspo photos upload only into `private/staging/...`, cannot overwrite existing keys (`409`), stay unservable from public/local filesystem endpoints (`'serve' => false`), and promote on verification to immutable `private/...` paths accessible via 10-minute signed URLs (`Cache-Control: private, no-store`, `X-Content-Type-Options: nosniff`).
- **NFR-SEC-05 - Upload Hygiene:** `MediaPresignService` enforces UUID key structure, disk existence, bounded `max_upload_bytes` (`5 MB`), and `finfo` magic-byte inspection (`8192`-byte read cap). Invalid uploads are deleted immediately.
- **NFR-SEC-06 - Rate Limiting:** Login, registration, password reset (`auth-password` email+IP + IP), verification links, booking writes, upload presigns (`upload-presign`), and public catalog reads enforce explicit Laravel rate limiters.
- **NFR-SEC-07 - Secret & Seeder Hygiene:** Credentials live exclusively in `.env` (never committed or read into code), and `DatabaseSeeder` guards fixture seeding to `local` and `testing` environments.
