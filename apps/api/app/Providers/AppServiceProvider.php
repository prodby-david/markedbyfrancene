<?php

namespace App\Providers;

use Carbon\CarbonImmutable;
use Illuminate\Auth\Notifications\ResetPassword;
use Illuminate\Auth\Notifications\VerifyEmail;
use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\Facades\URL;
use Illuminate\Support\ServiceProvider;
use Laravel\Sanctum\Sanctum;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        Sanctum::getAccessTokenFromRequestUsing(static fn (): string => '');

        $this->configureRateLimiters();
        $this->configureAuthNotificationUrls();
    }

    private function configureRateLimiters(): void
    {
        RateLimiter::for('auth-login', function (Request $request): array {
            $email = mb_strtolower(trim((string) $request->input('email', '')));

            return [
                Limit::perMinute(5)->by($email.'|'.$request->ip()),
                Limit::perMinute(20)->by((string) $request->ip()),
            ];
        });

        RateLimiter::for('auth-register', fn (Request $request): Limit => Limit::perMinute(5)->by((string) $request->ip()));

        RateLimiter::for('auth-password', function (Request $request): array {
            $email = mb_strtolower(trim((string) $request->input('email', '')));

            return [
                Limit::perMinute(5)->by($email.'|'.$request->ip()),
                Limit::perMinute(20)->by((string) $request->ip()),
            ];
        });

        RateLimiter::for('auth-verification', fn (Request $request): Limit => Limit::perMinute(6)->by((string) ($request->user()?->id ?: $request->ip())));

        RateLimiter::for('booking-write', fn (Request $request): Limit => Limit::perMinute(15)->by((string) ($request->user()?->id ?: $request->ip())));

        RateLimiter::for('upload-presign', fn (Request $request): Limit => Limit::perMinute(20)->by((string) ($request->user()?->id ?: $request->ip())));

        RateLimiter::for('public-read', fn (Request $request): Limit => Limit::perMinute(120)->by((string) $request->ip()));
    }

    private function configureAuthNotificationUrls(): void
    {
        VerifyEmail::createUrlUsing(function (object $notifiable): string {
            $hash = sha1($notifiable->getEmailForVerification());
            $signedApiUrl = URL::temporarySignedRoute(
                'verification.verify',
                CarbonImmutable::now('UTC')->addMinutes((int) config('auth.verification.expire', 60)),
                [
                    'id' => $notifiable->getKey(),
                    'hash' => $hash,
                ],
            );

            parse_str((string) parse_url($signedApiUrl, PHP_URL_QUERY), $query);

            return $this->frontendBaseUrl().'/verify-email?'.http_build_query([
                'id' => $notifiable->getKey(),
                'hash' => $hash,
                'expires' => $query['expires'] ?? '',
                'signature' => $query['signature'] ?? '',
            ]);
        });

        ResetPassword::createUrlUsing(function (object $notifiable, string $token): string {
            return $this->frontendBaseUrl().'/reset-password?'.http_build_query([
                'token' => $token,
                'email' => $notifiable->getEmailForPasswordReset(),
            ]);
        });
    }

    private function frontendBaseUrl(): string
    {
        return rtrim((string) config('app.frontend_url', 'http://localhost:5173'), '/');
    }
}
