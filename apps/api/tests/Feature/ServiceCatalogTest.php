<?php

namespace Tests\Feature;

use App\Enums\BookingStatus;
use App\Enums\ServiceCategory;
use App\Enums\UserRole;
use App\Models\Booking;
use App\Models\BookingAddon;
use App\Models\Service;
use App\Models\ServiceAddon;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ServiceCatalogTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_service_and_addon_crud_and_delete_conflict_guards(): void
    {
        $client = User::factory()->create(['role' => UserRole::Client]);
        $admin = User::factory()->create(['role' => UserRole::Admin]);

        $this->actingAs($admin);

        // Create service and verify server computes 50% deposit_centavos preview (ignores deposit_centavos input)
        $createdService = $this->postJson('/api/admin/services', [
            'name' => 'Signature Bridal',
            'category' => ServiceCategory::Bridal->value,
            'description' => 'Bridal makeup look.',
            'duration_minutes' => 120,
            'base_price_centavos' => 500001,
            'deposit_centavos' => 100,
        ]);
        $createdService
            ->assertCreated()
            ->assertJsonPath('data.deposit_centavos', 250001);

        $serviceId = $createdService->json('data.id');

        $deletableService = Service::factory()->create();
        $this->deleteJson("/api/admin/services/{$deletableService->id}")->assertNoContent();

        // Global add-on + clean delete
        $deletableAddon = $this->postJson('/api/admin/addons', [
            'service_id' => null,
            'name' => 'Temporary Hair Accessories',
            'price_centavos' => 30000,
            'extra_minutes' => 15,
            'max_quantity' => 2,
        ])
            ->assertCreated()
            ->json('data.id');

        $this->deleteJson("/api/admin/addons/{$deletableAddon}")->assertNoContent();

        // Referenced service and referenced addon fail delete with 409 Conflict
        $referencedAddon = ServiceAddon::factory()->create(['service_id' => $serviceId]);
        $booking = Booking::factory()->create([
            'user_id' => $client->id,
            'service_id' => $serviceId,
            'status' => BookingStatus::Confirmed,
        ]);
        BookingAddon::query()->create([
            'booking_id' => $booking->id,
            'service_addon_id' => $referencedAddon->id,
            'name_snapshot' => $referencedAddon->name,
            'quantity' => 1,
            'unit_price_centavos' => $referencedAddon->price_centavos,
            'extra_minutes_per_unit' => $referencedAddon->extra_minutes,
            'line_total_centavos' => $referencedAddon->price_centavos,
        ]);

        $this->deleteJson("/api/admin/services/{$serviceId}")->assertConflict();
        $this->deleteJson("/api/admin/addons/{$referencedAddon->id}")->assertConflict();
    }

    public function test_public_services_lists_active_packages_and_deferred_post_v1_catalog_routes_return_404(): void
    {
        $admin = User::factory()->create(['role' => UserRole::Admin]);
        Service::factory()->create(['name' => 'Active Soft Glam', 'is_active' => true]);
        Service::factory()->create(['name' => 'Hidden Package', 'is_active' => false]);

        $this->getJson('/api/services')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.name', 'Active Soft Glam');

        $this->getJson('/api/portfolio')->assertNotFound();
        $this->getJson('/api/reviews')->assertNotFound();

        $this->actingAs($admin);
        $this->getJson('/api/admin/portfolio')->assertNotFound();
        $this->getJson('/api/admin/reviews')->assertNotFound();
    }
}
