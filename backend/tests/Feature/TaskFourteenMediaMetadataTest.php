<?php

namespace Tests\Feature;

use App\Models\Track;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class TaskFourteenMediaMetadataTest extends TestCase
{
    use RefreshDatabase;

    public function test_track_upload_accepts_generated_cover_metadata_without_a_cover_file(): void
    {
        Storage::fake('public');
        $user = User::factory()->create();

        $response = $this->actingAs($user, 'sanctum')->post('/api/tracks', [
            'title' => 'Generated cover track',
            'artist' => 'Artist',
            'audio' => UploadedFile::fake()->create('track.mp3', 100, 'audio/mpeg'),
            'cover_seed' => 'artist|album|title',
            'generated_cover' => 'data:image/svg+xml;base64,generated',
        ]);

        $response->assertCreated()
            ->assertJsonPath('data.cover_seed', 'artist|album|title')
            ->assertJsonPath('data.generated_cover', 'data:image/svg+xml;base64,generated')
            ->assertJsonPath('data.cover_url', 'data:image/svg+xml;base64,generated');
    }

    public function test_uploaded_cover_has_priority_over_generated_cover(): void
    {
        Storage::fake('public');
        $user = User::factory()->create();

        $response = $this->actingAs($user, 'sanctum')->post('/api/tracks', [
            'title' => 'Real cover track',
            'artist' => 'Artist',
            'audio' => UploadedFile::fake()->create('track.mp3', 100, 'audio/mpeg'),
            'cover' => UploadedFile::fake()->createWithContent(
                'cover.jpg',
                base64_decode('/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAP//////////////////////////////////////////////////////////////////////////////////////2wBDAf//////////////////////////////////////////////////////////////////////////////////////wAARCAABAAEDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAX/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/9oADAMBAAIQAxAAAAH/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/9oACAEBAAEFAqf/xAAUEQEAAAAAAAAAAAAAAAAAAAAA/9oACAEDAQE/AX//xAAUEQEAAAAAAAAAAAAAAAAAAAAA/9oACAECAQE/AX//xAAUEAEAAAAAAAAAAAAAAAAAAAAA/9oACAEBAAY/Aqf/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/9oACAEBAAE/Iqf/2gAMAwEAAgADAAAAEP/EABQRAQAAAAAAAAAAAAAAAAAAABD/2gAIAQMBAT8QH//EABQRAQAAAAAAAAAAAAAAAAAAABD/2gAIAQIBAT8QH//EABQQAQAAAAAAAAAAAAAAAAAAABD/2gAIAQEAAT8QH//Z'),
                'image/jpeg',
            ),
            'cover_seed' => 'fallback-seed',
            'generated_cover' => 'data:image/svg+xml;base64,fallback',
        ]);

        $track = Track::query()->sole();
        $response->assertCreated()
            ->assertJsonPath('data.cover_url', Storage::disk('public')->url($track->cover_path))
            ->assertJsonPath('data.generated_cover', 'data:image/svg+xml;base64,fallback');
        Storage::disk('public')->assertExists($track->cover_path);
    }
}
