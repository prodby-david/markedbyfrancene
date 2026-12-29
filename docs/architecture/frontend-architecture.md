# Frontend Architecture (`apps/web`)

## Technology Stack

- **Runtime & Build:** React 19, TypeScript `~6.0.3`, Vite 8 (`@vitejs/plugin-react`), managed with `pnpm` (`workspace: web`).
- **Routing:** React Router (`createBrowserRouter`) with lazy-loaded route modules (`lazyRoute.tsx`) and role/verification route guards (`GuestOnly`, `RequireAuth`).
- **HTTP Client & Server State:** Credentialed **Axios** instance (`api/client.ts`) with CSRF cookie orchestration (`ensureCsrfCookie`, `withCsrfRetry`) paired with **TanStack Query** (`queryClient.ts`, `queryKeys.ts`).
- **Styling & Motion:** Tailwind CSS v4 via `@tailwindcss/vite` with CSS-first `@theme` tokens in `src/index.css` plus `motion/react` accessible animations (`StaggerGroup`, `StaggerItem`, `PortalModal`, `PortalSidebarDrawer`).
- **Linting & Type Rules:** ESLint 10 flat config (`eslint.config.js` including `eslint-plugin-react-hooks` React 19 rules) and `tsconfig.app.json` enforcing `verbatimModuleSyntax` and `erasableSyntaxOnly`.

## Module Structure

```text
apps/web/src/
├── api/                   # client.ts, errors.ts, queryClient.ts, queryKeys.ts, auth.api.ts,
│                          # catalog.api.ts, clientPortal.api.ts, bookingMedia.api.ts,
│                          # adminBookings.api.ts, adminCatalog.api.ts, adminSchedule.api.ts
├── features/
│   ├── auth/              # SignIn, SignUp, ForgotPassword, ResetPassword, VerifyEmail, hooks/validation
│   ├── catalog/           # Public /services catalog menu and add-ons list
│   ├── client/            # Unified 5-step /book wizard (incl. BookPaymentStep), /bookings ledger,
│   │                      # /bookings/:id detail, /profile, DepositProofFormFields, inspo uploader
│   ├── admin/             # AdminLayout, QuickJump, Bookings ledger & verification drawer, Services CRUD,
│   │                      # Schedule weekly hours & single-date override editor
│   ├── landing/           # Public homepage hero, journey, stats, featured reference looks, FAQ/contact
│   └── legal/             # Plain-English /terms and /privacy pages
├── routes/                # router.tsx, publicRoutes.tsx, clientRoutes.tsx, adminRoutes.tsx,
│                          # RouteGuards.tsx, postAuth.ts, routeRedirect.ts, RouteSkeletons.tsx
├── shared/                # Layout (SiteHeader/SiteFooter), portal chrome, UI primitives (PortalModal,
│                          # TextField, PortalButton, etc.), hooks (useAuthUser, useDialogFocus,
│                          # useHoldCountdown, usePortalSidebar), constants, lib, motion, types
├── index.css              # @import "tailwindcss"; and @theme brand tokens
└── main.tsx               # App entry with QueryClientProvider and RouterProvider
```

## TanStack Query Caching Strategy (`api/queryKeys.ts`)

| Query Key Helper | Key Pattern | `staleTime` | Invalidation Trigger |
| :--- | :--- | :--- | :--- |
| `authQueryKeys.user` | `['auth', 'user']` | `5 minutes` | Login, register, logout, email verification, profile update |
| `catalogQueryKeys.services` | `['catalog', 'services']` | `5 minutes` | Admin service or add-on mutations |
| `catalogQueryKeys.availabilityCalendar(params)` | `['availability', 'calendar', params]` | Short (`0-30s`) | Booking create/cancel/expire, deposit submit, admin schedule mutations |
| `catalogQueryKeys.availabilitySlots(params)` | `['availability', 'slots', params]` | `0 ms` (refetched live) | Same availability prefix invalidations (`catalogQueryKeys.availabilityPrefix`) |
| `clientQueryKeys.bookings(filters)` | `['client', 'bookings', normalizedFilters]` | `30 seconds` | Booking create, cancel, deposit proof upload, inspo upload/delete |
| `clientQueryKeys.bookingDetail(id)` | `['client', 'booking', id]` | `30 seconds` | Booking detail mutations on that booking |
| `adminQueryKeys.bookings(filters)` | `['admin', 'bookings', normalizedFilters]` | `15 seconds` | Approve, request re-upload, decline, reschedule, travel fee, outcome |
| `adminQueryKeys.bookingDetail(id)` | `['admin', 'booking', id]` | `10 seconds` | Same admin booking mutations (`adminQueryKeys.bookingDetailPrefix`) |
| `adminQueryKeys.services` / `addons` | `['admin', 'services']`, `['admin', 'addons']` | `60 seconds` | Admin service/add-on CRUD (global `addons` only fetched when `services.length === 0`) |
| `adminQueryKeys.schedule` | `['admin', 'schedule']` | `30 seconds` | Weekly rules or single-date override save/delete |

## Direct Staging Upload Integration

1. Browser pre-validates file MIME and 5 MB limit via `clientValidation.ts`.
2. Step 5 (`/book`) or `DepositProofUploadModal` / `BookingInspoPanel` calls presign endpoints (`POST .../presign`) to obtain a staging signed `upload_url`, `required_headers`, and `private/staging/...` `object_key`.
3. Frontend streams the file with bare `axios.put(upload_url, file, { headers, withCredentials: false, withXSRFToken: false })`.
4. Frontend posts `object_key` and metadata to `POST .../deposit-proof` or `POST .../inspo`; the API verifies the staged binary, promotes it to an immutable `private/...` key, updates booking state, and invalidates booking & availability caches.
