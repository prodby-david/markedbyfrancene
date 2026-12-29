<?php

namespace Tests\Feature;

use App\Enums\BookingStatus;
use App\Enums\ServiceCategory;
use App\Models\AvailabilityOverride;
use App\Models\Booking;
use App\Models\Service;
use App\Models\ServiceAddon;
use App\Models\User;
use App\Services\PricingService;
use App\Support\DatabaseErrorClassifier;
use Carbon\CarbonImmutable;
use Illuminate\Database\QueryException;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Mail;
use Tests\TestCase;

class TravelAllowanceAndSlotRulesTest extends TestCase
{
    use RefreshDatabase;

    protected function tearDown(): void
    {
        CarbonImmutable::setTestNow();
        parent::tearDown();
    }

    public function test_enforces_exact_one_hour_post_session_travel_allowance_on_dec_1_scenario(): void
    {
        CarbonImmutable::setTestNow(CarbonImmutable::parse('2026-11-29 08:00:00', 'Asia/Manila'));

        $client1 = User::factory()->create(['role' => 'client', 'email_verified_at' => now()]);
        $client2 = User::factory()->create(['role' => 'client', 'email_verified_at' => now()]);
        $client3 = User::factory()->create(['role' => 'client', 'email_verified_at' => now()]);
        $client4 = User::factory()->create(['role' => 'client', 'email_verified_at' => now()]);

        $service = $this->createActiveService([
            'name' => 'Bridal Couture',
            'slug' => 'bridal-couture',
            'duration_minutes' => 120,
        ]);

        AvailabilityOverride::query()->create([
            'date' => '2026-12-01',
            'is_closed' => false,
            'start_time' => '09:00',
            'end_time' => '19:00',
            'reason' => 'Open December 1',
        ]);

        $this->actingAs($client1);
        $first = $this->postJson('/api/bookings', [
            'service_id' => $service->id,
            'service_address' => '123 Bonifacio High Street, Taguig City',
            'start_at' => '2026-12-01T01:00:00Z',
        ])->assertCreated();

        $booking1 = Booking::query()->findOrFail($first->json('data.id'));
        $this->assertSame('2026-12-01T01:00:00+00:00', $booking1->occupied_start_at->utc()->toIso8601String());
        $this->assertSame('2026-12-01T04:00:00+00:00', $booking1->occupied_end_at->utc()->toIso8601String());

        $slots = $this->getJson("/api/availability/slots?date=2026-12-01&service_id={$service->id}")
            ->assertOk()
            ->json('data');
        $startTimes = array_column($slots, 'start_time');

        $this->assertNotContains('09:00', $startTimes);
        $this->assertNotContains('11:00', $startTimes);
        $this->assertNotContains('11:30', $startTimes);
        $this->assertContains('12:00', $startTimes);
        $this->assertContains('17:00', $startTimes);
        $this->assertNotContains('17:30', $startTimes);

        $this->actingAs($client2);
        $this->postJson('/api/bookings', [
            'service_id' => $service->id,
            'service_address' => '456 Rockwell Center, Makati City',
            'start_at' => '2026-12-01T03:00:00Z',
        ])->assertStatus(409);

        $this->postJson('/api/bookings', [
            'service_id' => $service->id,
            'service_address' => '456 Rockwell Center, Makati City',
            'start_at' => '2026-12-01T03:30:00Z',
        ])->assertStatus(409);

        $this->postJson('/api/bookings', [
            'service_id' => $service->id,
            'service_address' => '456 Rockwell Center, Makati City',
            'start_at' => '2026-12-01T04:00:00Z',
        ])->assertCreated();

        $this->actingAs($client3);
        $last = $this->postJson('/api/bookings', [
            'service_id' => $service->id,
            'service_address' => '789 Ortigas Center, Pasig City',
            'start_at' => '2026-12-01T09:00:00Z',
        ])->assertCreated();

        $booking3 = Booking::query()->findOrFail($last->json('data.id'));
        $this->assertSame('2026-12-01T11:00:00+00:00', $booking3->end_at->utc()->toIso8601String());
        $this->assertSame('2026-12-01T12:00:00+00:00', $booking3->occupied_end_at->utc()->toIso8601String());

        $this->actingAs($client4);
        $this->postJson('/api/bookings', [
            'service_id' => $service->id,
            'service_address' => '789 Ortigas Center, Pasig City',
            'start_at' => '2026-12-01T09:30:00Z',
        ])->assertUnprocessable()
            ->assertJsonValidationErrors(['start_at']);
    }

