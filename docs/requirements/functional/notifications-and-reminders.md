# Functional Requirements: Notifications and Reminders

## Scope

Covers asynchronous email notifications for account verification, password recovery, booking lifecycle transitions, stale-hold expiry notices, and scheduled 24-hour pre-appointment reminders.

## Requirements

- **FR-NOT-01 - Auth Verification & Recovery Emails:** `SignUpController` dispatches email verification after DB commit linking to frontend `/verify-email` (`VerifyEmail::createUrlUsing`). `PasswordResetController` dispatches password reset mail linking to `/reset-password`.
- **FR-NOT-02 - Booking Lifecycle Emails (`BookingLifecycleMail`):** After DB commit (`DB::afterCommit`), `BookingNotificationService` queues `BookingLifecycleMail` (parameterized with primitive `recipientName`, copy fields, details, and action URL pointing `?inspect=` for admin receipt alerts) on: booking hold created, deposit uploaded (admin notice), deposit approved (confirmed), deposit re-upload requested, travel fee updated (showing updated 50% deposit due while `pending_deposit`, or updated total and remaining balance otherwise), booking declined, admin reschedule, booking cancelled, and hold expired.
- **FR-NOT-03 - 24-Hour Reminder Command (`bookings:send-24h-reminders`):** Runs every 15 minutes (`everyFifteenMinutes()->withoutOverlapping(15)`), scanning `confirmed` bookings starting within `(now, now + 24h]` where `reminder_24h_sent_at IS NULL`, atomically claiming `reminder_24h_sent_at` inside a row-locked transaction with `->with('user')` before queuing reminders showing total amount, 50% deposit required, and remaining balance due after commit.
- **FR-NOT-04 - Non-Blocking Execution:** Lifecycle emails implement `ShouldQueue` so SMTP/provider latency never blocks HTTP responses.
