# Authentication and Session Flow

## Strategy Overview

`apps/web` authenticates against `apps/api` using **Laravel Sanctum cookie-based SPA authentication**. No bearer tokens or personal access tokens are issued or accepted: `AppServiceProvider` explicitly overrides `Sanctum::getAccessTokenFromRequestUsing(static fn (): string => '')` so incoming `Authorization: Bearer ...` headers always fail with HTTP `401`.

## Required Cross-App Configuration

| Layer | File / Variable | Setting |
| :--- | :--- | :--- |
| Frontend API Origin | `apps/web/.env` (`VITE_API_URL`) | API origin (e.g., `http://localhost:8000` locally; `https://api.markedbyfrancene.com` in prod) |
| Trusted Proxies | `apps/api/config/trustedproxy.php` (`TRUSTED_PROXIES`) + `bootstrap/app.php` | Comma-separated proxy IPs or `*`; trusts `X-Forwarded-For/Port/Proto/AWS-ELB` while excluding `X-Forwarded-Host` |
| API Stateful Middleware | `apps/api/bootstrap/app.php` | Enables `$middleware->statefulApi()` |
| API CORS Policy | `apps/api/config/cors.php` | `'supports_credentials' => true`, `'allowed_origins' => [rtrim(FRONTEND_URL, '/')]`, `'paths' => ['api/*', 'sanctum/csrf-cookie']` |
| Sanctum Stateful Domains | `apps/api/config/sanctum.php` (`SANCTUM_STATEFUL_DOMAINS`) | Includes SPA host and port (`localhost:5173` locally; production SPA domain) |
| Session Cookies | `apps/api/config/session.php` | Shared parent `SESSION_DOMAIN`, `SameSite=Lax`, `Secure=true` in HTTPS production |

## Login and CSRF Handshake Sequence

```mermaid
sequenceDiagram
    participant Browser as apps/web (Browser / Axios)
    participant API as apps/api (Sanctum)
    participant DB as PostgreSQL (sessions)

    Browser->>API: GET /sanctum/csrf-cookie (withCredentials: true)
    API-->>Browser: 204 No Content + Set-Cookie: XSRF-TOKEN, laravel_session

    Browser->>API: POST /api/login (email, password, X-XSRF-TOKEN header, cookies)
    API->>DB: Verify user password and regenerate authenticated session
    API-->>Browser: 200 OK (User JSON) + Session Cookie

    Browser->>API: GET /api/user (withCredentials: true)
    API-->>Browser: 200 OK (Authenticated User + role)

    Browser->>API: POST /api/bookings (JSON payload, X-XSRF-TOKEN, cookies)
    API-->>Browser: 201 Created (Booking Resource + 15-min checkout hold)
```

## Security Invariants

- All mutating API requests use `withCsrfRetry()` in `apps/web/src/api/client.ts` to ensure `XSRF-TOKEN` is initialized and retry once on HTTP `419`.
- Direct binary upload requests to presigned S3/R2 or signed local URLs explicitly disable `withCredentials` and `withXSRFToken` (`storage/private-upload/*` uses HMAC URL signatures rather than CSRF tokens).
- On HTTP `401` from non-auth-check endpoints, Axios interceptor clears `['auth', 'user']` and `RouteGuards` redirects protected portals cleanly to `/login`.
- Login clears any previous portal queries and prefetches the destination role's initial bookings query (`postAuth.ts`).
