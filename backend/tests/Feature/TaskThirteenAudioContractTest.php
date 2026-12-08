<?php

namespace Tests\Feature;

use App\Models\Playlist;
use App\Models\Track;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class TaskThirteenAudioContractTest extends TestCase
{
    use RefreshDatabase;

    public function test_track_resource_exposes_playback_urls_without_internal_paths(): void
    {
        Storage::fake('public');
        $user = User::factory()->create();
        $track = Track::factory()->for($user)->create([
            'audio_path' => 'tracks/song.mp3',
            'cover_path' => 'covers/cover.jpg',
        ]);

        $response = $this->actingAs($user, 'sanctum')->getJson('/api/tracks/'.$track->id);

        $response->assertOk()
            ->assertJsonPath('data.audio_url', Storage::disk('public')->url($track->audio_path))
            ->assertJsonPath('data.cover_url', Storage::disk('public')->url($track->cover_path))
            ->assertJsonMissingPath('data.audio_path')
            ->assertJsonMissingPath('data.cover_path');
    }

    public function test_playlist_track_resources_keep_the_same_playback_contract(): void
    {
        Storage::fake('public');
        $user = User::factory()->create();
        $playlist = Playlist::factory()->for($user)->create();
        $track = Track::factory()->for($user)->create([
            'audio_path' => 'tracks/playlist-song.mp3',
            'cover_path' => null,
        ]);
        $playlist->tracks()->attach($track, ['position' => 0]);

        $response = $this->actingAs($user, 'sanctum')->getJson('/api/playlists/'.$playlist->id);

        $response->assertOk()
            ->assertJsonPath('data.tracks.0.audio_url', Storage::disk('public')->url($track->audio_path))
            ->assertJsonPath('data.tracks.0.cover_url', null)
            ->assertJsonMissingPath('data.tracks.0.audio_path')
            ->assertJsonMissingPath('data.tracks.0.cover_path');
    }

    public function test_track_playback_metadata_remains_authorized(): void
    {
        $owner = User::factory()->create();
        $other = User::factory()->create();
        $track = Track::factory()->for($owner)->create();

        $this->getJson('/api/tracks/'.$track->id)->assertUnauthorized();

        $this->actingAs($other, 'sanctum')
            ->getJson('/api/tracks/'.$track->id)
            ->assertForbidden();
    }
}
