# UI Design System (`apps/web`)

## Aesthetic Direction

**Warm Editorial Beauty Artistry** — tailored for home-service bridal, event, and editorial beauty bookings. Visual hierarchy pairs calm, high-contrast typography with soft neutral surfaces, warm rosewood accents, and crisp reference framing so service clarity and the unified 5-step checkout remain the focal point.

## Tailwind CSS v4 Token Architecture

Design tokens are defined in `apps/web/src/index.css` using Tailwind CSS v4 `@theme` directives (no `tailwind.config.js`).

```css
@import "tailwindcss";

@theme {
  --font-display: "Cormorant Garamond", Georgia, serif;
  --font-sans: "Plus Jakarta Sans", ui-sans-serif, system-ui, sans-serif;

  --color-cream: #faf7f4;
  --color-sand: #f2ebe4;
  --color-blush-100: #f9e6e8;
  --color-blush-400: #d99aa3;
  --color-rosewood: #8f4a56;
  --color-espresso: #261d1b;
  --color-taupe: #594d48;
  --color-champagne: #c8a26a;
  --color-border-warm: #e4d8cf;
}
```

## Typography and Hierarchy

- **Display Headings (`--font-display`):** Hero titles, section headers, and service titles with generous tracking and balanced line heights (`1.15–1.25`).
- **UI & Body Copy (`--font-sans`):** Form controls, pricing breakdowns, time slots, status badges, and reservation tables (`>= 14px`–`16px` body size for comfortable mobile legibility).
- **Tabular Numerals:** Apply `tabular-nums` to all PHP currency amounts, slot times, and hold countdown timers so stacked values align vertically.

### Type Scale

| Role | Classes |
| :--- | :--- |
| Section and page title | `font-display text-5xl font-normal italic leading-none tracking-[-0.02em] sm:text-6xl lg:text-7xl` |
| Statement headline | `font-display text-5xl font-normal italic leading-[1.02] sm:text-6xl` |
| Lead paragraph | `text-sm leading-relaxed sm:text-base` with `text-taupe` on light surfaces and `text-cream/80` on dark surfaces |
| Item heading | `font-sans text-base font-bold tracking-tight` |
| Meta and captions | `text-xs text-taupe` (or `text-cream/80` on dark surfaces) |
| Buttons | Shared `buttonStyles.ts` styles: uppercase, `tracking-wide`, `text-xs` (`sm`) or `text-sm` (`md`, `lg`) |

## Radius Scale

- **`rounded-md` (6px):** Buttons, cards, panels, inputs and selects, calendar day cells, FAQ items, image frames, dialogs, and skeleton loaders.
- **`rounded-full`:** Badges, filter chips, round icon controls, and counters.
- **`rounded-sm` (4px):** Tiny indicators under 16px such as calendar legend swatches.
- Do not override button radius per call site; update `buttonStyles.ts` instead.

## Color Usage

- Body copy on `bg-espresso` surfaces uses `text-cream/80`.
- Contact and meta icons use `text-rosewood` as the accent.
- `--color-taupe` (`#594d48`) provides WCAG 2.1 AA contrast (`>= 4.5:1`) against `#faf7f4` and `#f2ebe4` backgrounds.

## Core Component Patterns

- **Slot Picker Buttons:** Clear visual differentiation across `available`, `selected`, and `disabled` states.
- **Status Badges (`BookingStatusBadge`):** Pair semantic colors with explicit labels across all 8 statuses (`Pending Deposit`, `Verifying Deposit`, `Confirmed`, `Completed`, `Cancelled`, `Declined`, `Expired`, `No-show`).
- **Checkout Summary & Stepper:** 5-step indicator locks Steps 1–4 cleanly once the Step 4 15-minute checkout lock is active and guides clients inline on Step 5.
- **Accessible Forms & Modals:** Visible `<label htmlFor>`, `role="alert"` inline errors with clean `aria-describedby` associations (omitting resolved hints when errors display), `useDialogFocus` initial focus + Tab cycling on modals/drawers, and strict `noValidate` forms for consistent inline error banners.
