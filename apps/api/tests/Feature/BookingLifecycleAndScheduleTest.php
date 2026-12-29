<?php

namespace Tests\Feature;

use App\Enums\BookingStatus;
use App\Enums\UserRole;
use App\Mail\BookingLifecycleMail;
use App\Models\AvailabilityOverride;
use App\Models\AvailabilityRule;
use App\Models\Booking;
use App\Models\DepositProof;
use App\Models\Service;
use App\Models\ServiceAddon;
use App\Models\User;
use Carbon\CarbonImmutable;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Tests\TestCase;

class BookingLifecycleAndScheduleTest extends TestCase
{
    use RefreshDatabase;

    protected function tearDown(): void
    {
        CarbonImmutable::setTestNow();
        parent::tearDown();
    }

    public function test_booking_computes_deposit_applies_15m_lock_and_blocks_multiple_unpaid_checkout_holds(): void
    {
        Mail::fake();
        CarbonImmutable::setTestNow(CarbonImmutable::parse('2026-12-01 08:00:00', 'Asia/Manila'));

        $unverified = User::factory()->unverified()->create(['role' => UserRole::Client]);
        $client = User::factory()->create(['role' => UserRole::Client]);

        $service = Service::factory()->create([
            'duration_minutes' => 90,
            'base_price_centavos' => 350001,
        ]);
        $addon = ServiceAddon::factory()->create([
            'service_id' => $service->id,
            'price_centavos' => 100000,
            'extra_minutes' => 30,
        ]);

        $targetStart = CarbonImmutable::parse('2026-12-05 09:00:00', 'Asia/Manila');
        $nextDayStart = CarbonImmutable::parse('2026-12-06 10:00:00', 'Asia/Manila');
        foreach ([$targetStart->dayOfWeek, $nextDayStart->dayOfWeek] as $dayOfWeek) {
            AvailabilityRule::factory()->create([
                'day_of_week' => $dayOfWeek,
                'start_time' => '08:00:00',
                'end_time' => '18:00:00',
                'is_active' => true,
            ]);
        }

        $this->actingAs($unverified);
        $this->postJson('/api/bookings', [
            'service_id' => $service->id,
            'service_address' => '123 Rockwell Center, Makati City',
            'start_at' => $targetStart->utc()->toISOString(),
        ])->assertForbidden();

        $this->actingAs($client);

        foreach ([
            '2026-12-05T09:00:00',
            '2026-12-05T01:15:00Z',
            '2026-12-05T01:00:00.123456Z',
        ] as $invalidStart) {
            $this->postJson('/api/bookings', [
                'service_id' => $service->id,
                'service_address' => '123 Rockwell Center, Makati City',
                'start_at' => $invalidStart,
            ])
                ->assertUnprocessable()
                ->assertJsonValidationErrors(['start_at']);
        }

        $created = $this->postJson('/api/bookings', [
            'service_id' => $service->id,
            'service_address' => '123 Rockwell Center, Makati City',
            'start_at' => $targetStart->utc()->toISOString(),
            'estimated_one_way_fare_centavos' => 25000,
            'addons' => [['service_addon_id' => $addon->id, 'quantity' => 1]],
            'total_centavos' => 100,
            'deposit_required_centavos' => 1,
        ]);

        $created
            ->assertCreated()
            ->assertJsonPath('data.total_centavos', 500001)
            ->assertJsonPath('data.deposit_required_centavos', 250001)
            ->assertJsonPath('data.status', 'pending_deposit');

        $booking = Booking::query()->findOrFail($created->json('data.id'));
        $this->assertEqualsWithDelta(
            15,
            CarbonImmutable::now('UTC')->diffInMinutes($booking->hold_expires_at, false),
            1,
        );

        $this->postJson('/api/bookings', [
            'service_id' => $service->id,
            'service_address' => '456 Rockwell Center, Makati City',
            'start_at' => $nextDayStart->utc()->toISOString(),
        ])
            ->assertStatus(409)
            ->assertJsonPath('errors.active_hold.0', 'Client already holds an active unpaid checkout slot.');

        CarbonImmutable::setTestNow(CarbonImmutable::now('Asia/Manila')->addMinutes(16));

        $secondCreated = $this->postJson('/api/bookings', [
            'service_id' => $service->id,
            'service_address' => '456 Rockwell Center, Makati City',
            'start_at' => $nextDayStart->utc()->toISOString(),
        ]);
        $secondCreated->assertCreated();
        $this->assertSame(BookingStatus::Expired, $booking->refresh()->status);

        DepositProof::query()->create([
            'booking_id' => $secondCreated->json('data.id'),
            'object_key' => 'private/deposits/'.$secondCreated->json('data.id').'/'.Str::uuid7().'.png',
            'mime_type' => 'image/png',
            'file_size_bytes' => 512,
            'status' => 'rejected',
            'rejection_reason' => 'Reference cut off',
        ]);
        $reuploadDay = CarbonImmutable::parse('2026-12-07 10:00:00', 'Asia/Manila');
        AvailabilityRule::factory()->create([
            'day_of_week' => $reuploadDay->dayOfWeek,
            'start_time' => '08:00:00',
            'end_time' => '18:00:00',
            'is_active' => true,
        ]);
        $this->postJson('/api/bookings', [
            'service_id' => $service->id,
            'service_address' => '789 Makati Ave, Makati City',
            'start_at' => $reuploadDay->utc()->toISOString(),
        ])->assertCreated();

        Mail::assertQueued(BookingLifecycleMail::class);
    }

