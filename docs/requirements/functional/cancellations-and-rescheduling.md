# Functional Requirements: Cancellations and Rescheduling

## Scope

Covers client self-service cancellation rules and Artist (Admin) reschedule and decline overrides. (Client self-rescheduling was deferred to post-v1 per [ADR 0003](../../adr/0003-lean-v1-moscow-scope-cut.md).)

## Requirements

- **FR-CAN-01 — Client Cancellation Rules:** Owning clients can cancel active (`pending_deposit` with unelapsed hold, `pending_verification`, or `confirmed`) bookings with an optional reason (`POST /api/bookings/{booking}/cancel`). Unpaid checkout holds and unapproved submissions can be cancelled any time prior to the session; `confirmed` bookings require `start_at - now() >= 48 hours` (`client_cutoff_hours = 48`).
- **FR-CAN-02 — Client Cutoff and Expired-Hold Guards:** Self-cancelling a `confirmed` booking inside the 48-hour cutoff fails with HTTP `422` instructing the client to contact the Artist; self-cancelling an already-elapsed `pending_deposit` hold returns HTTP `409`.
- **FR-CAN-03 — Admin Rescheduling (`POST /api/admin/bookings/{booking}/reschedule`):** Artist (Admin) can move any non-terminal booking whose hold has not expired (`409` on expired hold) to a valid working-window slot (via `start_at` ISO timestamp or `date` + `start_time`), bypassing client cutoffs while enforcing server working hours and overlap/GiST exclusion locks.
- **FR-CAN-04 — Admin Decline / Cancellation (`POST /api/admin/bookings/{booking}/decline`):** Artist (Admin) declines or cancels any non-terminal, un-expired booking with required `reason` (`max:1000`), transitioning to `declined_by_admin` and immediately releasing the slot.

## Acceptance Criteria

- Cancelling or declining transitions the booking immediately and frees `[occupied_start_at, occupied_end_at)` in subsequent slot queries.
- Admin rescheduling rolls back cleanly with HTTP `409 Conflict` if the target slot overlaps another active booking.
- Terminal bookings (`completed`, `expired`, `cancelled_by_client`, `declined_by_admin`, `no_show`) cannot be cancelled or rescheduled.
