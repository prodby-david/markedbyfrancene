<?php

use App\Http\Controllers\Api\SignInController;
use App\Http\Controllers\Api\SignUpController;
use App\Http\Resources\UserResource;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

Route::middleware('auth:sanctum')->group(function () {
    Route::get('/user', function (Request $request): UserResource {
        return new UserResource($request->user());
    });

    Route::post('/logout', [SignInController::class, 'logout']);
});

Route::post('/login', [SignInController::class, 'login']);

Route::post('/register', [SignUpController::class, 'register']);

Route::middleware(['auth:sanctum', 'role:admin'])->prefix('admin')->group(function () {
    //
});

Route::middleware(['auth:sanctum', 'role:client'])->group(function () {
    //
});

Route::get('/health', function () {
    return response()->json([
        'status' => 'success',
        'message' => 'Makeup Reservation API is running.',
    ]);
});