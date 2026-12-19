# Slot Calculation Algorithm

## Inputs

- `date`: Local date (`YYYY-MM-DD` in `Asia/Manila`).
- `service`: Active `services` row providing `duration_minutes`.
- `addons`: Selected active `service_addons` with quantities contributing `sum(extra_minutes * quantity)`.
- Scheduling configuration constants (`apps/api/config/booking.php`):
  - `slot_step_minutes` (default `30` minutes)
  - `min_notice_hours` (default `24` hours)
  - `max_horizon_days` (default `180` days)
  - `travel_buffer_before_minutes`: `0` minutes
  - `travel_buffer_after_minutes`: `60` minutes (1-hour post-session travel allowance)

## Occupied Window Formula

All bookings are home-service appointments. Applying a single trailing travel allowance avoids stacked double-buffers while guaranteeing an exact 1-hour transit gap between adjacent bookings regardless of creation order:

```text
end_at            = start_at + session_minutes
occupied_start_at = start_at
occupied_end_at   = end_at + 60 minutes
```

## Single-Day Open-Slot Computation (`GET /api/availability/slots`)

1. **Lazy Hold Expiration:** `SlotAvailabilityService::expireStaleHolds()` expires any elapsed `pending_deposit` holds (`hold_expires_at <= now()`) before slot calculation and dispatches expired notifications cleanly after commit.
2. **Validate Horizon:** Confirm `date` in `Asia/Manila` falls within `[today, today + max_horizon_days]`. Otherwise emit zero slots.
3. **Determine Working Windows for `date`:**
   - Query `availability_overrides` for `date`.
   - If `is_closed = true`, return zero slots.
   - If `is_closed = false`, use `[override.start_time, override.end_time]` as the working window.
   - Otherwise query active `availability_rules` matching `day_of_week(date)` in `Asia/Manila`.
4. **Compute Total Session Length:**
   - `session_minutes = service.duration_minutes + sum(addon.extra_minutes * quantity)`.
5. **Query Conflicting Occupied Windows:**
   - Fetch active `bookings` rows (`status IN ('pending_deposit', 'pending_verification', 'confirmed')`) overlapping the expanded UTC bounds of the target Manila date.
6. **Generate and Filter Candidate Start Times:**
   - Candidate starts align to `slot_step_minutes` (`30`-minute boundaries starting from the window opening minute) with `microsecond === 0`, `t >= now('Asia/Manila') + min_notice_hours`, `t >= win_start`, and `t + session_minutes <= win_end`.
   - Exclude `t` if any active booking satisfies `booking.occupied_start_at < cand_occ_end AND booking.occupied_end_at > cand_occ_start`.
7. **Emit Available Slots:** Emit surviving slots containing `start_time` (`HH:MM` PHT), `start_at_manila`, `start_at_utc`, `end_at_manila`, and `end_at_utc`.

## Lightweight Calendar Status Endpoint (`GET /api/availability/calendar`)

Uses a single batched month query (`availability_rules`, `availability_overrides`, and active `bookings` for the month) plus the identical `0` / `60`-minute travel allowance rules to compute per-day `{ date, status, open_slots_count }` (`open`, `booked`, `closed`, `outside_horizon`) for Step 3 date picking on `/book` without exposing any client PII.

## Server Re-Verification on Write

`BookingService::create()` and `BookingService::rescheduleByAdmin()` never rely on pre-fetched browser slots. Inside a PostgreSQL transaction serialized with `acquireCalendarWriteLock()` and protected by the GiST exclusion constraint `tstzrange(occupied_start_at, occupied_end_at, '[)') WITH &&`, `SlotAvailabilityService::resolveAndValidateWindow()` re-validates step alignment (`offsetSeconds % (slot_step_minutes * 60) === 0`), zero microseconds, working windows, horizon, and overlaps before committing.