    public function test_admin_reschedule_reupload_24h_hold_expired_guards_and_reminders(): void
    {
        Mail::fake();
        config(['booking.private_disk' => 'local']);
        $disk = Storage::fake('local');
        $disk->buildTemporaryUploadUrlsUsing(
            fn (string $path) => ['url' => 'https://uploads.example.test/'.$path, 'headers' => []]
        );

        $client = User::factory()->create(['role' => UserRole::Client, 'name' => 'Maria Client']);
        $admin = User::factory()->create(['role' => UserRole::Admin, 'name' => 'Francene Artist']);
        $service = Service::factory()->create(['duration_minutes' => 90]);

        $targetDay = CarbonImmutable::now('Asia/Manila')->addDays(5)->startOfDay();
        AvailabilityRule::factory()->create([
            'day_of_week' => $targetDay->dayOfWeek,
            'start_time' => '08:00:00',
            'end_time' => '18:00:00',
            'is_active' => true,
        ]);

        $start = $targetDay->setTime(9, 0)->utc();
        $booking = Booking::factory()->create([
            'user_id' => $client->id,
            'service_id' => $service->id,
            'start_at' => $start,
            'end_at' => $start->addMinutes(90),
            'occupied_start_at' => $start,
            'occupied_end_at' => $start->addMinutes(150),
            'status' => BookingStatus::PendingVerification,
            'hold_expires_at' => null,
        ]);

        DepositProof::query()->create([
            'booking_id' => $booking->id,
            'object_key' => "private/deposits/{$booking->id}/".Str::uuid7().'.png',
            'mime_type' => 'image/png',
            'file_size_bytes' => 1024,
            'status' => 'pending',
        ]);

        $this->actingAs($admin);
        $this->postJson("/api/admin/bookings/{$booking->id}/reschedule", [
            'date' => $targetDay->format('Y-m-d'),
            'start_time' => '11:00',
        ])->assertOk();

        $this->postJson("/api/admin/bookings/{$booking->id}/deposit/request-reupload", [
            'rejection_reason' => 'Reference number is cropped.',
        ])->assertOk();

        $reloaded = $booking->refresh();
        $this->assertSame(BookingStatus::PendingDeposit, $reloaded->status);
        $this->assertEqualsWithDelta(
            24,
            CarbonImmutable::now('UTC')->diffInHours($reloaded->hold_expires_at, false),
            1,
        );

        $expiredBooking = Booking::factory()->create([
            'user_id' => $client->id,
            'service_id' => $service->id,
            'start_at' => $start->addDays(4),
            'end_at' => $start->addDays(4)->addMinutes(90),
            'occupied_start_at' => $start->addDays(4),
            'occupied_end_at' => $start->addDays(4)->addMinutes(150),
            'status' => BookingStatus::PendingDeposit,
            'hold_expires_at' => CarbonImmutable::now('UTC')->subMinute(),
        ]);

        $this->actingAs($admin);
        $this->postJson("/api/admin/bookings/{$expiredBooking->id}/reschedule", [
            'date' => $targetDay->format('Y-m-d'),
            'start_time' => '14:00',
        ])->assertConflict();
        $this->postJson("/api/admin/bookings/{$expiredBooking->id}/decline", [
            'reason' => 'Cannot decline stale hold.',
        ])->assertConflict();

        $this->actingAs($client);
        $this->postJson("/api/bookings/{$expiredBooking->id}/deposit-proof/presign", [
            'file_name' => 'receipt.png',
            'mime_type' => 'image/png',
            'file_size_bytes' => 1024,
        ])->assertConflict()->assertJsonPath('errors.hold_expired.0', 'The deposit hold window for this booking has elapsed.');

        $otherClient = User::factory()->create(['role' => UserRole::Client]);
        $overlapDay = $expiredBooking->start_at->setTimezone('Asia/Manila');
        AvailabilityRule::factory()->create([
            'day_of_week' => $overlapDay->dayOfWeek,
            'start_time' => '08:00:00',
            'end_time' => '18:00:00',
            'is_active' => true,
        ]);
        $this->actingAs($otherClient);
        $this->postJson('/api/bookings', [
            'service_id' => $service->id,
            'service_address' => '222 Ayala Ave, Makati City',
            'start_at' => $expiredBooking->start_at->toIso8601String(),
        ])->assertCreated();

        $this->assertSame(BookingStatus::Expired, $expiredBooking->refresh()->status);
        Mail::assertQueued(BookingLifecycleMail::class, function (BookingLifecycleMail $mail): bool {
            return str_contains($mail->subjectLine, 'Expired');
        });

        $confirmedSoon = Booking::factory()->create([
            'user_id' => $client->id,
            'service_id' => $service->id,
            'start_at' => CarbonImmutable::now('UTC')->addHours(24),
            'end_at' => CarbonImmutable::now('UTC')->addHours(24)->addMinutes(90),
            'occupied_start_at' => CarbonImmutable::now('UTC')->addHours(24),
            'occupied_end_at' => CarbonImmutable::now('UTC')->addHours(24)->addMinutes(150),
            'status' => BookingStatus::Confirmed,
            'hold_expires_at' => null,
            'reminder_24h_sent_at' => null,
        ]);

        $mailInstance = new BookingLifecycleMail(
            recipientName: 'Francene Artist',
            subjectLine: 'Reminder subject',
            headline: 'Session tomorrow',
            intro: 'Your session is tomorrow.',
        );
        $roundTripped = unserialize(serialize($mailInstance));
        $rendered = $roundTripped->render();
        $this->assertStringContainsString('Hi Francene Artist,', $rendered);

        $this->artisan('bookings:send-24h-reminders')->assertSuccessful();
        $this->assertNotNull($confirmedSoon->refresh()->reminder_24h_sent_at);

        Mail::assertQueued(BookingLifecycleMail::class, function (BookingLifecycleMail $mail) use ($confirmedSoon): bool {
            $expectedBalance = 'PHP '.number_format(($confirmedSoon->total_centavos - $confirmedSoon->deposit_required_centavos) / 100, 2);

            return str_contains($mail->subjectLine, 'Appointment Reminder')
                && ($mail->details['Remaining Balance Due'] ?? null) === $expectedBalance;
        });

        $countBefore = count(Mail::queued(BookingLifecycleMail::class));
        $this->artisan('bookings:send-24h-reminders')->assertSuccessful();
        $this->assertCount($countBefore, Mail::queued(BookingLifecycleMail::class));
    }

