<?php

namespace Tests\Feature;

use App\Http\Resources\TrackResource;
use App\Models\Playlist;
use App\Models\Track;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class ModelingTest extends TestCase
{
    use RefreshDatabase;

    public function test_user_tracks_and_playlists_are_related(): void
    {
        $user = User::factory()->create();
        $track = Track::factory()->for($user)->create();
        $playlist = Playlist::factory()->for($user)->create();

        self::assertTrue($user->tracks->contains($track));
        self::assertTrue($user->playlists->contains($playlist));
        self::assertSame($user->id, $track->user->id);
        self::assertSame($user->id, $playlist->user->id);
    }

    public function test_playlist_tracks_are_ordered_by_position(): void
    {
        $playlist = Playlist::factory()->create();
        $first = Track::factory()->create();
        $second = Track::factory()->create();

        $playlist->tracks()->attach([
            $second->id => ['position' => 2],
            $first->id => ['position' => 1],
        ]);

        self::assertSame([$first->id, $second->id], $playlist->fresh()->tracks->modelKeys());
        self::assertSame(1, $playlist->fresh()->tracks->first()->pivot->position);
    }

    public function test_track_resource_exposes_public_urls_without_storage_paths(): void
    {
        Storage::fake('public');
        config()->set('filesystems.default', 'public');

        $track = Track::factory()->create([
            'audio_path' => 'tracks/song.mp3',
            'cover_path' => 'covers/song.jpg',
        ]);

        $data = (new TrackResource($track))->resolve($this->app['request']);

        self::assertSame($track->id, $data['id']);
        self::assertSame(Storage::disk('public')->url('tracks/song.mp3'), $data['audio_url']);
        self::assertSame(Storage::disk('public')->url('covers/song.jpg'), $data['cover_url']);
        self::assertArrayNotHasKey('audio_path', $data);
        self::assertArrayNotHasKey('password', $data);
    }

    public function test_playlist_cannot_link_the_same_track_twice(): void
    {
        $playlist = Playlist::factory()->create();
        $track = Track::factory()->create();

        $playlist->tracks()->attach($track, ['position' => 0]);

        $this->expectException(\Illuminate\Database\UniqueConstraintViolationException::class);
        $playlist->tracks()->attach($track, ['position' => 1]);
    }
}
