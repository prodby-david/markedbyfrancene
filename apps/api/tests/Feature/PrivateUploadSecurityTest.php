<?php

namespace Tests\Feature;

use App\Enums\BookingStatus;
use App\Enums\UserRole;
use App\Models\Booking;
use App\Models\Service;
use App\Models\User;
use Illuminate\Filesystem\Filesystem;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\URL;
use Illuminate\Support\Str;
use Tests\TestCase;

class PrivateUploadSecurityTest extends TestCase
{
    use RefreshDatabase;

    private string $pngBytes;

    protected function setUp(): void
    {
        parent::setUp();

        config(['booking.private_disk' => 'local']);
        $decoded = base64_decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+p6d0AAAAASUVORK5CYII=');
        $this->pngBytes = is_string($decoded) ? $decoded : '';
    }

    public function test_deposit_uploads_verify_existence_magic_bytes_uniqueness_and_promote_staging_keys(): void
    {
        $disk = Storage::fake('local');
        $disk->buildTemporaryUploadUrlsUsing(
            fn (string $path) => [
                'url' => 'https://uploads.example.test/'.$path,
                'headers' => ['Content-Type' => 'image/png'],
            ]
        );
        $disk->buildTemporaryUrlsUsing(
            fn (string $path) => 'https://private.example.test/'.$path
        );

        $client = User::factory()->create(['role' => UserRole::Client]);
        $service = Service::factory()->create(['base_price_centavos' => 200000]);

        $booking = Booking::factory()->create([
            'user_id' => $client->id,
            'service_id' => $service->id,
            'base_price_centavos' => 200000,
            'total_centavos' => 200000,
            'deposit_required_centavos' => 100000,
            'status' => BookingStatus::PendingDeposit,
        ]);

        $otherBooking = Booking::factory()->create([
            'user_id' => $client->id,
            'service_id' => $service->id,
            'start_at' => now('UTC')->addDays(8),
            'end_at' => now('UTC')->addDays(8)->addMinutes(90),
            'occupied_start_at' => now('UTC')->addDays(8),
            'occupied_end_at' => now('UTC')->addDays(8)->addMinutes(150),
            'status' => BookingStatus::PendingDeposit,
        ]);

        $this->actingAs($client);

        $missingKey = "private/staging/deposits/{$booking->id}/".Str::uuid7()->toString().'.png';
        $this->postJson("/api/bookings/{$booking->id}/deposit-proof", [
            'object_key' => $missingKey,
        ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['object_key']);

        $presign = $this->postJson("/api/bookings/{$booking->id}/deposit-proof/presign", [
            'file_name' => 'receipt.png',
            'mime_type' => 'image/png',
            'file_size_bytes' => 128,
        ])->assertOk();

        $stagedKey = $presign->json('data.object_key');
        $this->assertStringStartsWith("private/staging/deposits/{$booking->id}/", $stagedKey);

        Storage::disk('local')->put($stagedKey, 'plain text impersonating a png');

        $this->postJson("/api/bookings/{$booking->id}/deposit-proof", [
            'object_key' => $stagedKey,
        ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['mime_type']);

        Storage::disk('local')->assertMissing($stagedKey);

        Storage::disk('local')->put($stagedKey, $this->pngBytes);
        $this->postJson("/api/bookings/{$booking->id}/deposit-proof", [
            'object_key' => $stagedKey,
            'payment_reference' => 'GCASH-12345',
        ])
            ->assertCreated()
            ->assertJsonMissingPath('data.object_key');

        $booking->refresh();
        $this->assertSame(BookingStatus::PendingVerification, $booking->status);
        $this->assertNull($booking->hold_expires_at);

        $finalKey = "private/deposits/{$booking->id}/".basename($stagedKey);
        Storage::disk('local')->assertMissing($stagedKey);
        Storage::disk('local')->assertExists($finalKey);

        $this->postJson("/api/bookings/{$otherBooking->id}/deposit-proof", [
            'object_key' => $stagedKey,
        ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['object_key']);
    }

    public function test_local_signed_upload_and_download_routes_enforce_bounds_overwrites_and_immutability(): void
    {
        $testRoot = storage_path('framework/testing/disks/local-signed-test');
        $files = new Filesystem;
        $files->deleteDirectory($testRoot);

        Storage::forgetDisk('local');
        Storage::set('local', Storage::createLocalDriver([
            'driver' => 'local',
            'root' => $testRoot,
            'serve' => false,
        ]));

        try {
            $client = User::factory()->create(['role' => UserRole::Client]);
            $service = Service::factory()->create();
            $booking = Booking::factory()->create([
                'user_id' => $client->id,
                'service_id' => $service->id,
                'status' => BookingStatus::PendingDeposit,
            ]);

            $this->actingAs($client);

            $presign = $this->postJson("/api/bookings/{$booking->id}/deposit-proof/presign", [
                'file_name' => 'receipt.png',
                'mime_type' => 'image/png',
                'file_size_bytes' => strlen($this->pngBytes),
            ])->assertOk();

            $uploadUrl = $presign->json('data.upload_url');
            $stagedKey = $presign->json('data.object_key');
            $this->assertStringContainsString('/storage/private-upload/', $uploadUrl);

            $this->call('PUT', $uploadUrl, [], [], [], ['CONTENT_TYPE' => 'image/png'], $this->pngBytes)
                ->assertOk();

            $this->call('PUT', $uploadUrl, [], [], [], ['CONTENT_TYPE' => 'image/png'], $this->pngBytes)
                ->assertConflict();

            $oversizePresign = $this->postJson("/api/bookings/{$booking->id}/deposit-proof/presign", [
                'file_name' => 'small.png',
                'mime_type' => 'image/png',
                'file_size_bytes' => 10,
            ])->assertOk();
            $this->call(
                'PUT',
                $oversizePresign->json('data.upload_url'),
                [],
                [],
                [],
                ['CONTENT_TYPE' => 'image/png', 'CONTENT_LENGTH' => '200'],
                str_repeat('a', 200),
            )->assertStatus(413);

            $traversalUploadUrl = URL::temporarySignedRoute('private-media.local.upload', now()->addMinutes(5), [
                'path' => 'private/staging/../escape.png',
            ]);
            $this->call('PUT', $traversalUploadUrl, [], [], [], ['CONTENT_TYPE' => 'image/png'], $this->pngBytes)
                ->assertForbidden();

            $stagingViewUrl = URL::temporarySignedRoute('private-media.local.view', now()->addMinutes(5), [
                'path' => $stagedKey,
            ]);
            $this->get($stagingViewUrl)->assertForbidden();

            $this->postJson("/api/bookings/{$booking->id}/deposit-proof", [
                'object_key' => $stagedKey,
                'payment_reference' => 'BPI-9876',
            ])->assertCreated()->assertJsonMissingPath('data.object_key');

            $viewResponse = $this->getJson("/api/bookings/{$booking->id}/deposit-proof/url")->assertOk();
            $signedViewUrl = $viewResponse->json('data.url');
            $this->assertStringContainsString('/storage/private-view/', $signedViewUrl);

            $download = $this->get($signedViewUrl);
            $download->assertOk();
            $download->assertHeader('X-Content-Type-Options', 'nosniff');
            $this->assertStringContainsString('no-store', (string) $download->headers->get('Cache-Control'));

            $directFinalUploadUrl = URL::temporarySignedRoute('private-media.local.upload', now()->addMinutes(5), [
                'path' => "private/deposits/{$booking->id}/".basename($stagedKey),
            ]);
            $this->call('PUT', $directFinalUploadUrl, [], [], [], ['CONTENT_TYPE' => 'image/png'], $this->pngBytes)
                ->assertForbidden();
        } finally {
            Storage::forgetDisk('local');
            $files->deleteDirectory($testRoot);
        }
    }

    public function test_inspo_media_scope_bindings_and_orphan_pruning_behave_securely(): void
    {
        $disk = Storage::fake('local');
        $disk->buildTemporaryUploadUrlsUsing(
            fn (string $path) => [
                'url' => 'https://uploads.example.test/'.$path,
                'headers' => ['Content-Type' => 'image/png'],
            ]
        );
        $disk->buildTemporaryUrlsUsing(
            fn (string $path) => 'https://private.example.test/'.$path
        );

        $client = User::factory()->create(['role' => UserRole::Client]);
        $service = Service::factory()->create();

        $bookingA = Booking::factory()->create([
            'user_id' => $client->id,
            'service_id' => $service->id,
            'start_at' => now('UTC')->addDays(4),
            'end_at' => now('UTC')->addDays(4)->addMinutes(90),
            'occupied_start_at' => now('UTC')->addDays(4),
            'occupied_end_at' => now('UTC')->addDays(4)->addMinutes(150),
        ]);
        $bookingB = Booking::factory()->create([
            'user_id' => $client->id,
            'service_id' => $service->id,
            'start_at' => now('UTC')->addDays(6),
            'end_at' => now('UTC')->addDays(6)->addMinutes(90),
            'occupied_start_at' => now('UTC')->addDays(6),
            'occupied_end_at' => now('UTC')->addDays(6)->addMinutes(150),
        ]);

        $this->actingAs($client);

        $presign = $this->postJson("/api/bookings/{$bookingA->id}/inspo/presign", [
            'file_name' => 'look.png',
            'mime_type' => 'image/png',
            'file_size_bytes' => strlen($this->pngBytes),
        ])->assertOk();

        $stagedInspoKey = $presign->json('data.object_key');
        Storage::disk('local')->put($stagedInspoKey, $this->pngBytes);

        $stored = $this->postJson("/api/bookings/{$bookingA->id}/inspo", [
            'object_key' => $stagedInspoKey,
            'caption' => 'Dewy blush look',
        ])->assertCreated()->assertJsonMissingPath('data.object_key');

        $inspoId = $stored->json('data.id');
        $finalInspoKey = "private/inspo/{$bookingA->id}/".basename($stagedInspoKey);
        Storage::disk('local')->assertMissing($stagedInspoKey);
        Storage::disk('local')->assertExists($finalInspoKey);

        $this->deleteJson("/api/bookings/{$bookingB->id}/inspo/{$inspoId}")
            ->assertNotFound();
        Storage::disk('local')->assertExists($finalInspoKey);

        $staleOrphan = "private/inspo/{$bookingA->id}/".Str::uuid7()->toString().'.png';
        Storage::disk('local')->put($staleOrphan, $this->pngBytes);
        touch(Storage::disk('local')->path($staleOrphan), now()->subHours(30)->timestamp);

        $staleStagingOrphan = "private/staging/deposits/{$bookingA->id}/".Str::uuid7()->toString().'.png';
        Storage::disk('local')->put($staleStagingOrphan, $this->pngBytes);
        touch(Storage::disk('local')->path($staleStagingOrphan), now()->subHours(30)->timestamp);

        $freshOrphan = "private/inspo/{$bookingA->id}/".Str::uuid7()->toString().'.png';
        Storage::disk('local')->put($freshOrphan, $this->pngBytes);

        $this->artisan('media:prune-orphans')->assertSuccessful();

        Storage::disk('local')->assertExists($finalInspoKey);
        Storage::disk('local')->assertExists($freshOrphan);
        Storage::disk('local')->assertMissing($staleOrphan);
        Storage::disk('local')->assertMissing($staleStagingOrphan);

        $this->deleteJson("/api/bookings/{$bookingA->id}/inspo/{$inspoId}")
            ->assertNoContent();
        Storage::disk('local')->assertMissing($finalInspoKey);
    }
}
