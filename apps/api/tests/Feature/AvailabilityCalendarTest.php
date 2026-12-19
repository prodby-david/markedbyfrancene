<?php

namespace Tests\Feature;

use App\Enums\BookingStatus;
use App\Enums\ServiceCategory;
use App\Models\AvailabilityOverride;
use App\Models\AvailabilityRule;
use App\Models\Booking;
use App\Models\Service;
use App\Models\ServiceAddon;
use App\Models\User;
use App\Services\PricingService;
use Carbon\CarbonImmutable;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AvailabilityCalendarTest extends TestCase
{
    use RefreshDatabase;

    protected function tearDown(): void
    {
        CarbonImmutable::setTestNow();
        parent::tearDown();
    }

    public function test_returns_open_closed_override_and_booked_statuses_for_month(): void
    {
        CarbonImmutable::setTestNow(CarbonImmutable::parse('2026-12-06 08:00:00', 'Asia/Manila'));

        $client = User::factory()->create(['role' => 'client']);
        $service = $this->createActiveService(['duration_minutes' => 90]);

        AvailabilityRule::query()->create([
            'day_of_week' => 1,
            'start_time' => '09:00',
            'end_time' => '15:00',
            'is_active' => true,
        ]);

        AvailabilityRule::query()->create([
            'day_of_week' => 2,
            'start_time' => '09:00',
            'end_time' => '11:00',
            'is_active' => true,
        ]);

        AvailabilityOverride::query()->create([
            'date' => '2026-12-14',
            'is_closed' => true,
            'reason' => 'Holiday rest day',
        ]);

        AvailabilityOverride::query()->create([
            'date' => '2026-12-16',
            'is_closed' => false,
            'start_time' => '10:00',
            'end_time' => '12:00',
            'reason' => 'Special midweek opening',
        ]);

        $this->createBookingOnManilaWindow($client, $service, '2026-12-08 09:00', 90, BookingStatus::Confirmed);
        $this->createBookingOnManilaWindow($client, $service, '2026-12-15 09:00', 90, BookingStatus::CancelledByClient);

        $response = $this->getJson("/api/availability/calendar?month=2026-12&service_id={$service->id}")
            ->assertOk()
            ->assertJsonPath('data.month', '2026-12')
            ->assertJsonPath('data.timezone', 'Asia/Manila');

        $daysByDate = collect($response->json('data.days'))->keyBy('date');

        $this->assertCount(31, $daysByDate);
        $this->assertSame(['date' => '2026-12-05', 'status' => 'outside_horizon', 'open_slots_count' => 0], $daysByDate->get('2026-12-05'));
        $this->assertSame(['date' => '2026-12-06', 'status' => 'closed', 'open_slots_count' => 0], $daysByDate->get('2026-12-06'));
        $this->assertSame(['date' => '2026-12-07', 'status' => 'open', 'open_slots_count' => 10], $daysByDate->get('2026-12-07'));
        $this->assertSame(['date' => '2026-12-08', 'status' => 'booked', 'open_slots_count' => 0], $daysByDate->get('2026-12-08'));
        $this->assertSame(['date' => '2026-12-14', 'status' => 'closed', 'open_slots_count' => 0], $daysByDate->get('2026-12-14'));
        $this->assertSame(['date' => '2026-12-15', 'status' => 'open', 'open_slots_count' => 2], $daysByDate->get('2026-12-15'));
        $this->assertSame(['date' => '2026-12-16', 'status' => 'open', 'open_slots_count' => 2], $daysByDate->get('2026-12-16'));
        $this->assertSame(['date' => '2026-12-17', 'status' => 'closed', 'open_slots_count' => 0], $daysByDate->get('2026-12-17'));

        $slotsResponse = $this->getJson("/api/availability/slots?date=2026-12-16&service_id={$service->id}")
            ->assertOk();

        $this->assertCount(2, $slotsResponse->json('data'));
    }

    public function test_addon_extra_minutes_marks_short_override_day_closed(): void
    {
        CarbonImmutable::setTestNow(CarbonImmutable::parse('2026-12-06 08:00:00', 'Asia/Manila'));

        $service = $this->createActiveService(['duration_minutes' => 90]);
        $addon = ServiceAddon::query()->create([
            'service_id' => $service->id,
            'name' => 'Extra Hair Styling',
            'price_centavos' => 80000,
            'extra_minutes' => 45,
            'max_quantity' => 2,
            'is_active' => true,
        ]);

        AvailabilityOverride::query()->create([
            'date' => '2026-12-16',
            'is_closed' => false,
            'start_time' => '10:00',
            'end_time' => '12:00',
        ]);

        $withoutAddon = $this->getJson("/api/availability/calendar?month=2026-12&service_id={$service->id}")
            ->assertOk();
        $dayWithoutAddon = collect($withoutAddon->json('data.days'))->firstWhere('date', '2026-12-16');
        $this->assertSame('open', $dayWithoutAddon['status']);
        $this->assertSame(2, $dayWithoutAddon['open_slots_count']);

        $withAddon = $this->getJson("/api/availability/calendar?month=2026-12&service_id={$service->id}&addon_ids[]={$addon->id}")
            ->assertOk();
        $dayWithAddon = collect($withAddon->json('data.days'))->firstWhere('date', '2026-12-16');
        $this->assertSame('closed', $dayWithAddon['status']);
        $this->assertSame(0, $dayWithAddon['open_slots_count']);
    }

    public function test_respects_min_notice_cutoff_horizon_and_short_months_from_31st(): void
    {
        CarbonImmutable::setTestNow(CarbonImmutable::parse('2027-01-31 12:00:00', 'Asia/Manila'));

        $service = $this->createActiveService(['duration_minutes' => 60]);

        AvailabilityRule::query()->create([
            'day_of_week' => 1,
            'start_time' => '09:00',
            'end_time' => '11:30',
            'is_active' => true,
        ]);

        $febResponse = $this->getJson("/api/availability/calendar?month=2027-02&service_id={$service->id}")
            ->assertOk()
            ->assertJsonPath('data.month', '2027-02');

        $febDays = collect($febResponse->json('data.days'))->keyBy('date');
        $this->assertCount(28, $febDays);
        $this->assertSame('closed', $febDays->get('2027-02-01')['status']);
        $this->assertSame('open', $febDays->get('2027-02-08')['status']);

        $farFuture = $this->getJson("/api/availability/calendar?month=2027-09&service_id={$service->id}")
            ->assertOk();

        $statuses = collect($farFuture->json('data.days'))->pluck('status')->unique()->all();
        $this->assertSame(['outside_horizon'], $statuses);
    }

    public function test_validates_month_format_and_rejects_inactive_service(): void
    {
        $inactiveService = Service::query()->create([
            'name' => 'Archived Look',
            'slug' => 'archived-look',
            'category' => ServiceCategory::SoftGlam,
            'description' => 'Archived service.',
            'duration_minutes' => 60,
            'base_price_centavos' => 150000,
            'is_active' => false,
            'sort_order' => 0,
        ]);

        $this->getJson("/api/availability/calendar?month=2026-13&service_id={$inactiveService->id}")
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['month']);

        $this->getJson("/api/availability/calendar?month=2026-12&service_id={$inactiveService->id}")
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['service_id']);
    }

    /**
     * @param  array<string, mixed>  $overrides
     */
    private function createActiveService(array $overrides = []): Service
    {
        return Service::query()->create(array_merge([
            'name' => 'Soft Glam Package',
            'slug' => 'soft-glam-package',
            'category' => ServiceCategory::SoftGlam,
            'description' => 'Home service soft glam makeup.',
            'duration_minutes' => 90,
            'base_price_centavos' => 250000,
            'is_active' => true,
            'sort_order' => 0,
        ], $overrides));
    }

    private function createBookingOnManilaWindow(
        User $client,
        Service $service,
        string $manilaStart,
        int $durationMinutes,
        BookingStatus $status
    ): Booking {
        $startUtc = CarbonImmutable::createFromFormat('Y-m-d H:i', $manilaStart, 'Asia/Manila')->utc();
        $endUtc = $startUtc->addMinutes($durationMinutes);
        $bufferBefore = (int) config('booking.travel_buffer_before_minutes', 0);
        $bufferAfter = (int) config('booking.travel_buffer_after_minutes', 60);

        return Booking::query()->create([
            'reference_code' => 'MBF-'.strtoupper(substr(md5($manilaStart.$status->value), 0, 6)),
            'user_id' => $client->id,
            'service_id' => $service->id,
            'service_name_snapshot' => $service->name,
            'service_address' => '123 Makati Ave, Makati City',
            'start_at' => $startUtc,
            'end_at' => $endUtc,
            'occupied_start_at' => $startUtc->subMinutes($bufferBefore),
            'occupied_end_at' => $endUtc->addMinutes($bufferAfter),
            'total_duration_minutes' => $durationMinutes,
            'base_price_centavos' => $service->base_price_centavos,
            'addons_total_centavos' => 0,
            'travel_fee_centavos' => 0,
            'total_centavos' => $service->base_price_centavos,
            'deposit_required_centavos' => PricingService::calculateDepositCentavos($service->base_price_centavos),
            'status' => $status,
        ]);
    }
}
