# Non-Functional Requirements: Usability and Accessibility

## Scope

Defines mobile-first usability, Philippine localization clarity, focus management, ARIA announcements, and WCAG 2.1 AA accessibility across `apps/web`.

## Requirements

- **NFR-UX-01 — Mobile-First Checkout & Admin Desk:** Public browsing, unified 5-step `/book` checkout, `/bookings`, `/bookings/:id`, and `/admin/*` screens operate cleanly on `360px`+ mobile viewports without horizontal overflow (desktop sidebar auto-closes when crossing `min-width: 1024px`).
- **NFR-UX-02 — Clear Timezone & Currency Presentation:** Appointment dates/times format explicitly in `Asia/Manila` (`PHT`), and PHP money displays via `formatPhpFromCentavos` with `tabular-nums`.
- **NFR-UX-03 — Responsive Checkout Hold & Validation Feedback:** Step 5 shows an active 15-minute checkout countdown synchronized via `useHoldCountdown`, inline receipt fields, and inline `noValidate` form validation.
- **NFR-UX-04 — Accessible Dialogs, Lists & Semantics:** Modals (`PortalModal`), mobile drawers (`PortalSidebarDrawer`), and the admin verification drawer (`BookingVerificationDrawer`) trap `Tab`/`Shift+Tab` inside the topmost `[role="dialog"]` and restore focus on close (`useDialogFocus`). Staggered lists emit valid semantic HTML (`<StaggerItem as="li">` directly inside `<ol>`).
- **NFR-UX-05 — Contrast & ARIA Live Regions:** `--color-taupe` (`#594d48`) meets WCAG 2.1 AA contrast (`>= 4.5:1`), status pills pair color with text, `TextField` links errors cleanly with `role="alert"` (omitting resolved hint IDs), and `AdminNotice` emits `aria-live` announcements.
