<?php

namespace Tests\Feature;

use App\Enums\BookingStatus;
use App\Enums\ServiceCategory;
use App\Mail\BookingLifecycleMail;
use App\Models\AvailabilityRule;
use App\Models\Booking;
use App\Models\Service;
use App\Models\User;
use Carbon\CarbonImmutable;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Mail;
use Tests\TestCase;

class BookingTravelFeeTest extends TestCase
{
    use RefreshDatabase;

    public function test_client_booking_round_trip_estimate_is_included_in_total_and_fifty_percent_deposit(): void
    {
        $client = User::factory()->create(['role' => 'client', 'email_verified_at' => now()]);
        $service = $this->createService();
        $slotStart = CarbonImmutable::now('Asia/Manila')->addDays(3)->setTime(10, 0);

        AvailabilityRule::query()->create([
            'day_of_week' => $slotStart->dayOfWeek,
            'start_time' => '08:00:00',
            'end_time' => '18:00:00',
            'is_active' => true,
        ]);

        $this->actingAs($client);

        $response = $this->postJson('/api/bookings', [
            'service_id' => $service->id,
            'service_address' => '123 Bonifacio High Street, Taguig City',
            'start_at' => $slotStart->utc()->toISOString(),
            'estimated_one_way_fare_centavos' => 30000,
        ]);

        $response
            ->assertCreated()
            ->assertJsonPath('data.estimated_one_way_fare_centavos', 30000)
            ->assertJsonPath('data.travel_fee_centavos', 60000)
            ->assertJsonPath('data.total_centavos', 240000)
            ->assertJsonPath('data.deposit_required_centavos', 120000)
            ->assertJsonPath('data.travel_fee_confirmed_at', null)
            ->assertJsonMissingPath('data.has_travel_fee_proof');
    }

    public function test_removed_travel_fee_proof_routes_return_404(): void
    {
        $client = User::factory()->create(['role' => 'client', 'email_verified_at' => now()]);
        $booking = $this->createBookingFor($client);

        $this->actingAs($client);
        $this->postJson("/api/bookings/{$booking->id}/travel-fee-proof/presign", [])->assertNotFound();
        $this->postJson("/api/bookings/{$booking->id}/travel-fee-proof", [])->assertNotFound();
        $this->getJson("/api/bookings/{$booking->id}/travel-fee-proof/url")->assertNotFound();
    }

    public function test_admin_confirms_official_round_trip_travel_fee_and_rejects_expired_hold_or_terminal(): void
    {
        Mail::fake();
        $client = User::factory()->create(['role' => 'client', 'email_verified_at' => now()]);
        $admin = User::factory()->create(['role' => 'admin', 'email_verified_at' => now()]);
        $booking = $this->createBookingFor($client);

        $this->actingAs($client);
        $this->patchJson("/api/admin/bookings/{$booking->id}/travel-fee", [
            'travel_fee_centavos' => 60000,
        ])->assertForbidden();

        $this->actingAs($admin);
        $this->patchJson("/api/admin/bookings/{$booking->id}/travel-fee", [
            'travel_fee_centavos' => -100,
        ])->assertUnprocessable();

        $confirmed = $this->patchJson("/api/admin/bookings/{$booking->id}/travel-fee", [
            'travel_fee_centavos' => 60000,
        ]);

        $confirmed
            ->assertOk()
            ->assertJsonPath('data.travel_fee_centavos', 60000)
            ->assertJsonPath('data.total_centavos', 240000)
            ->assertJsonPath('data.deposit_required_centavos', 120000);

        $this->assertNotNull($confirmed->json('data.travel_fee_confirmed_at'));

        Mail::assertQueued(BookingLifecycleMail::class, function (BookingLifecycleMail $mail): bool {
            return str_contains($mail->subjectLine, 'Travel Fee Updated')
                && ($mail->details['Updated Deposit Due (50%)'] ?? null) === 'PHP 1,200.00';
        });

        $countAfterChange = count(Mail::queued(BookingLifecycleMail::class));
        $this->patchJson("/api/admin/bookings/{$booking->id}/travel-fee", [
            'travel_fee_centavos' => 60000,
        ])->assertOk();
        $this->assertCount($countAfterChange, Mail::queued(BookingLifecycleMail::class));

        $confirmedBooking = $this->createBookingFor($client, BookingStatus::Confirmed, daysAhead: 6);
        $this->patchJson("/api/admin/bookings/{$confirmedBooking->id}/travel-fee", [
            'travel_fee_centavos' => 40000,
        ])->assertOk();

        Mail::assertQueued(BookingLifecycleMail::class, function (BookingLifecycleMail $mail): bool {
            return str_contains($mail->subjectLine, 'Travel Fee Updated')
                && ($mail->details['Remaining Balance Due'] ?? null) === 'PHP 1,300.00';
        });

        $expiredHold = $this->createBookingFor(
            $client,
            BookingStatus::PendingDeposit,
            CarbonImmutable::now('UTC')->subMinute(),
            daysAhead: 8,
        );
        $this->patchJson("/api/admin/bookings/{$expiredHold->id}/travel-fee", [
            'travel_fee_centavos' => 60000,
        ])->assertConflict()->assertJsonPath('errors.hold_expired.0', 'The deposit hold window for this booking has elapsed.');

        $terminal = $this->createBookingFor($client, BookingStatus::Completed, daysAhead: 10);
        $this->patchJson("/api/admin/bookings/{$terminal->id}/travel-fee", [
            'travel_fee_centavos' => 60000,
        ])->assertConflict();
    }

    private function createService(): Service
    {
        return Service::query()->create([
            'name' => 'Soft Glam Makeup',
            'slug' => 'soft-glam-'.uniqid(),
            'category' => ServiceCategory::SoftGlam,
            'description' => 'Soft romantic home-service makeup.',
            'duration_minutes' => 90,
            'base_price_centavos' => 180000,
            'is_active' => true,
            'sort_order' => 1,
        ]);
    }

    private function createBookingFor(
        User $client,
        BookingStatus $status = BookingStatus::PendingDeposit,
        ?CarbonImmutable $holdExpiresAt = null,
        int $daysAhead = 4,
    ): Booking {
        $service = $this->createService();
        $start = CarbonImmutable::now('UTC')->addDays($daysAhead);
        $end = $start->addMinutes(90);

        return Booking::query()->create([
            'reference_code' => 'MBF-'.strtoupper(substr(uniqid(), -6)),
            'user_id' => $client->id,
            'service_id' => $service->id,
            'service_name_snapshot' => $service->name,
            'service_address' => '123 Bonifacio High Street, Taguig City',
            'start_at' => $start,
            'end_at' => $end,
            'occupied_start_at' => $start,
            'occupied_end_at' => $end->addMinutes(60),
            'total_duration_minutes' => 90,
            'base_price_centavos' => 180000,
            'addons_total_centavos' => 0,
            'travel_fee_centavos' => 0,
            'total_centavos' => 180000,
            'deposit_required_centavos' => 90000,
            'status' => $status,
            'hold_expires_at' => $status === BookingStatus::PendingDeposit
                ? ($holdExpiresAt ?? CarbonImmutable::now('UTC')->addMinutes(15))
                : null,
        ]);
    }
}
