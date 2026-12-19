# Workflow: Artist Schedule Management and Fulfillment

## Weekly Hours & Single-Date Overrides

1. Artist (Admin) navigates to `/admin/schedule`.
2. **Weekly Rules:** Admin sets active time windows per weekday (`0..6`) in `Asia/Manila` via `PUT /api/admin/availability/rules`.
3. **Single-Date Blackouts & Custom Hours:** Clicking any upcoming date cell opens `ScheduleDayEditor` (`AvailabilityOverrideController`):
   - `is_closed = true` marks the date closed (blackout).
   - `is_closed = false` overrides weekly hours for that single date with custom `[start_time, end_time]`.
   - **Reset to weekly hours** deletes the override (`DELETE /api/admin/availability/overrides/{availabilityOverride}`).
4. **Conflict Warning:** Saving weekly rules or saving/deleting a single-date override preserves all existing active bookings (`pending_deposit`, `pending_verification`, `confirmed`) and returns affected booking `conflicts` in the response and conflict banner.

## Appointment Day Fulfillment

1. Admin reviews upcoming and pending bookings on `/admin/bookings` (using status filters, debounced search, or `?inspect=<uuid>` drawer).
2. On/after the scheduled appointment time:
   - **Completed:** Admin invokes `POST /api/admin/bookings/{booking}/complete`, moving `confirmed` -> `completed`.
   - **No-Show:** Admin invokes `POST /api/admin/bookings/{booking}/no-show`, moving `confirmed` -> `no_show`.
