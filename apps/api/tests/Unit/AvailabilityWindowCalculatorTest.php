<?php

namespace Tests\Unit;

use App\Enums\BookingStatus;
use App\Http\Resources\AvailabilityCalendarResource;
use App\Http\Resources\AvailabilitySlotResource;
use App\Http\Resources\BookingConflictResource;
use App\Models\AvailabilityOverride;
use App\Models\AvailabilityRule;
use App\Models\Booking;
use App\Models\Service;
use App\Models\User;
use App\Services\Availability\AvailabilityWindowCalculator;
use Carbon\CarbonImmutable;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;
use Tests\TestCase;

class AvailabilityWindowCalculatorTest extends TestCase
{
    public function test_windows_for_day_prefers_override_and_handles_closed_dates(): void
    {
        $calculator = new AvailabilityWindowCalculator;
        $day = CarbonImmutable::createFromFormat('!Y-m-d', '2026-12-15', 'Asia/Manila');

        $rules = collect([
            2 => new AvailabilityRule([
                'day_of_week' => 2,
                'start_time' => '09:00:00',
                'end_time' => '17:00:00',
                'is_active' => true,
            ]),
        ]);

        $ruleWindows = $calculator->windowsForDay($day, null, $rules);
        $this->assertCount(1, $ruleWindows);
        $this->assertSame('09:00', $ruleWindows[0][0]->format('H:i'));
        $this->assertSame('17:00', $ruleWindows[0][1]->format('H:i'));

        $closedOverride = new AvailabilityOverride([
            'date' => '2026-12-15',
            'is_closed' => true,
            'start_time' => null,
            'end_time' => null,
        ]);
        $this->assertSame([], $calculator->windowsForDay($day, $closedOverride, $rules));

        $openOverride = new AvailabilityOverride([
            'date' => '2026-12-15',
            'is_closed' => false,
            'start_time' => '10:00:00',
            'end_time' => '14:00:00',
        ]);
        $overrideWindows = $calculator->windowsForDay($day, $openOverride, $rules);
        $this->assertCount(1, $overrideWindows);
        $this->assertSame('10:00', $overrideWindows[0][0]->format('H:i'));
        $this->assertSame('14:00', $overrideWindows[0][1]->format('H:i'));
    }

    public function test_evaluate_day_slots_returns_carbon_domain_slots_and_respects_travel_buffer(): void
    {
        $calculator = new AvailabilityWindowCalculator;
        $day = CarbonImmutable::createFromFormat('!Y-m-d', '2026-12-01', 'Asia/Manila');
        $windows = [[
            $day->setTime(9, 0),
            $day->setTime(15, 0),
        ]];
        $config = [
            'timezone' => 'Asia/Manila',
            'buffer_before' => 0,
            'buffer_after' => 60,
            'step_minutes' => 30,
            'min_notice_hours' => 24,
            'max_horizon_days' => 180,
        ];

        $existingBooking = new Booking;
        $existingBooking->occupied_start_at = CarbonImmutable::parse('2026-12-01 09:00:00', 'Asia/Manila')->utc();
        $existingBooking->occupied_end_at = CarbonImmutable::parse('2026-12-01 12:00:00', 'Asia/Manila')->utc();

        $result = $calculator->evaluateDaySlots(
            $windows,
            120,
            $day->setTime(9, 0),
            collect([$existingBooking]),
            $config,
        );

        // Eligible start times for 120m in [09:00, 15:00] with 30m step:
        // 09:00, 09:30, 10:00, 10:30, 11:00, 11:30, 12:00, 12:30, 13:00 (9 total)
        $this->assertSame(9, $result['eligible_count']);

        // Only 12:00, 12:30, 13:00 avoid [09:00, 12:00)
        $this->assertCount(3, $result['slots']);
        $firstSlot = $result['slots'][0];
        $this->assertInstanceOf(CarbonImmutable::class, $firstSlot['start_at_manila']);
        $this->assertInstanceOf(CarbonImmutable::class, $firstSlot['start_at_utc']);
        $this->assertInstanceOf(CarbonImmutable::class, $firstSlot['end_at_manila']);
        $this->assertInstanceOf(CarbonImmutable::class, $firstSlot['end_at_utc']);

        $formatted = AvailabilitySlotResource::collection($result['slots'])->resolve(Request::create('/'));
        $this->assertSame(['12:00', '12:30', '13:00'], array_column($formatted, 'start_time'));
        $this->assertSame('2026-12-01T12:00:00+08:00', $formatted[0]['start_at_manila']);
        $this->assertSame('2026-12-01T04:00:00+00:00', $formatted[0]['start_at_utc']);
        $this->assertSame('2026-12-01T14:00:00+08:00', $formatted[0]['end_at_manila']);
        $this->assertSame('2026-12-01T06:00:00+00:00', $formatted[0]['end_at_utc']);
    }

    public function test_ensure_service_is_active_rejects_inactive_service(): void
    {
        $calculator = new AvailabilityWindowCalculator;
        $inactive = new Service(['is_active' => false]);

        $this->expectException(ValidationException::class);
        $calculator->ensureServiceIsActive($inactive);
    }

    public function test_availability_and_conflict_resources_format_expected_contract_keys(): void
    {
        $request = Request::create('/');

        $user = new User(['name' => 'Maria Clara']);
        $booking = new Booking([
            'reference_code' => 'MBF-123456',
            'service_name_snapshot' => 'Bridal Couture',
            'start_at' => CarbonImmutable::parse('2026-12-15T01:00:00Z'),
            'status' => BookingStatus::Confirmed,
        ]);
        $booking->id = '0194f020-0000-7000-8000-000000000001';
        $booking->setRelation('user', $user);

        $conflictData = (new BookingConflictResource($booking))->resolve($request);
        $this->assertSame([
            'id' => '0194f020-0000-7000-8000-000000000001',
            'reference_code' => 'MBF-123456',
            'client_name' => 'Maria Clara',
            'service_name_snapshot' => 'Bridal Couture',
            'start_at' => '2026-12-15T01:00:00.000000Z',
            'status' => 'confirmed',
        ], $conflictData);

        $calendarData = (new AvailabilityCalendarResource([
            'month' => '2026-12',
            'timezone' => 'Asia/Manila',
            'days' => [
                ['date' => '2026-12-01', 'status' => 'open', 'open_slots_count' => 4],
            ],
        ]))->resolve($request);
        $this->assertSame('2026-12', $calendarData['month']);
        $this->assertSame('open', $calendarData['days'][0]['status']);
    }
}
