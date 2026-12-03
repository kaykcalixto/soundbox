<?php

namespace Tests\Feature;

use App\Models\Playlist;
use App\Models\Track;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class ApiTaskFourTest extends TestCase
{
    use RefreshDatabase;

    public function test_registration_and_login_return_sanctum_tokens(): void
    {
        $payload = [
            'name' => 'Ada Lovelace',
            'email' => 'ada@example.test',
            'password' => 'password123',
            'password_confirmation' => 'password123',
        ];

        $this->postJson('/api/register', $payload)
            ->assertCreated()
            ->assertJsonStructure(['user' => ['id', 'name', 'email'], 'token']);

        $this->postJson('/api/login', [
            'email' => $payload['email'],
            'password' => $payload['password'],
        ])->assertOk()->assertJsonStructure(['user', 'token']);
    }

    public function test_protected_endpoints_require_authentication(): void
    {
        $this->getJson('/api/user')->assertUnauthorized();
        $this->getJson('/api/tracks')->assertUnauthorized();
        $this->getJson('/api/playlists')->assertUnauthorized();
    }

    public function test_invalid_login_and_registration_payloads_are_rejected(): void
    {
        $user = User::factory()->create(['email' => 'existing@example.test']);

        $this->postJson('/api/register', [
            'name' => '',
            'email' => $user->email,
            'password' => 'short',
        ])->assertUnprocessable()->assertJsonValidationErrors(['name', 'email', 'password']);

        $this->postJson('/api/login', [
            'email' => $user->email,
            'password' => 'wrong-password',
        ])->assertUnauthorized();
    }

    public function test_track_upload_is_persisted_and_replacement_removes_old_files(): void
    {
        Storage::fake('public');
        $user = User::factory()->create();
        $this->actingAs($user, 'sanctum');

        $this->post('/api/tracks', $this->trackPayload('original.mp3'))
            ->assertCreated()
            ->assertJsonPath('data.title', 'Test track');

        $track = Track::query()->sole();
        $oldAudio = $track->audio_path;
        Storage::disk('public')->assertExists($oldAudio);

        $this->post('/api/tracks/'.$track->id, array_merge(
            $this->trackPayload('replacement.mp3'),
            ['_method' => 'PUT', 'title' => 'Updated track'],
        ))->assertOk();

        $track->refresh();
        Storage::disk('public')->assertMissing($oldAudio);
        Storage::disk('public')->assertExists($track->audio_path);
        $this->assertNotSame($oldAudio, $track->audio_path);
    }

    public function test_track_validation_does_not_create_database_rows_or_files(): void
    {
        Storage::fake('public');
        $user = User::factory()->create();

        $this->actingAs($user, 'sanctum')
            ->post('/api/tracks', [
                'title' => 'Invalid track',
                'artist' => 'Artist',
                'audio' => UploadedFile::fake()->create('document.pdf', 10, 'application/pdf'),
            ])->assertUnprocessable();

        $this->assertDatabaseCount('tracks', 0);
        Storage::disk('public')->assertDirectoryEmpty('tracks');
    }

    public function test_track_and_playlist_ownership_returns_forbidden(): void
    {
        $owner = User::factory()->create();
        $other = User::factory()->create();
        $track = Track::factory()->for($owner)->create();
        $playlist = Playlist::factory()->for($owner)->create();

        $this->actingAs($other, 'sanctum');

        $this->getJson('/api/tracks/'.$track->id)->assertForbidden();
        $this->putJson('/api/tracks/'.$track->id, ['title' => 'Intrusion'])->assertForbidden();
        $this->deleteJson('/api/tracks/'.$track->id)->assertForbidden();
        $this->getJson('/api/playlists/'.$playlist->id)->assertForbidden();
        $this->deleteJson('/api/playlists/'.$playlist->id)->assertForbidden();
    }

    public function test_playlist_track_management_is_ordered_and_rejects_duplicates(): void
    {
        $user = User::factory()->create();
        $playlist = Playlist::factory()->for($user)->create();
        $first = Track::factory()->for($user)->create();
        $second = Track::factory()->for($user)->create();

        $this->actingAs($user, 'sanctum');

        $this->putJson('/api/playlists/'.$playlist->id.'/tracks', [
            'track_ids' => [$second->id, $first->id],
        ])->assertOk();

        $this->assertSame([$second->id, $first->id], $playlist->fresh()->tracks->modelKeys());

        $this->postJson('/api/playlists/'.$playlist->id.'/tracks/'.$first->id)
            ->assertUnprocessable();

        $this->putJson('/api/playlists/'.$playlist->id.'/tracks', [
            'track_ids' => [$first->id, $first->id],
        ])->assertUnprocessable()->assertJsonValidationErrors(['track_ids.1']);
    }

    public function test_playlist_cannot_attach_a_track_owned_by_another_user(): void
    {
        $user = User::factory()->create();
        $other = User::factory()->create();
        $playlist = Playlist::factory()->for($user)->create();
        $track = Track::factory()->for($other)->create();

        $this->actingAs($user, 'sanctum')
            ->putJson('/api/playlists/'.$playlist->id.'/tracks', ['track_ids' => [$track->id]])
            ->assertUnprocessable();

        $this->assertDatabaseCount('playlist_track', 0);
    }

    /** @param array<string, mixed> $overrides */
    private function trackPayload(string $filename, array $overrides = []): array
    {
        return array_merge([
            'title' => 'Test track',
            'artist' => 'Test artist',
            'album' => 'Test album',
            'duration' => 180,
            'audio' => UploadedFile::fake()->create($filename, 100, 'audio/mpeg'),
        ], $overrides);
    }
}
