<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

use App\Http\Controllers\AuthController;
use App\Http\Controllers\PlaylistController;
use App\Http\Controllers\TrackController;

Route::middleware('throttle:api')->group(function (): void {
    Route::post('/register', [AuthController::class, 'register']);
    Route::post('/login', [AuthController::class, 'login']);
    Route::get('/public/playlists/{slug}', [PlaylistController::class, 'publicPlaylist']);

    Route::middleware('auth:sanctum')->group(function (): void {
        Route::get('/user', fn (Request $request) => $request->user());
        Route::post('/logout', [AuthController::class, 'logout']);

        Route::apiResource('tracks', TrackController::class);
        Route::get('/favorites', [TrackController::class, 'favorites']);
        Route::post('/tracks/{track}/favorite', [TrackController::class, 'favorite']);
        Route::delete('/tracks/{track}/favorite', [TrackController::class, 'unfavorite']);
        Route::get('/recently-played', [TrackController::class, 'recentlyPlayed']);
        Route::post('/tracks/{track}/played', [TrackController::class, 'played'])->middleware('throttle:played');
        Route::apiResource('playlists', PlaylistController::class);
        Route::patch('/playlists/{playlist}/sharing', [PlaylistController::class, 'sharing']);
        Route::post('/playlists/{playlist}/regenerate-link', [PlaylistController::class, 'regenerateLink']);
        Route::put('/playlists/{playlist}/tracks', [PlaylistController::class, 'syncTracks']);
        Route::post('/playlists/{playlist}/tracks/{track}', [PlaylistController::class, 'addTrack']);
        Route::delete('/playlists/{playlist}/tracks/{track}', [PlaylistController::class, 'removeTrack']);
    });
});
