<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\SignUpRequest;
use App\Models\User;
use Illuminate\Support\Facades\Auth;
use App\Http\Resources\UserResource;
use Illuminate\Http\Request;


class SignUpController extends Controller
{
    public function register(SignUpRequest $request){
        $user = User::create($request->validated());
        Auth::guard('web')->login($user);
        return (new UserResource($user->refresh()))
            ->response()
            ->setStatusCode(201, 'User registered successfully');
    }
}