    public function test_enforces_exact_one_hour_travel_gap_symmetrically_in_reverse_booking_order(): void
    {
        CarbonImmutable::setTestNow(CarbonImmutable::parse('2026-11-29 08:00:00', 'Asia/Manila'));

        $clientA = User::factory()->create(['role' => 'client', 'email_verified_at' => now()]);
        $clientB = User::factory()->create(['role' => 'client', 'email_verified_at' => now()]);
        $service = $this->createActiveService(['duration_minutes' => 120]);

        AvailabilityOverride::query()->create([
            'date' => '2026-12-01',
            'is_closed' => false,
            'start_time' => '09:00',
            'end_time' => '19:00',
        ]);

        $this->actingAs($clientA);
        $this->postJson('/api/bookings', [
            'service_id' => $service->id,
            'service_address' => 'Unit 10A Serendra, Taguig City',
            'start_at' => '2026-12-01T04:00:00Z',
        ])->assertCreated();

        $this->actingAs($clientB);
        $this->postJson('/api/bookings', [
            'service_id' => $service->id,
            'service_address' => 'Unit 22B Salcedo Village, Makati City',
            'start_at' => '2026-12-01T02:00:00Z',
        ])->assertStatus(409);

        $this->postJson('/api/bookings', [
            'service_id' => $service->id,
            'service_address' => 'Unit 22B Salcedo Village, Makati City',
            'start_at' => '2026-12-01T01:30:00Z',
        ])->assertStatus(409);

        $this->postJson('/api/bookings', [
            'service_id' => $service->id,
            'service_address' => 'Unit 22B Salcedo Village, Makati City',
            'start_at' => '2026-12-01T01:00:00Z',
        ])->assertCreated();
    }

    public function test_requires_home_service_address_and_rejects_removed_monthly_schedule_route(): void
    {
        CarbonImmutable::setTestNow(CarbonImmutable::parse('2026-11-29 08:00:00', 'Asia/Manila'));

        $client = User::factory()->create(['role' => 'client', 'email_verified_at' => now()]);
        $service = $this->createActiveService(['duration_minutes' => 120]);

        AvailabilityOverride::query()->create([
            'date' => '2026-12-01',
            'is_closed' => false,
            'start_time' => '09:00',
            'end_time' => '19:00',
        ]);

        $this->getJson('/api/availability/month?month=2026-12')->assertNotFound();

        $this->actingAs($client);
        $this->postJson('/api/bookings', [
            'service_id' => $service->id,
            'start_at' => '2026-12-01T01:00:00Z',
        ])->assertUnprocessable()
            ->assertJsonValidationErrors(['service_address']);
    }

    public function test_expire_holds_command_releases_stale_pending_deposit_slots(): void
    {
        Mail::fake();
        CarbonImmutable::setTestNow(CarbonImmutable::parse('2026-11-29 08:00:00', 'Asia/Manila'));

        $client = User::factory()->create(['role' => 'client', 'email_verified_at' => now()]);
        $service = $this->createActiveService(['duration_minutes' => 120]);

        AvailabilityOverride::query()->create([
            'date' => '2026-12-01',
            'is_closed' => false,
            'start_time' => '09:00',
            'end_time' => '12:00',
        ]);

        $staleBooking = Booking::query()->create([
            'reference_code' => 'MBF-STALE1',
            'user_id' => $client->id,
            'service_id' => $service->id,
            'service_name_snapshot' => $service->name,
            'service_address' => '123 Ayala Ave, Makati City',
            'start_at' => CarbonImmutable::parse('2026-12-01 09:00:00', 'Asia/Manila')->utc(),
            'end_at' => CarbonImmutable::parse('2026-12-01 11:00:00', 'Asia/Manila')->utc(),
            'occupied_start_at' => CarbonImmutable::parse('2026-12-01 09:00:00', 'Asia/Manila')->utc(),
            'occupied_end_at' => CarbonImmutable::parse('2026-12-01 12:00:00', 'Asia/Manila')->utc(),
            'total_duration_minutes' => 120,
            'base_price_centavos' => $service->base_price_centavos,
            'addons_total_centavos' => 0,
            'travel_fee_centavos' => 0,
            'total_centavos' => $service->base_price_centavos,
            'deposit_required_centavos' => PricingService::calculateDepositCentavos($service->base_price_centavos),
            'status' => BookingStatus::PendingDeposit,
            'hold_expires_at' => CarbonImmutable::now('UTC')->addMinutes(10),
        ]);

        $beforeSlots = $this->getJson("/api/availability/slots?date=2026-12-01&service_id={$service->id}")
            ->assertOk()
            ->json('data');
        $this->assertSame([], $beforeSlots);

        CarbonImmutable::setTestNow(CarbonImmutable::now('Asia/Manila')->addMinutes(11));

        $this->artisan('bookings:expire-holds')->assertSuccessful();

        $this->assertSame(BookingStatus::Expired, $staleBooking->refresh()->status);

        $afterSlots = $this->getJson("/api/availability/slots?date=2026-12-01&service_id={$service->id}")
            ->assertOk()
            ->json('data');
        $this->assertNotEmpty($afterSlots);
    }

