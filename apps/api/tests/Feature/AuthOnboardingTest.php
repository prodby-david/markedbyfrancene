<?php

namespace Tests\Feature;

use App\Enums\UserRole;
use App\Models\User;
use Illuminate\Auth\Notifications\ResetPassword;
use Illuminate\Auth\Notifications\VerifyEmail;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\Password;
use Illuminate\Support\Facades\URL;
use Tests\TestCase;

class AuthOnboardingTest extends TestCase
{
    use RefreshDatabase;

    public function test_signup_normalizes_email_enforces_password_rules_and_dispatches_verification(): void
    {
        Notification::fake();

        $this->postJson('/api/register', [
            'name' => 'A',
            'email' => 'weak@example.test',
            'phone' => '12345',
            'password' => 'short',
            'password_confirmation' => 'short',
        ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['name', 'phone', 'password']);

        $response = $this->postJson('/api/register', [
            'name' => '  Maria Clara  ',
            'email' => '  Maria.Clara@Example.TEST  ',
            'phone' => '09171234567',
            'password' => 'SecretPass1',
            'password_confirmation' => 'SecretPass1',
        ]);

        $response
            ->assertCreated()
            ->assertJsonPath('data.email', 'maria.clara@example.test')
            ->assertJsonPath('data.role', 'client')
            ->assertJsonPath('data.email_verified_at', null);

        $user = User::query()->where('email', 'maria.clara@example.test')->firstOrFail();
        $this->assertSame(UserRole::Client, $user->role);
        Notification::assertSentTo($user, VerifyEmail::class, function (VerifyEmail $notification) use ($user): bool {
            $url = (string) ($notification->toMail($user)->actionUrl ?? '');
            $parsed = parse_url($url);
            parse_str($parsed['query'] ?? '', $query);

            return ($parsed['path'] ?? null) === '/verify-email'
                && ($query['id'] ?? null) === (string) $user->id
                && ! empty($query['hash'])
                && ! empty($query['expires'])
                && ! empty($query['signature']);
        });

        auth('web')->logout();

        $this->postJson('/api/register', [
            'name' => 'Duplicate Email',
            'email' => 'MARIA.CLARA@EXAMPLE.TEST',
            'phone' => '09181234567',
            'password' => 'SecretPass1',
            'password_confirmation' => 'SecretPass1',
        ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['email']);
    }

    public function test_signed_email_verification_works_for_guest_and_authenticated_user_and_resend(): void
    {
        Notification::fake();

        $user = User::factory()->unverified()->create([
            'email' => 'verify-me@example.test',
            'role' => UserRole::Client,
        ]);

        $signedUrl = URL::temporarySignedRoute(
            'verification.verify',
            now()->addMinutes(30),
            ['id' => $user->id, 'hash' => sha1($user->getEmailForVerification())],
        );

        // Tampered hash returns 403
        $badHashUrl = URL::temporarySignedRoute(
            'verification.verify',
            now()->addMinutes(30),
            ['id' => $user->id, 'hash' => sha1('wrong@example.test')],
        );
        $this->getJson($badHashUrl)->assertForbidden();

        // Guest visit succeeds and persists verification idempotently
        $this->getJson($signedUrl)->assertSuccessful();
        $this->assertTrue($user->refresh()->hasVerifiedEmail());

        // Repeat visit while authenticated remains idempotent
        $this->actingAs($user);
        $this->getJson($signedUrl)->assertSuccessful();

        $unverified = User::factory()->unverified()->create(['role' => UserRole::Client]);
        $this->actingAs($unverified);
        $this->postJson('/api/email/verification-notification')->assertSuccessful();
        Notification::assertSentTo($unverified, VerifyEmail::class);
    }

    public function test_forgot_and_reset_password_are_non_enumerating_and_ip_rate_limited(): void
    {
        Notification::fake();

        $user = User::factory()->create([
            'email' => 'resettable@example.test',
            'password' => Hash::make('OldPass123'),
        ]);
        $originalRemember = $user->remember_token;

        // Unknown email does not leak account existence
        $this->postJson('/api/forgot-password', [
            'email' => 'missing-account@example.test',
        ])->assertSuccessful();
        Notification::assertNothingSent();

        // Known email receives reset link
        $this->postJson('/api/forgot-password', [
            'email' => 'RESETTABLE@example.test',
        ])->assertSuccessful();
        Notification::assertSentTo($user, ResetPassword::class);

        $token = Password::broker()->createToken($user);

        $this->postJson('/api/reset-password', [
            'token' => $token,
            'email' => 'RESETTABLE@example.test',
            'password' => 'NewPass123',
            'password_confirmation' => 'NewPass123',
        ])->assertSuccessful();

        $fresh = $user->refresh();
        $this->assertTrue(Hash::check('NewPass123', $fresh->password));
        $this->assertNotSame($originalRemember, $fresh->remember_token);

        // IP-wide rate limit triggers at 20 requests/min even when rotating target email
        for ($i = 3; $i < 20; $i++) {
            $this->postJson('/api/forgot-password', [
                'email' => "rotate-{$i}@example.test",
            ])->assertSuccessful();
        }

        $this->postJson('/api/forgot-password', [
            'email' => 'rotate-overflow@example.test',
        ])->assertStatus(429);
    }

    public function test_bearer_tokens_are_rejected_even_with_authorization_header(): void
    {
        $this->withHeaders([
            'Authorization' => 'Bearer fabricated-personal-access-token',
        ])->getJson('/api/user')->assertUnauthorized();
    }

    public function test_login_is_rate_limited_and_profile_update_enforces_name_and_ph_phone(): void
    {
        $user = User::factory()->create([
            'email' => 'throttle@example.test',
            'password' => Hash::make('CorrectPass1'),
            'phone' => '09171234567',
        ]);

        for ($i = 0; $i < 5; $i++) {
            $this->postJson('/api/login', [
                'email' => 'throttle@example.test',
                'password' => 'WrongPass1',
            ])->assertUnauthorized();
        }

        $this->postJson('/api/login', [
            'email' => 'throttle@example.test',
            'password' => 'WrongPass1',
        ])->assertStatus(429);

        $this->actingAs($user);

        $this->patchJson('/api/user/profile', [
            'name' => 'X',
            'phone' => '08123456789',
        ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['name', 'phone']);

        $this->patchJson('/api/user/profile', [
            'name' => 'Ana Santos',
            'phone' => '+639181234567',
        ])
            ->assertOk()
            ->assertJsonPath('data.name', 'Ana Santos')
            ->assertJsonPath('data.phone', '+639181234567')
            ->assertJsonPath('data.role', 'client');
    }
}
