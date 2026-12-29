<?php

namespace App\Console\Commands;

use App\Enums\BookingStatus;
use App\Models\Booking;
use App\Services\Booking\BookingNotificationService;
use Carbon\CarbonImmutable;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;

class SendBookingRemindersCommand extends Command
{
    protected $signature = 'bookings:send-24h-reminders';

    protected $description = 'Queue idempotent 24-hour pre-appointment reminder emails for confirmed bookings.';

    public function handle(BookingNotificationService $notifications): int
    {
        $nowUtc = CarbonImmutable::now('UTC');
        $windowEndUtc = $nowUtc->addHours(24);
        $dispatched = 0;

        while (true) {
            $batchCount = DB::transaction(function () use ($nowUtc, $windowEndUtc, $notifications): int {
                $query = Booking::query()
                    ->with('user')
                    ->where('status', BookingStatus::Confirmed->value)
                    ->whereNull('reminder_24h_sent_at')
                    ->where('start_at', '>', $nowUtc)
                    ->where('start_at', '<=', $windowEndUtc)
                    ->orderBy('id')
                    ->limit(100);

                if (DB::getDriverName() === 'pgsql') {
                    $query->lock('for update skip locked');
                } else {
                    $query->lockForUpdate();
                }

                $bookings = $query->get();

                if ($bookings->isEmpty()) {
                    return 0;
                }

                Booking::query()
                    ->whereIn('id', $bookings->pluck('id')->all())
                    ->update([
                        'reminder_24h_sent_at' => $nowUtc,
                        'updated_at' => $nowUtc,
                    ]);

                foreach ($bookings as $booking) {
                    $notifications->sendReminder24h($booking);
                }

                return $bookings->count();
            });

            $dispatched += $batchCount;

            if ($batchCount < 100) {
                break;
            }
        }

        $this->info("Queued {$dispatched} 24-hour booking reminder(s).");

        return self::SUCCESS;
    }
}
