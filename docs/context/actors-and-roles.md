# Actors and Roles

## Actor Summary

| Actor | Auth Requirement | Primary Goal |
| :--- | :--- | :--- |
| Guest Visitor | Unauthenticated | Browse featured landing page looks, active services, and PHP pricing. |
| Registered Client | Authenticated (`role = client`) | Complete the 5-step `/book` checkout, upload 50% deposit receipt + optional inspo photos, track status, and cancel within cutoff rules. |
| Artist / Admin (Francene) | Authenticated (`role = admin`) | Solo makeup artist and administrator managing catalog, weekly hours, single-date overrides, deposit verification, travel fees, reschedules, and appointment outcomes. |
| Queue Worker and Scheduler | Internal system process | Expire elapsed checkout/re-upload holds, prune abandoned private media, dispatch queued emails, and send 24-hour reminders. |

## Detailed Role Boundaries

### Guest Visitor

- Views public editorial landing page (`/`), service menu (`/services`), and legal policies (`/terms`, `/privacy`).
- Must register or sign in (`/register`, `/login`) and verify email before entering `/book` or managing personal bookings.

### Registered Client

- Manages own account profile (`/profile`, client-guarded) and authentication session.
- Selects a service, home/venue address, add-ons, optional one-way ride-hailing fare estimate, and open slot on `/book` (holding at most one unpaid initial checkout lock at a time).
- Uploads 50% deposit proof receipts and up to `5` optional makeup inspiration photos directly during Step 5 of checkout or on `/bookings/:id` (including during an admin-requested 24-hour re-upload window).
- Cancels own active bookings (enforcing 48-hour lead-time cutoff on `confirmed` bookings).
- Cannot inspect other clients' bookings, receipts, or inspiration images.

### Artist / Admin (Francene)

- Full operational control over services, add-ons, weekly recurring working hours, and single-date overrides/blackouts.
- Reviews reservations via `/admin/bookings` (`pending_verification` filter and inspection drawer) and inspects private deposit receipts via 10-minute signed URLs.
- Approves deposits (`confirmed`), requests receipt re-uploads with required `rejection_reason` (granting a 24-hour re-upload hold), or declines bookings (`declined_by_admin`).
- Sets/confirms official round-trip `travel_fee_centavos`, reschedules non-terminal bookings, and marks confirmed appointments `completed` or `no_show`.

### Background Queue Worker and Scheduler

- Executes asynchronous jobs without blocking HTTP responses.
- Runs `bookings:expire-holds` every minute, `bookings:send-24h-reminders` every 15 minutes, and `media:prune-orphans` daily with overlap locks.
