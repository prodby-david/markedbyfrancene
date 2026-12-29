<?php

namespace Tests\Feature;

use App\Enums\UserRole;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class CreateAdminUserCommandTest extends TestCase
{
    use RefreshDatabase;

    public function test_creates_verified_admin_and_rejects_invalid_inputs_or_duplicates(): void
    {
        $this->artisan('admin:create', [
            '--name' => 'Francene Artist',
            '--email' => 'FRANCENE@example.test',
            '--phone' => '09171234567',
        ])
            ->expectsQuestion('Admin password', 'StrongPass123')
            ->expectsQuestion('Confirm admin password', 'StrongPass123')
            ->assertSuccessful();

        $admin = User::query()->where('email', 'francene@example.test')->firstOrFail();
        $this->assertSame(UserRole::Admin, $admin->role);
        $this->assertNotNull($admin->email_verified_at);
        $this->assertTrue(Hash::check('StrongPass123', $admin->password));

        $this->artisan('admin:create', [
            '--name' => 'Duplicate Admin',
            '--email' => 'francene@example.test',
            '--phone' => '09171234567',
        ])->assertFailed();

        $this->artisan('admin:create', [
            '--name' => 'Bad Phone',
            '--email' => 'badphone@example.test',
            '--phone' => '12345',
        ])
            ->expectsQuestion('Admin password', 'StrongPass123')
            ->expectsQuestion('Confirm admin password', 'StrongPass123')
            ->assertFailed();

        $this->assertDatabaseMissing('users', ['email' => 'badphone@example.test']);

        $this->artisan('admin:create', [
            '--name' => 'Weak Pass',
            '--email' => 'weak@example.test',
            '--phone' => '09171234567',
        ])
            ->expectsQuestion('Admin password', 'short')
            ->expectsQuestion('Confirm admin password', 'short')
            ->assertFailed();

        $this->assertDatabaseMissing('users', ['email' => 'weak@example.test']);
    }

    public function test_promotes_existing_unverified_client_without_resetting_password(): void
    {
        $client = User::factory()->unverified()->create([
            'email' => 'promote@example.test',
            'role' => UserRole::Client,
            'password' => 'KeepMe12345',
        ]);

        $this->artisan('admin:create', [
            '--email' => 'PROMOTE@example.test',
            '--promote' => true,
        ])->assertSuccessful();

        $fresh = $client->refresh();
        $this->assertSame(UserRole::Admin, $fresh->role);
        $this->assertNotNull($fresh->email_verified_at);
        $this->assertTrue(Hash::check('KeepMe12345', $fresh->password));
    }
}
