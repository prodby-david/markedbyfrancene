<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Route;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class AuthRoleBoundaryTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        Route::middleware(['api', 'auth:sanctum', 'role:admin'])
            ->get('/api/_test/admin-only', fn () => response()->json(['ok' => true]));

        Route::middleware(['api', 'auth:sanctum', 'role:client'])
            ->get('/api/_test/client-only', fn () => response()->json(['ok' => true]));
    }

    public function test_admin_route_allows_admin_and_blocks_client_and_guest(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $client = User::factory()->create(['role' => 'client']);

        $this->getJson('/api/_test/admin-only')->assertUnauthorized();

        Sanctum::actingAs($client);
        $this->getJson('/api/_test/admin-only')->assertForbidden();

        Sanctum::actingAs($admin);
        $this->getJson('/api/_test/admin-only')
            ->assertOk()
            ->assertExactJson(['ok' => true]);
    }

    public function test_client_route_allows_client_and_blocks_admin_and_guest(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $client = User::factory()->create(['role' => 'client']);

        $this->getJson('/api/_test/client-only')->assertUnauthorized();

        Sanctum::actingAs($admin);
        $this->getJson('/api/_test/client-only')->assertForbidden();

        Sanctum::actingAs($client);
        $this->getJson('/api/_test/client-only')
            ->assertOk()
            ->assertExactJson(['ok' => true]);
    }

    public function test_user_endpoint_returns_resource_without_sensitive_fields(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);

        Sanctum::actingAs($admin);

        $this->getJson('/api/user')
            ->assertOk()
            ->assertJsonPath('data.id', $admin->id)
            ->assertJsonPath('data.role', 'admin')
            ->assertJsonMissingPath('data.password')
            ->assertJsonMissingPath('data.remember_token');
    }

    public function test_logout_endpoint_requires_auth_and_clears_session(): void
    {
        $this->postJson('/api/logout')->assertUnauthorized();

        $user = User::factory()->create(['role' => 'admin']);
        Sanctum::actingAs($user, [], 'web');

        $this->postJson('/api/logout')->assertNoContent();
        $this->assertGuest('web');
    }
}
