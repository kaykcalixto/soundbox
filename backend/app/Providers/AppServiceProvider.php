<?php

namespace App\Providers;

use App\Models\Playlist;
use App\Models\Track;
use App\Policies\PlaylistPolicy;
use App\Policies\TrackPolicy;
use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\ServiceProvider;
use Illuminate\Support\Facades\Gate;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        Gate::policy(Playlist::class, PlaylistPolicy::class);
        Gate::policy(Track::class, TrackPolicy::class);

        RateLimiter::for('api', function (Request $request): Limit {
            $key = $request->user()?->getAuthIdentifier() ?? $request->ip();

            return Limit::perMinute((int) config('api.rate_limit_per_minute', 60))
                ->by((string) $key);
        });

        RateLimiter::for('played', function (Request $request): Limit {
            $key = $request->user()?->getAuthIdentifier() ?? $request->ip();

            return Limit::perMinute((int) config('api.played_rate_limit_per_minute', 30))
                ->by('played:'.(string) $key);
        });
    }
}
