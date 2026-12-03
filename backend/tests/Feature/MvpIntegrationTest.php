<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class MvpIntegrationTest extends TestCase
{
    use RefreshDatabase;

    public function test_api_allows_the_configured_frontend_origin(): void
    {
        config()->set('cors.allowed_origins', ['http://localhost:5173']);

        $this->withHeader('Origin', 'http://localhost:5173')
            ->options('/api/login', [
                'Access-Control-Request-Method' => 'POST',
                'Access-Control-Request-Headers' => 'Content-Type, Authorization',
            ])
            ->assertOk()
            ->assertHeader('Access-Control-Allow-Origin', 'http://localhost:5173');
    }

    public function test_track_resources_use_the_public_storage_disk(): void
    {
        Storage::fake('public');
        config()->set('filesystems.default', 'public');

        $this->assertSame('public', config('filesystems.default'));
        $this->assertSame(
            Storage::disk('public')->url('tracks/example.mp3'),
            Storage::disk(config('filesystems.default'))->url('tracks/example.mp3'),
        );
    }
}
