<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\SignInRequest;
use App\Http\Resources\UserResource;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Auth;

class SignInController extends Controller
{
    public function login(SignInRequest $request): JsonResponse
    {
        $credentials = $request->safe()->only(['email', 'password']);

        if (Auth::guard('web')->attempt($credentials, (bool) $request->boolean('remember'))) {
            if ($request->hasSession()) {
                $request->session()->regenerate();
            }

            $user = Auth::guard('web')->user();

            return (new UserResource($user))
                ->response()
                ->setStatusCode(200);
        }

        return response()->json([
            'message' => 'Invalid credentials.',
            'errors' => [
                'email' => ['These credentials do not match our records.'],
            ],
        ], 401);
    }

    public function logout(Request $request): Response
    {
        Auth::guard('web')->logout();

        if ($request->hasSession()) {
            $request->session()->invalidate();
            $request->session()->regenerateToken();
        }

        return response()->noContent();
    }
}