    public function test_repeated_addon_ids_accumulate_extra_minutes_for_multi_quantity_addons(): void
    {
        CarbonImmutable::setTestNow(CarbonImmutable::parse('2026-11-29 08:00:00', 'Asia/Manila'));

        $service = $this->createActiveService(['duration_minutes' => 60]);
        $addon = ServiceAddon::query()->create([
            'service_id' => $service->id,
            'name' => 'Extra Entourage Head',
            'price_centavos' => 100000,
            'extra_minutes' => 45,
            'max_quantity' => 3,
            'is_active' => true,
        ]);

        AvailabilityOverride::query()->create([
            'date' => '2026-12-01',
            'is_closed' => false,
            'start_time' => '09:00',
            'end_time' => '11:00',
        ]);

        $oneQty = $this->getJson("/api/availability/slots?date=2026-12-01&service_id={$service->id}&addon_ids[]={$addon->id}")
            ->assertOk()
            ->json('data');
        $this->assertCount(1, $oneQty);

        $twoQty = $this->getJson("/api/availability/slots?date=2026-12-01&service_id={$service->id}&addon_ids[]={$addon->id}&addon_ids[]={$addon->id}")
            ->assertOk()
            ->json('data');
        $this->assertCount(0, $twoQty);
    }

    public function test_postgresql_session_timezone_is_utc_and_gist_constraint_rejects_direct_overlap(): void
    {
        $this->assertSame('pgsql', DB::connection()->getDriverName());
        $this->assertSame('marked_byfrancene_test', DB::connection()->getDatabaseName());
        $this->assertSame('UTC', DB::selectOne('SHOW TimeZone')->TimeZone);

        $client = User::factory()->create(['role' => 'client', 'email_verified_at' => now()]);
        $service = $this->createActiveService(['duration_minutes' => 120]);
        $firstStart = CarbonImmutable::parse('2026-12-01 09:00:00', 'Asia/Manila')->utc();

        Booking::query()->create([
            'reference_code' => 'MBF-GIST01',
            'user_id' => $client->id,
            'service_id' => $service->id,
            'service_name_snapshot' => $service->name,
            'service_address' => '123 Ayala Ave, Makati City',
            'start_at' => $firstStart,
            'end_at' => $firstStart->addMinutes(120),
            'occupied_start_at' => $firstStart,
            'occupied_end_at' => $firstStart->addMinutes(180),
            'total_duration_minutes' => 120,
            'base_price_centavos' => $service->base_price_centavos,
            'addons_total_centavos' => 0,
            'travel_fee_centavos' => 0,
            'total_centavos' => $service->base_price_centavos,
            'deposit_required_centavos' => PricingService::calculateDepositCentavos($service->base_price_centavos),
            'status' => BookingStatus::Confirmed,
        ]);

        $overlappingStart = CarbonImmutable::parse('2026-12-01 11:30:00', 'Asia/Manila')->utc();
        $caughtExclusionConflict = false;

        try {
            DB::transaction(function () use ($client, $service, $overlappingStart): void {
                Booking::query()->create([
                    'reference_code' => 'MBF-GIST02',
                    'user_id' => $client->id,
                    'service_id' => $service->id,
                    'service_name_snapshot' => $service->name,
                    'service_address' => '456 Ayala Ave, Makati City',
                    'start_at' => $overlappingStart,
                    'end_at' => $overlappingStart->addMinutes(120),
                    'occupied_start_at' => $overlappingStart,
                    'occupied_end_at' => $overlappingStart->addMinutes(180),
                    'total_duration_minutes' => 120,
                    'base_price_centavos' => $service->base_price_centavos,
                    'addons_total_centavos' => 0,
                    'travel_fee_centavos' => 0,
                    'total_centavos' => $service->base_price_centavos,
                    'deposit_required_centavos' => PricingService::calculateDepositCentavos($service->base_price_centavos),
                    'status' => BookingStatus::Confirmed,
                ]);
            });
        } catch (QueryException $exception) {
            $caughtExclusionConflict = DatabaseErrorClassifier::isExclusionConflict($exception);
        }

        $this->assertTrue($caughtExclusionConflict, 'Expected PostgreSQL GiST exclusion constraint to reject overlapping active booking with SQLSTATE 23P01.');

        $adjacentStart = CarbonImmutable::parse('2026-12-01 12:00:00', 'Asia/Manila')->utc();
        $adjacent = Booking::query()->create([
            'reference_code' => 'MBF-GIST03',
            'user_id' => $client->id,
            'service_id' => $service->id,
            'service_name_snapshot' => $service->name,
            'service_address' => '789 Ayala Ave, Makati City',
            'start_at' => $adjacentStart,
            'end_at' => $adjacentStart->addMinutes(120),
            'occupied_start_at' => $adjacentStart,
            'occupied_end_at' => $adjacentStart->addMinutes(180),
            'total_duration_minutes' => 120,
            'base_price_centavos' => $service->base_price_centavos,
            'addons_total_centavos' => 0,
            'travel_fee_centavos' => 0,
            'total_centavos' => $service->base_price_centavos,
            'deposit_required_centavos' => PricingService::calculateDepositCentavos($service->base_price_centavos),
            'status' => BookingStatus::Confirmed,
        ]);

        $this->assertSame('MBF-GIST03', $adjacent->reference_code);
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
            'description' => 'Home-service makeup session.',
            'duration_minutes' => 120,
            'base_price_centavos' => 250000,
            'is_active' => true,
            'sort_order' => 0,
        ], $overrides));
    }
}
