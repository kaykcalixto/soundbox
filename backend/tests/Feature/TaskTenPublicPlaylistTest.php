<?php

namespace Tests\Feature;

use App\Models\Playlist;
use App\Models\Track;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class TaskTenPublicPlaylistTest extends TestCase
{
    use RefreshDatabase;

    public function test_public_playlist_is_available_without_authentication_and_is_sanitized(): void
    {
        $owner = User::factory()->create(['email' => 'owner@example.test']);
        $playlist = Playlist::factory()->for($owner)->create(['visibility' => 'public']);
        $track = Track::factory()->for($owner)->create();
        $playlist->tracks()->attach($track, ['position' => 0]);

        $this->getJson('/api/public/playlists/'.$playlist->slug)
            ->assertOk()
            ->assertJsonPath('data.name', $playlist->name)
            ->assertJsonPath('data.owner.name', $owner->name)
            ->assertJsonPath('data.tracks.0.id', $track->id)
            ->assertJsonMissingPath('data.owner.email')
            ->assertJsonMissingPath('data.tracks.0.owner')
            ->assertJsonMissingPath('data.tracks.0.audio_path');
    }

    public function test_private_or_unknown_public_playlist_returns_not_found(): void
    {
        $playlist = Playlist::factory()->create(['visibility' => 'private']);

        $this->getJson('/api/public/playlists/'.$playlist->slug)->assertNotFound();
        $this->getJson('/api/public/playlists/slug-that-does-not-exist')->assertNotFound();
    }

    public function test_owner_can_change_visibility_and_regenerate_link(): void
    {
        $owner = User::factory()->create();
        $playlist = Playlist::factory()->for($owner)->create();
        $oldSlug = $playlist->slug;

        $this->actingAs($owner, 'sanctum')
            ->patchJson('/api/playlists/'.$playlist->id.'/sharing', ['visibility' => 'public'])
            ->assertOk()
            ->assertJsonPath('data.visibility', 'public')
            ->assertJsonPath('data.public_url', url('/playlist/'.$oldSlug));

        $response = $this->actingAs($owner, 'sanctum')
            ->postJson('/api/playlists/'.$playlist->id.'/regenerate-link')
            ->assertOk();
        $newSlug = $response->json('data.slug');

        $this->assertNotSame($oldSlug, $newSlug);
        $this->getJson('/api/public/playlists/'.$oldSlug)->assertNotFound();
        $this->getJson('/api/public/playlists/'.$newSlug)->assertOk();
    }

    public function test_non_owner_cannot_change_or_regenerate_sharing(): void
    {
        $owner = User::factory()->create();
        $other = User::factory()->create();
        $playlist = Playlist::factory()->for($owner)->create();

        $this->patchJson('/api/playlists/'.$playlist->id.'/sharing', ['visibility' => 'public'])
            ->assertUnauthorized();

        $this->actingAs($other, 'sanctum')
            ->patchJson('/api/playlists/'.$playlist->id.'/sharing', ['visibility' => 'public'])
            ->assertForbidden();

        $this->actingAs($other, 'sanctum')
            ->postJson('/api/playlists/'.$playlist->id.'/regenerate-link')
            ->assertForbidden();
    }
}