    public function test_client_bookings_index_returns_server_bucket_counts_and_priority_booking(): void
    {
        $client = User::factory()->create(['role' => UserRole::Client]);
        $service = Service::factory()->create();

        $actionBooking = Booking::factory()->create([
            'user_id' => $client->id,
            'service_id' => $service->id,
            'start_at' => CarbonImmutable::now('UTC')->addDays(10),
            'end_at' => CarbonImmutable::now('UTC')->addDays(10)->addMinutes(90),
            'occupied_start_at' => CarbonImmutable::now('UTC')->addDays(10),
            'occupied_end_at' => CarbonImmutable::now('UTC')->addDays(10)->addMinutes(150),
            'status' => BookingStatus::PendingDeposit,
        ]);
        $upcomingBooking = Booking::factory()->create([
            'user_id' => $client->id,
            'service_id' => $service->id,
            'start_at' => CarbonImmutable::now('UTC')->addDays(12),
            'end_at' => CarbonImmutable::now('UTC')->addDays(12)->addMinutes(90),
            'occupied_start_at' => CarbonImmutable::now('UTC')->addDays(12),
            'occupied_end_at' => CarbonImmutable::now('UTC')->addDays(12)->addMinutes(150),
            'status' => BookingStatus::Confirmed,
            'hold_expires_at' => null,
        ]);
        $pastBooking = Booking::factory()->create([
            'user_id' => $client->id,
            'service_id' => $service->id,
            'start_at' => CarbonImmutable::now('UTC')->subDays(3),
            'end_at' => CarbonImmutable::now('UTC')->subDays(3)->addMinutes(90),
            'occupied_start_at' => CarbonImmutable::now('UTC')->subDays(3),
            'occupied_end_at' => CarbonImmutable::now('UTC')->subDays(3)->addMinutes(150),
            'status' => BookingStatus::Completed,
            'hold_expires_at' => null,
        ]);

        $this->actingAs($client);

        $this->getJson('/api/bookings?status=past&per_page=10')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.id', $pastBooking->id)
            ->assertJsonPath('meta.bucket_counts.action', 1)
            ->assertJsonPath('meta.bucket_counts.upcoming', 1)
            ->assertJsonPath('meta.bucket_counts.past', 1)
            ->assertJsonPath('priority_booking.id', $actionBooking->id);

        $this->getJson('/api/bookings?status=upcoming&per_page=10')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.id', $upcomingBooking->id)
            ->assertJsonPath('priority_booking.id', $actionBooking->id);
    }

