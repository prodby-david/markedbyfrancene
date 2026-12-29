# Frontend Routes and Screens (`apps/web`)

## Route Map

| Route | Guard | Screen Purpose |
| :--- | :--- | :--- |
| `/` | Public | Editorial landing page with value stats, booking journey, featured reference looks linking to `/services`, FAQs, and studio contact |
| `/services` | Public | Service menu listing active packages with PHP base rates, durations, computed 50% base deposits, and booking CTAs |
| `/terms` | Public | Plain-English Terms & Conditions aligned to the 15-minute checkout lock, 50% deposit rule, 48-hour client cancel cutoff, and private uploads |
| `/privacy` | Public | Plain-English Privacy Policy covering personal info, private receipt/inspo handling, and session security |
| `/login` | Guest Only | Email/password sign-in via Sanctum SPA cookie flow |
| `/register` | Guest Only | Client registration funnel leading to email verification |
| `/verify-email` | Public | Signed email verification completion page and role-aware continuation link |
| `/forgot-password` | Guest Only | Request password reset email |
| `/reset-password` | Guest Only | Complete password reset via email token |
| `/book` | Client (`role=client`, verified check inside page) | Unified 5-step checkout wizard (1. Service -> 2. Venue, Add-ons & Fare Estimate -> 3. Date & Slot -> 4. Review & 15-min Lock -> 5. Payment & Inspo), with auto-resume for active unpaid checkout holds |
| `/bookings` | Client (`role=client`) | Client booking list filtered by Action Needed, Upcoming, and Past, with pagination and live availability hold cues |
| `/bookings/:id` | Client (`role=client`) | Booking detail view showing schedule, pricing breakdown, hold timer, deposit receipt upload (24h re-upload or active checkout), inspo attachments, and self-cancellation (> 48h prior if confirmed) |
| `/profile` | Client (`role=client`) | Client profile name/PH mobile editor and email verification resend trigger (`/dashboard` redirects to `/bookings`) |
| `/admin` | Admin (`role=admin`) | Index route redirects to `/admin/bookings` |
| `/admin/bookings` | Admin (`role=admin`) | Paginated reservation ledger with server-computed `meta.status_counts`, search, `?inspect=<uuid>` verification drawer (approve deposit, request 24h re-upload, decline, reschedule, confirm travel fee, mark completed/no-show) |
| `/admin/services` | Admin (`role=admin`) | Service packages & global/scoped add-on CRUD, reordering, active toggles, and confirmed deletion modals |
| `/admin/schedule` | Admin (`role=admin`) | Recurring weekly hours editor and single-date custom-hours / blackout override calendar |

## Guard Behavior

- **Unauthenticated access to `/book`, `/bookings*`, `/profile`, or `/admin*`:** Redirects to `/login`, preserving safe relative destination (including `/reset-password` and query strings) without external/open redirects.
- **Unverified client attempting `/book`:** Renders an inline verification gate with a resend trigger calling `POST /api/email/verification-notification`.
- **Role isolation:** Non-client users hitting `/book`, `/bookings*`, `/profile`, or `/dashboard` redirect to `/admin/bookings`; non-admin users hitting `/admin*` redirect to `/bookings`.
