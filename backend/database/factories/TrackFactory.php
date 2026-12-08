<?php

namespace Database\Factories;

use App\Models\Track;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/** @extends Factory<Track> */
class TrackFactory extends Factory
{
    protected $model = Track::class;

    public function definition(): array
    {
        return [
            'user_id' => User::factory(),
            'title' => fake()->sentence(3),
            'artist' => fake()->name(),
            'album' => fake()->optional()->words(2, true),
            'genre' => fake()->optional()->randomElement(['rock', 'jazz', 'pop', 'electronic']),
            'duration' => fake()->optional()->numberBetween(1, 600),
            'audio_path' => 'tracks/'.fake()->uuid().'.mp3',
            'cover_path' => fake()->optional()->passthrough('covers/'.fake()->uuid().'.jpg'),
        ];
    }
}
