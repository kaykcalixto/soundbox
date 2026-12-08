<?php

namespace Tests\Feature;

use App\Models\Playlist;
use App\Models\Track;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class TaskNineModelingTest extends TestCase
{
    use RefreshDatabase;

    public function test_v2_fields_and_resources_are_available_without_sensitive_data(): void
    {
        $user = User::factory()->create(['email' => 'owner@example.test']);
        $track = Track::factory()->for($user)->create(['genre' => 'jazz']);
        $playlist = Playlist::factory()->for($user)->create(['visibility' => 'public']);
        $playlist->tracks()->attach($track, ['position' => 0]);

        $this->actingAs($user, 'sanctum')
            ->getJson('/api/tracks/'.$track->id)
            ->assertOk()
            ->assertJsonPath('data.genre', 'jazz')
            ->assertJsonPath('data.is_favorite', false)
            ->assertJsonMissingPath('data.email');

        $this->actingAs($user, 'sanctum')
            ->getJson('/api/playlists/'.$playlist->id)
            ->assertOk()
            ->assertJsonPath('data.slug', $playlist->slug)
            ->assertJsonPath('data.visibility', 'public')
            ->assertJsonPath('data.public_url', url('/playlist/'.$playlist->slug))
            ->assertJsonPath('data.owner.name', $user->name)
            ->assertJsonMissingPath('data.owner.email');
    }

    public function test_favorites_are_unique_and_history_relations_cascade(): void
    {
        $user = User::factory()->create();
        $track = Track::factory()->for($user)->create();

        $user->favoriteTracks()->syncWithoutDetaching([$track->id]);
        $user->favoriteTracks()->syncWithoutDetaching([$track->id]);
        $user->recentlyPlayedTracks()->attach($track->id, ['played_at' => now()]);

        $this->assertDatabaseCount('user_favorite_tracks', 1);
        $this->assertDatabaseCount('recently_played_tracks', 1);

        $user->delete();

        $this->assertDatabaseCount('user_favorite_tracks', 0);
        $this->assertDatabaseCount('recently_played_tracks', 0);
        $this->assertDatabaseMissing('tracks', ['id' => $track->id]);
    }

    public function test_playlist_visibility_validation_rejects_unknown_values(): void
    {
        $user = User::factory()->create();
        $playlist = Playlist::factory()->for($user)->create();

        $this->actingAs($user, 'sanctum')
            ->putJson('/api/playlists/'.$playlist->id, ['visibility' => 'unlisted'])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['visibility']);
    }
}
