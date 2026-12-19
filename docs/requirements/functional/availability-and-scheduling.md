# Functional Requirements: Availability and Scheduling

## Scope

Covers Artist (Admin) schedule configuration (recurring weekly working hours, single-date custom-hours/blackout overrides, trailing home-service travel allowance, lead-time/horizon bounds) and querying of single-day open slots and calendar availability for `/book`.

## Requirements

- **FR-SCH-01 — Recurring Weekly Working Hours:** Artist (Admin) defines recurring daily availability windows per weekday (`0` Sunday through `6` Saturday) in `Asia/Manila` local time via `/admin/schedule`.
- **FR-SCH-02 — Single-Date Overrides and Blackouts:** Artist (Admin) creates, updates, or resets individual `availability_overrides` rows to block bookings (`is_closed = true`) or override working hours (`start_time`, `end_time`, optional `reason`) on a specific date.
- **FR-SCH-03 — Home-Service Travel Allowance:** All sessions apply a trailing 60-minute buffer (`travel_buffer_before_minutes = 0`, `travel_buffer_after_minutes = 60`), setting `occupied_start_at = start_at` and `occupied_end_at = end_at + 60 minutes`. Sessions fit within working hours when `end_at <= closing_time`.
- **FR-SCH-04 — Minimum Advance Notice and Horizon:** Enforces `min_notice_hours = 24` before `start_at` and `max_horizon_days = 180` future horizon.
- **FR-SCH-05 — Dynamic Availability Queries (`calendar` + `slots`):** `GET /api/availability/calendar` returns per-day `{ date, status, open_slots_count }` for a month, and `GET /api/availability/slots` returns open start times in `Asia/Manila` + UTC at `30`-minute steps after lazily expiring elapsed holds.
- **FR-SCH-06 — Conflict Surfacing Without Silent Cancellations:** Saving or deleting schedule rules or single-date overrides never cancels existing active bookings; affected active bookings are returned as `conflicts` for manual follow-up.

## Acceptance Criteria

- Slots overlapping any `pending_deposit`, `pending_verification`, or `confirmed` booking's `[occupied_start_at, occupied_end_at)` window are excluded from open slots.
- After a `09:00`–`11:00` booking (`occupied [09:00, 12:00)`), `11:00` and `11:30` are rejected while `12:00` is available.
- On a `09:00`–`19:00` day, a `17:00`–`19:00` booking (`occupied [17:00, 20:00)`) is permitted as the final session.
- Slots in blackout dates or inside minimum notice bounds are excluded.
