<?php

namespace Tests\Unit;

use App\Enums\BookingStatus;
use App\Exceptions\ConflictException;
use App\Http\Requests\Admin\UpdateBookingTravelFeeRequest;
use App\Http\Requests\Booking\PresignDepositProofRequest;
use App\Http\Requests\Booking\PresignInspoMediaRequest;
use App\Http\Resources\BookingResource;
use App\Http\Resources\PresignedUploadResource;
use App\Models\Booking;
use App\Services\Booking\BookingNotificationService;
use App\Services\Booking\BookingTransactionGuard;
use App\Services\DepositVerificationService;
use App\Services\MediaPresignService;
use Carbon\CarbonImmutable;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\ValidationException;
use Tests\TestCase;

class TravelFeeTest extends TestCase
{
    public function test_assert_booking_object_key_accepts_matching_staging_key_and_rejects_mismatches(): void
    {
        $booking = new Booking;
        $booking->id = '01950000-0000-7000-8000-000000000123';

        $service = new MediaPresignService;
        $service->assertBookingObjectKey(
            $booking,
            'deposits',
            'private/staging/deposits/01950000-0000-7000-8000-000000000123/01950000-0000-7000-8000-000000000001.png',
            'Deposit proof key does not match this booking.',
        );
        $this->addToAssertionCount(1);

        $invalidKeys = [
            'private/deposits/01950000-0000-7000-8000-000000000123/01950000-0000-7000-8000-000000000001.png',
            'private/staging/deposits/01950000-0000-7000-8000-000000000999/01950000-0000-7000-8000-000000000001.png',
            'private/staging/inspo/01950000-0000-7000-8000-000000000123/01950000-0000-7000-8000-000000000001.png',
            'public/deposits/01950000-0000-7000-8000-000000000123/01950000-0000-7000-8000-000000000001.png',
            'private/staging/deposits/01950000-0000-7000-8000-000000000123/../other/proof-1.png',
            'private/staging/deposits/01950000-0000-7000-8000-000000000123/nested/proof-1.png',
        ];

        foreach ($invalidKeys as $invalidKey) {
            try {
                $service->assertBookingObjectKey(
                    $booking,
                    'deposits',
                    $invalidKey,
                    'Deposit proof key does not match this booking.',
                );
                $this->fail("Expected ValidationException for invalid key: {$invalidKey}");
            } catch (ValidationException $exception) {
                $this->assertSame(
                    ['Deposit proof key does not match this booking.'],
                    $exception->errors()['object_key'] ?? null,
                );
            }
        }
    }

    public function test_deposit_presign_enforces_pending_deposit_status_and_hold_expiry(): void
    {
        config(['booking.private_disk' => 'local']);
        $disk = Storage::fake('local');
        $disk->buildTemporaryUploadUrlsUsing(
            fn (string $path) => [
                'url' => 'https://uploads.example.test/'.$path,
                'headers' => ['Content-Type' => 'application/pdf'],
            ]
        );

        $service = new DepositVerificationService(
            new BookingTransactionGuard,
            new MediaPresignService,
            new BookingNotificationService,
        );

        $validBooking = new Booking;
        $validBooking->id = '01950000-0000-7000-8000-000000000201';
        $validBooking->status = BookingStatus::PendingDeposit;
        $validBooking->hold_expires_at = CarbonImmutable::now('UTC')->addMinutes(15);

        $payload = $service->presignUpload($validBooking, 'application/pdf', 1024);
        $this->assertStringStartsWith('private/staging/deposits/01950000-0000-7000-8000-000000000201/', $payload['object_key']);
        $this->assertStringEndsWith('.pdf', $payload['object_key']);

        $resourceResponse = (new PresignedUploadResource($payload))
            ->response(Request::create('/api/bookings/01950000-0000-7000-8000-000000000201/deposit-proof/presign'))
            ->getData(true);
        $this->assertSame([
            'data' => [
                'upload_url' => $payload['upload_url'],
                'object_key' => $payload['object_key'],
                'headers' => $payload['headers'],
            ],
        ], $resourceResponse);

        $confirmedBooking = new Booking;
        $confirmedBooking->id = '01950000-0000-7000-8000-000000000202';
        $confirmedBooking->status = BookingStatus::Confirmed;

        try {
            $service->presignUpload($confirmedBooking, 'image/jpeg', 1024);
            $this->fail('Expected ConflictException for non-pending-deposit booking.');
        } catch (ConflictException $exception) {
            $this->assertSame(409, $exception->render()->getStatusCode());
        }

        $expiredBooking = new Booking;
        $expiredBooking->id = '01950000-0000-7000-8000-000000000203';
        $expiredBooking->status = BookingStatus::PendingDeposit;
        $expiredBooking->hold_expires_at = CarbonImmutable::now('UTC')->subMinute();

        try {
            $service->presignUpload($expiredBooking, 'image/jpeg', 1024);
            $this->fail('Expected ConflictException for expired booking hold.');
        } catch (ConflictException $exception) {
            $this->assertSame(409, $exception->render()->getStatusCode());
        }
    }

