<?php

use App\Services\Booking\BookingLifecycleService;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Schedule;

Artisan::command('bookings:expire-holds', function (BookingLifecycleService $bookingLifecycleService) {
    $expired = $bookingLifecycleService->expireStaleHolds();
    $this->info("Expired {$expired} stale booking hold(s).");
})->purpose('Expire pending_deposit booking holds whose hold_expires_at has elapsed');

Schedule::command('bookings:expire-holds')->everyMinute()->withoutOverlapping(5);
Schedule::command('bookings:send-24h-reminders')->everyFifteenMinutes()->withoutOverlapping(15);
Schedule::command('media:prune-orphans')->daily()->withoutOverlapping(60);
