# Functional Requirements: Authentication and Accounts

## Scope

Covers client account registration, email verification, password recovery, credential sign-in, session logout, profile updates, and strict role-based isolation across `client` and `admin` roles.

## Requirements

- **FR-AUTH-01 - Client Self-Registration:** Prospective clients register using full name (`min:2`, `max:120`), unique email (trimmed and lowercased before persistence), Philippine mobile contact number (`^(\+63|0)9\d{9}$`), and password (`min:8`, `max:72`, confirmed, with letters and numbers). Self-registration creates `role = client` users inside a transaction and dispatches verification mail after commit.
- **FR-AUTH-02 - Email Verification Gate & Signing:** Newly registered clients start with `email_verified_at = null`. Signed verification links (`GET /api/email/verify/{id}/{hash}`) enforce UUID-bound `{id}`, verify signed URL signature and SHA-1 hash idempotently, and work both signed-in and unauthenticated. Authenticated users can request a resend (`POST /api/email/verification-notification`, `throttle:auth-verification`). Unverified clients cannot create bookings (`verified`).
- **FR-AUTH-03 - Cookie-Only Credential Sign-In:** Registered users sign in after fetching a Sanctum CSRF cookie (`throttle:auth-login`: 5/min per email+IP and 20/min per IP). Successful login regenerates the HTTP-only session cookie. `Authorization: Bearer ...` tokens are rejected (`401`).
- **FR-AUTH-04 - Password Recovery:** `POST /api/forgot-password` (`throttle:auth-password`: 5/min per email+IP and 20/min per IP) returns a non-enumerating generic success response and links to `/reset-password`; `POST /api/reset-password` resets credentials and invalidates active sessions.
- **FR-AUTH-05 - Role Isolation:** Policies and `role` middleware separate `client` and `admin` endpoints and portal routes (`/book`, `/bookings`, `/profile` vs. `/admin/*`).
- **FR-AUTH-06 - Profile Maintenance:** Clients update display name (`min:2`, `max:120`) and Philippine mobile phone via `PATCH /api/user/profile`. Role and `email_verified_at` are read-only.
- **FR-AUTH-07 - Session Termination:** Authenticated users sign out via `POST /api/logout`, invalidating the session and regenerating the CSRF token (`204 No Content`).
