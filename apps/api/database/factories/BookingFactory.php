<?php

namespace Database\Factories;

use App\Enums\BookingStatus;
use App\Models\Booking;
use App\Models\Service;
use App\Models\User;
use App\Services\PricingService;
use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends Factory<Booking>
 */
class BookingFactory extends Factory
{
    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $startUtc = CarbonImmutable::now('UTC')->addDays(4)->setTime(2, 0);
        $endUtc = $startUtc->addMinutes(90);
        $basePriceCentavos = 250000;

        return [
            'reference_code' => 'MBF-'.Str::upper(Str::random(6)),
            'user_id' => User::factory(),
            'service_id' => Service::factory(),
            'service_name_snapshot' => 'Soft Glam Home Session',
            'service_address' => '123 Ayala Avenue, Makati City',
            'start_at' => $startUtc,
            'end_at' => $endUtc,
            'occupied_start_at' => $startUtc,
            'occupied_end_at' => $endUtc->addMinutes(60),
            'total_duration_minutes' => 90,
            'base_price_centavos' => $basePriceCentavos,
            'addons_total_centavos' => 0,
            'travel_fee_centavos' => 0,
            'total_centavos' => $basePriceCentavos,
            'deposit_required_centavos' => PricingService::calculateDepositCentavos($basePriceCentavos),
            'status' => BookingStatus::PendingDeposit,
            'hold_expires_at' => CarbonImmutable::now('UTC')->addMinutes(15),
        ];
    }
}
