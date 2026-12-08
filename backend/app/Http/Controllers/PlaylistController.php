<?php

namespace App\Http\Controllers;

use App\Http\Requests\StorePlaylistRequest;
use App\Http\Requests\SyncPlaylistTracksRequest;
use App\Http\Requests\UpdatePlaylistRequest;
use App\Http\Requests\UpdatePlaylistSharingRequest;
use App\Http\Resources\PlaylistResource;
use App\Models\Playlist;
use App\Models\Track;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Illuminate\Support\Str;

class PlaylistController extends Controller
{
    public function index()
    {
        return PlaylistResource::collection(auth()->user()->playlists()->latest()->paginate())->response();
    }

    public function store(StorePlaylistRequest $request)
    {
        $playlist = $request->user()->playlists()->create($request->validated());

        return (new PlaylistResource($playlist))->response()->setStatusCode(201);
    }

    public function show(Playlist $playlist)
    {
        $this->authorize('view', $playlist);

        return new PlaylistResource($playlist->load(['user', 'tracks.user']));
    }

    public function publicPlaylist(string $slug): PlaylistResource
    {
        $playlist = Playlist::query()
            ->where('slug', $slug)
            ->where('visibility', 'public')
            ->with(['user', 'tracks'])
            ->firstOrFail();

        return new PlaylistResource($playlist);
    }

    public function sharing(UpdatePlaylistSharingRequest $request, Playlist $playlist): PlaylistResource
    {
        $this->authorize('update', $playlist);
        $visibility = $request->validated('visibility');
        $playlist->update([
            'visibility' => $visibility,
            'published_at' => $visibility === 'public' ? ($playlist->published_at ?? now()) : null,
        ]);

        return new PlaylistResource($playlist->fresh()->load(['user', 'tracks']));
    }

    public function regenerateLink(Playlist $playlist): PlaylistResource
    {
        $this->authorize('update', $playlist);
        $playlist->slug = Str::lower(Str::random(32));
        $playlist->save();

        return new PlaylistResource($playlist->fresh()->load(['user', 'tracks']));
    }

    public function update(UpdatePlaylistRequest $request, Playlist $playlist)
    {
        $this->authorize('update', $playlist);
        $playlist->update($request->validated());

        return new PlaylistResource($playlist->fresh()->load(['user', 'tracks.user']));
    }

    public function destroy(Playlist $playlist)
    {
        $this->authorize('delete', $playlist);
        $playlist->delete();

        return response()->json(status: 204);
    }

    public function syncTracks(SyncPlaylistTracksRequest $request, Playlist $playlist)
    {
        $this->authorize('update', $playlist);
        $trackIds = $request->validated('track_ids');

        $owned = $request->user()->tracks()->whereKey($trackIds)->pluck('id')->all();
        if (count($owned) !== count($trackIds)) {
            throw ValidationException::withMessages([
                'track_ids' => 'Todas as faixas devem pertencer ao usuário.',
            ]);
        }

        DB::transaction(function () use ($playlist, $trackIds): void {
            $playlist->tracks()->detach();
            $playlist->tracks()->attach(collect($trackIds)->mapWithKeys(
                fn (int $trackId, int $position) => [$trackId => ['position' => $position]]
            )->all());
        });

        return new PlaylistResource($playlist->fresh()->load(['user', 'tracks.user']));
    }

    public function addTrack(Playlist $playlist, Track $track)
    {
        $this->authorize('update', $playlist);
        abort_unless($track->user_id === auth()->id(), 403);

        if ($playlist->tracks()->whereKey($track)->exists()) {
            throw ValidationException::withMessages([
                'track_id' => 'A faixa já está nesta playlist.',
            ]);
        }

        $playlist->tracks()->attach($track, ['position' => $playlist->tracks()->count()]);

        return new PlaylistResource($playlist->fresh()->load(['user', 'tracks.user']));
    }

    public function removeTrack(Playlist $playlist, Track $track)
    {
        $this->authorize('update', $playlist);
        $playlist->tracks()->detach($track);

        return response()->json(status: 204);
    }
}
