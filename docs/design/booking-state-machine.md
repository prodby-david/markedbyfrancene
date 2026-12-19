# Booking State Machine

## Status Definitions

| Status | Holds Slot? | Terminal? | Description |
| :--- | :--- | :--- | :--- |
| `pending_deposit` | Yes | No | Created at checkout with a **15-minute** lock (or returned from verification with a **24-hour** re-upload hold); awaits deposit receipt upload until `hold_expires_at`. |
| `pending_verification` | Yes | No | Client uploaded verified deposit proof (`hold_expires_at` cleared); awaits Artist verification. |
| `confirmed` | Yes | No | Deposit approved by Admin (`hold_expires_at` cleared); appointment scheduled and eligible for 24-hour reminder. |
| `completed` | No (past) | Yes | Service fulfilled; archived record. |
| `cancelled_by_client` | No | Yes | Cancelled by client within allowed cutoff rules; occupied slot released immediately. |
| `declined_by_admin` | No | Yes | Rejected or cancelled by Admin; occupied slot released immediately. |
| `expired` | No | Yes | `hold_expires_at` elapsed before deposit proof upload; occupied slot released automatically. |
| `no_show` | No (past) | Yes | Client did not attend the confirmed appointment; terminal record. |

## State Transitions

```mermaid
stateDiagram-v2
    [*] --> pending_deposit: "Client locks slot (15-min checkout hold)"

    pending_deposit --> pending_verification: "Client submits deposit proof (hold cleared)"
    pending_deposit --> cancelled_by_client: "Client cancels"
    pending_deposit --> declined_by_admin: "Admin declines"
    pending_deposit --> expired: "Hold timer elapses"

    pending_verification --> confirmed: "Admin approves deposit"
    pending_verification --> pending_deposit: "Admin requests re-upload (24h hold)"
    pending_verification --> declined_by_admin: "Admin declines booking"
    pending_verification --> cancelled_by_client: "Client cancels"

    confirmed --> completed: "Admin marks completed"
    confirmed --> no_show: "Admin marks no-show"
    confirmed --> cancelled_by_client: "Client cancels (> 48h prior)"
    confirmed --> declined_by_admin: "Admin cancels with reason"

    completed --> [*]
    no_show --> [*]
    cancelled_by_client --> [*]
    declined_by_admin --> [*]
    expired --> [*]
```

## Transition Guards

- **Anti-Hoarding Checkout Limit:** A client may maintain at most one active `pending_deposit` booking that has zero uploaded `deposit_proofs` (`409 Conflict` with `errors.active_hold` otherwise). Bookings in a 24-hour admin-requested re-upload state (`deposit_proofs` count > 0) do not trigger this checkout block.
- **Expired-Hold Guard (`assertNotExpiredHold`):** Once `hold_expires_at <= now()` while status is `pending_deposit`, deposit presign/submit, inspo upload/delete, client cancel, admin decline, admin reschedule, and travel-fee updates all reject the stale row with HTTP `409` rather than acting on an expired hold.
- **Admin Rescheduling (`pending_deposit`, `pending_verification`, `confirmed`):** Preserves status, acquires `SELECT ... FOR UPDATE` on the booking row plus slot lock checks against overlapping active bookings, and resets `reminder_24h_sent_at` when moved beyond 24 hours out.
- **Re-upload Loop (`pending_verification` -> `pending_deposit`):** Requires `rejection_reason`, marks the pending `deposit_proofs` row as `rejected`, and assigns a fresh `hold_expires_at = now() + 24 hours`.
- **No Backward Resurrection:** Terminal statuses (`completed`, `cancelled_by_client`, `declined_by_admin`, `expired`, `no_show`) reject all mutating transitions.
