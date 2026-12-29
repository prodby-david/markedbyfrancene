# ADR 0001: Home-Service Only Model, Post-Session Travel Buffer, and Monthly Schedule Summary

## Status

Accepted (partially superseded by [ADR 0003](0003-lean-v1-moscow-scope-cut.md): `GET /api/availability/month` and `travel_fee_proof_*` fare screenshot uploads were deferred to post-v1 while the home-service model, `0` / `60`-minute trailing travel allowance, and `GET /api/availability/calendar` + `slots` remain in v1).

## Context

Marked by Francene operates as a 100% home-service makeup business where the Artist travels to each client's home, hotel, or event venue (`bookings.service_address`, `NOT NULL`).

Two scheduling gaps remained after migrating to the home-service UUID schema:

1. **Stacked Travel Buffer Trap:** Configuring both `travel_buffer_before_minutes = 45` and `travel_buffer_after_minutes = 45` stacks both buffers between adjacent sessions (`45 + 45 = 90` minutes), or `60 + 60 = 120` minutes if raised to 1 hour. For a 2-hour booking from `09:00` to `11:00` PHT, an exact 1-hour travel allowance requires rejecting `11:00` and `11:30` while allowing `12:00`, and allowing a `17:00`-`19:00` last slot on a `09:00`-`19:00` day.
2. **Client Dashboard Monthly Visibility:** `GET /api/availability/calendar` requires `service_id` and returns only `{ date, status, open_slots_count }` without working-hour windows, anonymous unavailable blocks, or open slot lists, and the Client Dashboard (`/bookings`) did not display the Artist's current-month schedule.

## Decision

1. **Home-Service Only Schema & API (Confirmed):**
   - `services` carries no `allows_studio`, `allows_on_location`, or fixed `on_location_fee_centavos` flags.
   - `bookings` carries no `venue_type`, requires `service_address` (`NOT NULL`), and tracks round-trip `travel_fee_centavos` via client fare proof and Artist confirmation.
2. **Single Trailing Travel Allowance (`buffer_before = 0`, `buffer_after = 60` minutes):**
   - Set `config/booking.php` defaults to `travel_buffer_before_minutes = 0` and `travel_buffer_after_minutes = 60`.
   - For every booking:
     - `occupied_start_at = start_at`
     - `occupied_end_at = end_at + 60 minutes`
   - Candidate slots fit the working day when `start_at >= win_start` and `end_at <= win_end` (the Artist's trip home happens after closing hours).
   - Because every booking carries its own trailing 60-minute allowance and PostgreSQL enforces half-open intervals `tstzrange(occupied_start_at, occupied_end_at, '[)') WITH &&`, an exact 1-hour gap is guaranteed symmetrically regardless of whether the morning or afternoon booking is created first.
3. **Anonymous Monthly Schedule Endpoint (`GET /api/availability/month`):**
   - Add `GET /api/availability/month?month=YYYY-MM` (optional `service_id` and `addon_ids[]`) alongside the existing lightweight `GET /api/availability/calendar`.
   - Return per-day `status` (`open` | `limited` | `full` | `closed`), `is_past`, `is_outside_horizon`, `open_window`, merged anonymous `occupied_blocks`, and `open_slots`.
   - Enforce a strict zero-PII privacy rule: never include client names, emails, phones, `service_address`, `client_notes`, booking IDs, or reference codes.

## Consequences

- **Exact 1-Hour Gap Without Dead Zones:** PostgreSQL GiST exclusion constraints and application-level overlap checks enforce an exact 60-minute travel allowance in both chronological directions without double-stacking buffers.
- **Zero Breaking Changes to Existing Calendar Queries:** `GET /api/availability/calendar` stays backward-compatible while automatically inheriting the corrected `0` / `60` travel allowance math.
- **Privacy-Safe Client Dashboard Calendar:** Clients immediately see the Artist's monthly schedule on `/bookings` and can click any open slot to launch `/book` with date and time pre-selected.
