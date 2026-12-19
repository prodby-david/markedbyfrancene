<?php

use App\Http\Controllers\Api\Admin\AvailabilityOverrideController as AdminAvailabilityOverrideController;
use App\Http\Controllers\Api\Admin\AvailabilityRuleController as AdminAvailabilityRuleController;
use App\Http\Controllers\Api\Admin\BookingController as AdminBookingController;
use App\Http\Controllers\Api\Admin\ServiceAddonController as AdminServiceAddonController;
use App\Http\Controllers\Api\Admin\ServiceController as AdminServiceController;
use App\Http\Controllers\Api\AvailabilityController;
use App\Http\Controllers\Api\BookingController;
use App\Http\Controllers\Api\BookingInspoMediaController;
use App\Http\Controllers\Api\DepositProofController;
use App\Http\Controllers\Api\EmailVerificationController;
use App\Http\Controllers\Api\PasswordResetController;
use App\Http\Controllers\Api\ProfileController;
use App\Http\Controllers\Api\ServiceController;
use App\Http\Controllers\Api\SignInController;
use App\Http\Controllers\Api\SignUpController;
use App\Http\Resources\UserResource;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

Route::get('/health', function () {
    return response()->json([
        'status' => 'success',
        'message' => 'Makeup Reservation API is running.',
    ]);
});

Route::post('/login', [SignInController::class, 'login'])->middleware('throttle:auth-login');
Route::post('/register', [SignUpController::class, 'register'])->middleware('throttle:auth-register');
Route::post('/forgot-password', [PasswordResetController::class, 'forgot'])->middleware('throttle:auth-password');
Route::post('/reset-password', [PasswordResetController::class, 'reset'])->middleware('throttle:auth-password');
Route::get('/email/verify/{id}/{hash}', [EmailVerificationController::class, 'verify'])
    ->whereUuid('id')
    ->middleware(['signed', 'throttle:auth-verification'])
    ->name('verification.verify');

Route::middleware('throttle:public-read')->group(function () {
    Route::get('/services', [ServiceController::class, 'index']);
    Route::get('/services/{service:slug}', [ServiceController::class, 'show']);
    Route::get('/availability/calendar', [AvailabilityController::class, 'calendar']);
    Route::get('/availability/slots', [AvailabilityController::class, 'slots']);
});

Route::middleware('auth:sanctum')->group(function () {
    Route::get('/user', function (Request $request): UserResource {
        return new UserResource($request->user());
    });
    Route::patch('/user/profile', [ProfileController::class, 'update']);
    Route::post('/logout', [SignInController::class, 'logout']);
    Route::post('/email/verification-notification', [EmailVerificationController::class, 'resend'])
        ->middleware('throttle:auth-verification')
        ->name('verification.send');

    Route::get('/bookings/{booking}', [BookingController::class, 'show'])->name('bookings.show');
    Route::get('/bookings/{booking}/deposit-proof/url', [DepositProofController::class, 'url']);
});

Route::middleware(['auth:sanctum', 'role:client'])->group(function () {
    Route::get('/bookings', [BookingController::class, 'index'])->name('bookings.index');
    Route::post('/bookings', [BookingController::class, 'store'])
        ->middleware(['verified', 'throttle:booking-write']);
    Route::post('/bookings/{booking}/cancel', [BookingController::class, 'cancel'])
        ->middleware('throttle:booking-write');

    Route::middleware('throttle:upload-presign')->group(function () {
        Route::post('/bookings/{booking}/deposit-proof/presign', [DepositProofController::class, 'presign']);
        Route::post('/bookings/{booking}/deposit-proof', [DepositProofController::class, 'store']);

        Route::post('/bookings/{booking}/inspo/presign', [BookingInspoMediaController::class, 'presign']);
        Route::post('/bookings/{booking}/inspo', [BookingInspoMediaController::class, 'store']);
    });

    Route::delete('/bookings/{booking}/inspo/{inspoMedia}', [BookingInspoMediaController::class, 'destroy'])
        ->scopeBindings();
});

Route::middleware(['auth:sanctum', 'role:admin'])->prefix('admin')->group(function () {
    Route::get('/bookings', [AdminBookingController::class, 'index'])->name('admin.bookings.index');
    Route::get('/bookings/{booking}', [AdminBookingController::class, 'show'])->name('admin.bookings.show');
    Route::post('/bookings/{booking}/deposit/approve', [AdminBookingController::class, 'approveDeposit']);
    Route::post('/bookings/{booking}/deposit/request-reupload', [AdminBookingController::class, 'requestDepositReupload']);
    Route::post('/bookings/{booking}/decline', [AdminBookingController::class, 'decline']);
    Route::post('/bookings/{booking}/reschedule', [AdminBookingController::class, 'reschedule']);
    Route::post('/bookings/{booking}/complete', [AdminBookingController::class, 'complete']);
    Route::post('/bookings/{booking}/no-show', [AdminBookingController::class, 'noShow']);
    Route::patch('/bookings/{booking}/travel-fee', [AdminBookingController::class, 'updateTravelFee']);

    Route::apiResource('/services', AdminServiceController::class)->except(['show']);
    Route::apiResource('/addons', AdminServiceAddonController::class)
        ->parameters(['addons' => 'serviceAddon'])
        ->except(['show']);

    Route::get('/availability/rules', [AdminAvailabilityRuleController::class, 'index']);
    Route::put('/availability/rules', [AdminAvailabilityRuleController::class, 'update']);

    Route::get('/availability/overrides', [AdminAvailabilityOverrideController::class, 'index']);
    Route::post('/availability/overrides', [AdminAvailabilityOverrideController::class, 'store']);
    Route::delete('/availability/overrides/{availabilityOverride}', [AdminAvailabilityOverrideController::class, 'destroy']);
});
