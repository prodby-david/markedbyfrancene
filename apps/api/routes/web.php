<?php

use App\Http\Controllers\LocalPrivateMediaController;
use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return response()->json([
        'name' => config('app.name'),
        'status' => 'ok',
    ]);
});

Route::put('/storage/private-upload/{path}', [LocalPrivateMediaController::class, 'upload'])
    ->where('path', '.*')
    ->middleware('signed')
    ->name('private-media.local.upload');

Route::get('/storage/private-view/{path}', [LocalPrivateMediaController::class, 'show'])
    ->where('path', '.*')
    ->middleware('signed')
    ->name('private-media.local.view');
