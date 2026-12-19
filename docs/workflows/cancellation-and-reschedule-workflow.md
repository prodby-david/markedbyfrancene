# Workflow: Cancellation and Rescheduling

## Client Cancellation

1. Client clicks **Cancel Booking** on `/bookings/:id` and optionally supplies a cancellation reason.
2. `BookingLifecycleService::cancelByClient()` locks the booking row inside a transaction (`SELECT ... FOR UPDATE`).
3. Eligibility checks:
   - Status must hold a slot (`pending_deposit`, `pending_verification`, or `confirmed`).
   - `assertNotExpiredHold` rejects expired `pending_deposit` rows with HTTP `409`.
   - If status is `confirmed`, `start_at - now()` must satisfy the 48-hour cutoff (`client_cutoff_hours = 48`); otherwise return HTTP `422`.
4. Booking transitions to `cancelled_by_client` (`cancellation_reason` recorded, `hold_expires_at` cleared), immediately freeing the occupied slot.
5. Dispatches queued cancellation confirmation email to client (`DB::afterCommit`).

## Artist (Admin) Rescheduling & Decline

1. Client self-service rescheduling is excluded from v1 per [ADR 0003](../adr/0003-lean-v1-moscow-scope-cut.md); clients needing a schedule change on a confirmed booking cancel (> 48h prior) or coordinate directly with the Artist.
2. **Admin Reschedule:** Artist invokes `POST /api/admin/bookings/{booking}/reschedule` (supplying `start_at` or `date` + `start_time`) via `BookingService::rescheduleByAdmin()`. Server validates non-terminal status and unelapsed hold (`409` on expired hold), enforces working hours/step alignment and overlap/GiST locks, updates timestamps, resets `reminder_24h_sent_at` when > 24h out, and queues `BookingLifecycleMail`.
3. **Admin Decline:** Artist invokes `POST /api/admin/bookings/{booking}/decline` with required `reason` (`max:1000`), marking pending proofs `rejected`, moving non-terminal un-expired bookings to `declined_by_admin`, releasing the slot, and emailing the client.
