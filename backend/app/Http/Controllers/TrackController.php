<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreTrackRequest;
use App\Http\Requests\RecordTrackPlayedRequest;
use App\Http\Requests\UpdateTrackRequest;
use App\Http\Resources\TrackResource;
use App\Models\RecentlyPlayedTrack;
use App\Models\Track;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Throwable;

class TrackController extends Controller
{
    public function index(Request $request)
    {
        return TrackResource::collection($request->user()->tracks()->with([
            'user',
            'favoritedBy' => fn ($query) => $query->whereKey($request->user()->getKey()),
        ])->latest()->paginate())->response();
    }

    public function favorites(Request $request)
    {
        $tracks = $request->user()->favoriteTracks()->with([
            'user',
            'favoritedBy' => fn ($query) => $query->whereKey($request->user()->getKey()),
        ])->orderByDesc('user_favorite_tracks.created_at')->paginate();

        return TrackResource::collection($tracks)->response();
    }

    public function favorite(Request $request, Track $track): TrackResource
    {
        $this->authorize('view', $track);
        $request->user()->favoriteTracks()->syncWithoutDetaching([$track->getKey()]);

        return new TrackResource($track->load([
            'user',
            'favoritedBy' => fn ($query) => $query->whereKey($request->user()->getKey()),
        ]));
    }

    public function unfavorite(Request $request, Track $track): TrackResource
    {
        $this->authorize('view', $track);
        $request->user()->favoriteTracks()->detach($track->getKey());

        return new TrackResource($track->load('user'));
    }

    public function recentlyPlayed(Request $request)
    {
        $tracks = $request->user()->recentlyPlayedTracks()->with([
            'user',
            'favoritedBy' => fn ($query) => $query->whereKey($request->user()->getKey()),
        ])->orderByDesc('recently_played_tracks.played_at')->paginate();

        return TrackResource::collection($tracks)->response();
    }

    public function played(RecordTrackPlayedRequest $request, Track $track)
    {
        $this->authorize('view', $track);
        $now = now();

        DB::transaction(function () use ($request, $track, $now): void {
            $entry = RecentlyPlayedTrack::query()->firstOrNew([
                'user_id' => $request->user()->getKey(),
                'track_id' => $track->getKey(),
            ]);
            $entry->played_at = $now;
            $entry->save();

            $staleIds = RecentlyPlayedTrack::query()
                ->where('user_id', $request->user()->getKey())
                ->orderByDesc('played_at')
                ->orderByDesc('id')
                ->skip(50)
                ->take(PHP_INT_MAX)
                ->pluck('id');

            RecentlyPlayedTrack::query()->whereKey($staleIds)->delete();
        });

        return response()->noContent(202);
    }

    public function store(StoreTrackRequest $request)
    {
        $disk = Storage::disk('public');
        $audioPath = $request->file('audio')->store('tracks', 'public');
        $coverPath = $request->hasFile('cover') ? $request->file('cover')->store('covers', 'public') : null;

        try {
            $track = DB::transaction(fn () => $request->user()->tracks()->create([
                ...$request->safe()->except(['audio', 'cover']),
                'audio_path' => $audioPath,
                'cover_path' => $coverPath,
            ]));
        } catch (Throwable $exception) {
            $disk->delete(array_filter([$audioPath, $coverPath]));
            throw $exception;
        }

        return (new TrackResource($track->load('user')))->response()->setStatusCode(201);
    }

    public function show(Track $track): TrackResource
    {
        $this->authorize('view', $track);

        return new TrackResource($track->load('user'));
    }

    public function update(UpdateTrackRequest $request, Track $track)
    {
        $this->authorize('update', $track);
        $disk = Storage::disk('public');
        $oldAudio = $track->audio_path;
        $oldCover = $track->cover_path;
        $newAudio = $request->hasFile('audio') ? $request->file('audio')->store('tracks', 'public') : $oldAudio;
        $newCover = $request->hasFile('cover') ? $request->file('cover')->store('covers', 'public') : $oldCover;

        try {
            DB::transaction(function () use ($request, $track, $newAudio, $newCover): void {
                $track->update([
                    ...$request->safe()->except(['audio', 'cover']),
                    'audio_path' => $newAudio,
                    'cover_path' => $newCover,
                ]);
            });
        } catch (Throwable $exception) {
            $disk->delete(array_filter([$newAudio !== $oldAudio ? $newAudio : null, $newCover !== $oldCover ? $newCover : null]));
            throw $exception;
        }

        $disk->delete(array_filter([$newAudio !== $oldAudio ? $oldAudio : null, $newCover !== $oldCover ? $oldCover : null]));

        return new TrackResource($track->fresh()->load('user'));
    }

    public function destroy(Track $track)
    {
        $this->authorize('delete', $track);
        $paths = [$track->audio_path, $track->cover_path];
        $track->delete();
        Storage::disk('public')->delete(array_filter($paths));

        return response()->json(status: 204);
    }
}
