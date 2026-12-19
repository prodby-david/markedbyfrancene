<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\SignUpRequest;
use App\Http\Resources\UserResource;
use App\Models\User;
use Illuminate\Auth\Events\Registered;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;

class SignUpController extends Controller
{
    public function register(SignUpRequest $request): JsonResponse
    {
        $user = DB::transaction(function () use ($request): User {
            $created = User::create($request->validated());

            DB::afterCommit(static function () use ($created): void {
                event(new Registered($created));
            });

            return $created;
        });

        Auth::guard('web')->login($user);

        if ($request->hasSession()) {
            $request->session()->regenerate();
        }

        return (new UserResource($user->refresh()))
            ->response()
            ->setStatusCode(201, 'User registered successfully');
    }
}