    public function test_admin_bookings_literal_search_detail_override_conflicts_and_migration_rollback(): void
    {
        CarbonImmutable::setTestNow(CarbonImmutable::parse('2026-12-01 08:00:00', 'Asia/Manila'));

        $clientPercent = User::factory()->create(['role' => UserRole::Client, 'name' => '50% Promo Client']);
        $clientNormal = User::factory()->create(['role' => UserRole::Client, 'name' => 'Plain Client']);
        $admin = User::factory()->create(['role' => UserRole::Admin]);
        $service = Service::factory()->create(['duration_minutes' => 90]);

        $start1 = CarbonImmutable::parse('2026-12-07 09:00:00', 'Asia/Manila')->utc();
        $booking1 = Booking::factory()->create([
            'user_id' => $clientPercent->id,
            'service_id' => $service->id,
            'start_at' => $start1,
            'end_at' => $start1->addMinutes(90),
            'occupied_start_at' => $start1,
            'occupied_end_at' => $start1->addMinutes(150),
            'status' => BookingStatus::PendingVerification,
            'hold_expires_at' => null,
        ]);

        $start2 = CarbonImmutable::parse('2026-12-08 09:00:00', 'Asia/Manila')->utc();
        Booking::factory()->create([
            'user_id' => $clientNormal->id,
            'service_id' => $service->id,
            'start_at' => $start2,
            'end_at' => $start2->addMinutes(90),
            'occupied_start_at' => $start2,
            'occupied_end_at' => $start2->addMinutes(150),
            'status' => BookingStatus::Confirmed,
            'hold_expires_at' => null,
        ]);

        $override = AvailabilityOverride::query()->create([
            'date' => '2026-12-07',
            'is_closed' => false,
            'start_time' => '08:00:00',
            'end_time' => '18:00:00',
            'reason' => 'Holiday opening',
        ]);

        $this->actingAs($admin);

        $this->getJson('/api/admin/overview')->assertNotFound();

        $this->getJson('/api/admin/bookings?search='.urlencode('50%'))
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.id', $booking1->id);

        $this->getJson('/api/admin/bookings?per_page=1&page=1')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('meta.total', 2)
            ->assertJsonPath('meta.status_counts.pending_verification', 1)
            ->assertJsonPath('meta.status_counts.confirmed', 1);

        $this->getJson("/api/admin/bookings/{$booking1->id}")
            ->assertOk()
            ->assertJsonPath('data.id', $booking1->id);

        $this->deleteJson("/api/admin/availability/overrides/{$override->id}")
            ->assertOk()
            ->assertJsonPath('data.conflicts.0.id', $booking1->id);

        $migration = require database_path('migrations/2026_12_16_000003_prune_post_v1_scope_tables_and_columns.php');
        $migration->down();
        $this->assertTrue(Schema::hasTable('reviews'));
        $this->assertTrue(Schema::hasTable('portfolio_items'));
        $this->assertTrue(Schema::hasColumn('bookings', 'reschedule_count'));
        $this->assertTrue(Schema::hasColumn('bookings', 'travel_fee_proof_key'));

        $migration->up();
        $this->assertFalse(Schema::hasTable('reviews'));
        $this->assertFalse(Schema::hasTable('portfolio_items'));
        $this->assertFalse(Schema::hasColumn('bookings', 'reschedule_count'));
        $this->assertFalse(Schema::hasColumn('bookings', 'travel_fee_proof_key'));
    }
}
