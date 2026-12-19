# Workflow: Hold Expiration, Orphan Pruning, and Reminders

## Trigger & Schedule

Configured in `apps/api/routes/console.php`:

1. **Expired Holds (`bookings:expire-holds`):** Runs every minute (`everyMinute()->withoutOverlapping(5)`). Transitions `pending_deposit` bookings whose `hold_expires_at <= now()` to `expired`, clears `hold_expires_at`, and dispatches hold-expired notification emails after commit.
2. **24-Hour Reminders (`bookings:send-24h-reminders`):** Runs every 15 minutes (`everyFifteenMinutes()->withoutOverlapping(15)`). Finds `confirmed` bookings approaching the 24-hour window (`[now + 22h, now + 26h]`) with `reminder_24h_sent_at IS NULL`, atomically claims `reminder_24h_sent_at` inside a row-locked transaction with `->with('user')`, and dispatches queued `BookingLifecycleMail` reminders after commit.
3. **Orphan Private Media Cleanup (`media:prune-orphans`):** Runs daily (`daily()->withoutOverlapping(60)`). Scans `private/staging`, `private/deposits`, and `private/inspo` on `booking.private_disk` and deletes unreferenced files older than 24 hours (safely ignoring `Throwable` races if a staged object promotes concurrently).

## Flow (`bookings:expire-holds` and Lazy Expiry)

```mermaid
flowchart TD
    Cron["Scheduler / CLI or Lazy Slot Check"] --> Query["Select pending_deposit where hold_expires_at <= now()"]
    Query --> LockLoop["SELECT ... FOR UPDATE (skip already updated rows)"]
    LockLoop --> StillPending{"status === pending_deposit AND hold_expires_at <= now()?"}
    StillPending -- No --> Skip["Skip (already paid or settled)"]
    StillPending -- Yes --> Update["Set status = expired, hold_expires_at = null; release slot & email client"]
```

## Guards & Invariants

- Both `SlotAvailabilityService::expireStaleHolds()` and `SlotAvailabilityService::expireStaleHoldsForUser()` perform lazy expiration during slot queries and checkout creation so expired locks release immediately even between 1-minute scheduler ticks.
- Presign, upload attach, inspo mutation, client cancel, admin reschedule, admin travel-fee update, and admin decline all call `BookingTransactionGuard::assertNotExpiredHold()` (`409` on elapsed hold) to eliminate stale-hold races.