    public function test_transaction_guard_enforces_confirmed_client_cutoff(): void
    {
        config(['booking.client_cutoff_hours' => 48]);
        $guard = new BookingTransactionGuard;

        $pendingBooking = new Booking;
        $pendingBooking->status = BookingStatus::PendingDeposit;
        $pendingBooking->start_at = CarbonImmutable::now('UTC')->addHours(6);
        $guard->ensureOutsideClientCutoff($pendingBooking, 'Cutoff is :hours hours.');

        $confirmedOutsideCutoff = new Booking;
        $confirmedOutsideCutoff->status = BookingStatus::Confirmed;
        $confirmedOutsideCutoff->start_at = CarbonImmutable::now('UTC')->addHours(72);
        $guard->ensureOutsideClientCutoff($confirmedOutsideCutoff, 'Cutoff is :hours hours.');
        $this->addToAssertionCount(1);

        $confirmedInsideCutoff = new Booking;
        $confirmedInsideCutoff->status = BookingStatus::Confirmed;
        $confirmedInsideCutoff->start_at = CarbonImmutable::now('UTC')->addHours(12);

        try {
            $guard->ensureOutsideClientCutoff($confirmedInsideCutoff, 'Cutoff is :hours hours.');
            $this->fail('Expected ValidationException when inside confirmed client cutoff.');
        } catch (ValidationException $exception) {
            $this->assertSame(['Cutoff is 48 hours.'], $exception->errors()['booking'] ?? null);
        }
    }

    public function test_booking_resource_exposes_travel_fee_fields_without_removed_post_v1_keys(): void
    {
        $booking = new Booking([
            'reference_code' => 'MBF-TEST01',
            'service_name_snapshot' => 'Soft Glam',
            'service_address' => '123 Main St, Taguig',
            'total_duration_minutes' => 90,
            'base_price_centavos' => 180000,
            'addons_total_centavos' => 0,
            'estimated_one_way_fare_centavos' => 30000,
            'travel_fee_centavos' => 60000,
            'total_centavos' => 240000,
            'deposit_required_centavos' => 120000,
            'status' => BookingStatus::PendingDeposit,
        ]);
        $booking->id = 'id-1';

        $array = (new BookingResource($booking))
            ->response(Request::create('/api/bookings/id-1'))
            ->getData(true)['data'];

        $this->assertSame(30000, $array['estimated_one_way_fare_centavos']);
        $this->assertSame(60000, $array['travel_fee_centavos']);
        $this->assertArrayNotHasKey('has_travel_fee_proof', $array);
        $this->assertArrayNotHasKey('reschedule_count', $array);
        $this->assertArrayNotHasKey('review', $array);
    }

    public function test_upload_and_travel_fee_form_requests_validate_mime_bounds_and_integer_centavos(): void
    {
        $depositPresignRules = (new PresignDepositProofRequest)->rules();
        $this->assertTrue(Validator::make([
            'file_name' => 'receipt.pdf',
            'mime_type' => 'application/pdf',
            'file_size_bytes' => 1024,
        ], $depositPresignRules)->passes());

        $inspoPresignRules = (new PresignInspoMediaRequest)->rules();
        $this->assertTrue(Validator::make([
            'file_name' => 'look.webp',
            'mime_type' => 'image/webp',
            'file_size_bytes' => 1024,
        ], $inspoPresignRules)->passes());
        $this->assertTrue(Validator::make([
            'file_name' => 'look.pdf',
            'mime_type' => 'application/pdf',
            'file_size_bytes' => 1024,
        ], $inspoPresignRules)->fails());

        $adminRules = (new UpdateBookingTravelFeeRequest)->rules();
        $this->assertTrue(Validator::make(['travel_fee_centavos' => 60000], $adminRules)->passes());
        $this->assertTrue(Validator::make(['travel_fee_centavos' => -1], $adminRules)->fails());
    }
}
