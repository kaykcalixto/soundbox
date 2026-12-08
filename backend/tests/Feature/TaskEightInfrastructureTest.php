<?php

namespace Tests\Feature;

use App\Models\Track;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\RateLimiter;
use Tests\TestCase;

class TaskEightInfrastructureTest extends TestCase
{
    use RefreshDatabase;

    public function test_postgresql_is_the_default_runtime_database_and_tests_can_override_it(): void
    {
        self::assertSame('sqlite', config('database.default'));
        self::assertSame('pgsql', config('database.connections.pgsql.driver'));
    }

    public function test_cors_configuration_is_driven_by_environment_values(): void
    {
        config()->set('cors.allowed_origins', ['http://localhost:5173']);
        config()->set('cors.exposed_headers', ['Accept-Ranges', 'Content-Length', 'Content-Range']);

        $this->withHeader('Origin', 'http://localhost:5173')
            ->options('/api/login', [
                'Access-Control-Request-Method' => 'POST',
                'Access-Control-Request-Headers' => 'Content-Type, Authorization',
            ])
            ->assertOk()
            ->assertHeader('Access-Control-Allow-Origin', 'http://localhost:5173');

        self::assertContains('Accept-Ranges', config('cors.exposed_headers'));
    }

    public function test_api_rate_limiter_is_registered(): void
    {
        $limiter = RateLimiter::limiter('api');

        self::assertNotNull($limiter);
    }

    public function test_api_validation_errors_have_the_documented_json_shape(): void
    {
        $response = $this->postJson('/api/login', []);

        $response->assertStatus(422)
            ->assertJsonStructure([
                'message',
                'errors' => ['email', 'password'],
            ]);
    }

    public function test_paginated_api_resources_keep_the_data_links_and_meta_envelope(): void
    {
        $user = User::factory()->create();
        Track::factory()->for($user)->create();

        $response = $this->actingAs($user, 'sanctum')->getJson('/api/tracks');

        $response->assertOk()
            ->assertJsonStructure([
                'data',
                'links' => ['first', 'last', 'prev', 'next'],
                'meta' => ['current_page', 'last_page', 'per_page', 'total'],
            ]);
    }

    public function test_api_rate_limit_returns_json_429_after_the_configured_limit(): void
    {
        config()->set('api.rate_limit_per_minute', 1);
        $user = User::factory()->create();

        $this->actingAs($user, 'sanctum')->getJson('/api/user')->assertOk();

        $this->actingAs($user, 'sanctum')->getJson('/api/user')
            ->assertStatus(429)
            ->assertJson(['message' => 'Too Many Attempts.']);
    }
}
