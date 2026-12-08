<?php

namespace Tests\Feature;

use App\Models\Track;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class TaskElevenFavoritesHistoryTest extends TestCase
{
    use RefreshDatabase;

    public function test_favorite_operations_are_idempotent_and_isolated_between_users(): void
    {
        $owner = User::factory()->create();
        $other = User::factory()->create();
        $track = Track::factory()->for($owner)->create();

        $this->actingAs($owner, 'sanctum')->postJson('/api/tracks/'.$track->id.'/favorite')->assertOk()->assertJsonPath('data.is_favorite', true);
        $this->actingAs($owner, 'sanctum')->postJson('/api/tracks/'.$track->id.'/favorite')->assertOk();
        $this->assertDatabaseCount('user_favorite_tracks', 1);

        $this->actingAs($other, 'sanctum')->getJson('/api/favorites')->assertOk()->assertJsonCount(0, 'data');
        $this->actingAs($other, 'sanctum')->postJson('/api/tracks/'.$track->id.'/favorite')->assertForbidden();

        $this->actingAs($owner, 'sanctum')->deleteJson('/api/tracks/'.$track->id.'/favorite')->assertOk()->assertJsonPath('data.is_favorite', false);
        $this->actingAs($owner, 'sanctum')->deleteJson('/api/tracks/'.$track->id.'/favorite')->assertOk();
        $this->assertDatabaseCount('user_favorite_tracks', 0);
    }

    public function test_favorites_are_paginated_and_resource_exposes_favorite_state(): void
    {
        $user = User::factory()->create();
        $tracks = Track::factory()->count(2)->for($user)->create();
        $user->favoriteTracks()->sync($tracks->pluck('id'));

        $this->actingAs($user, 'sanctum')
            ->getJson('/api/favorites')
            ->assertOk()
            ->assertJsonPath('meta.total', 2)
            ->assertJsonPath('data.0.is_favorite', true)
            ->assertJsonMissingPath('data.0.owner.email');
    }

    public function test_played_track_is_deduplicated_ordered_and_retained_to_fifty(): void
    {
        config(['api.rate_limit_per_minute' => 200, 'api.played_rate_limit_per_minute' => 200]);
        $user = User::factory()->create();
        $tracks = Track::factory()->count(51)->for($user)->create();

        foreach ($tracks as $track) {
            $this->actingAs($user, 'sanctum')->postJson('/api/tracks/'.$track->id.'/played')->assertStatus(202);
        }

        $this->assertDatabaseCount('recently_played_tracks', 50);
        $first = $tracks->first();
        $this->actingAs($user, 'sanctum')->postJson('/api/tracks/'.$first->id.'/played')->assertStatus(202);
        $this->assertDatabaseCount('recently_played_tracks', 50);
        $this->assertDatabaseHas('recently_played_tracks', ['user_id' => $user->id, 'track_id' => $first->id]);

        $response = $this->actingAs($user, 'sanctum')->getJson('/api/recently-played')->assertOk();
        $this->assertSame($first->id, $response->json('data.0.id'));
        $this->assertNotNull($response->json('meta.total'));
    }

    public function test_played_track_requires_track_access_and_history_is_isolated(): void
    {
        $owner = User::factory()->create();
        $other = User::factory()->create();
        $track = Track::factory()->for($owner)->create();

        $this->actingAs($other, 'sanctum')->postJson('/api/tracks/'.$track->id.'/played')->assertForbidden();
        $this->actingAs($other, 'sanctum')->getJson('/api/recently-played')->assertOk()->assertJsonCount(0, 'data');
        $this->assertDatabaseCount('recently_played_tracks', 0);
    }
}
