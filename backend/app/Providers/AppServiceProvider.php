<?php

namespace App\Providers;

use App\Models\Playlist;
use App\Models\Track;
use App\Policies\PlaylistPolicy;
use App\Policies\TrackPolicy;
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
    }
}
