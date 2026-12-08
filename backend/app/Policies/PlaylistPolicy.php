<?php

namespace App\Policies;

use App\Models\Playlist;
use App\Models\User;

class PlaylistPolicy
{
    public function view(User $user, Playlist $playlist): bool { return $user->is($playlist->user); }
    public function viewPublic(?User $user, Playlist $playlist): bool { return $playlist->visibility === 'public'; }
    public function update(User $user, Playlist $playlist): bool { return $user->is($playlist->user); }
    public function delete(User $user, Playlist $playlist): bool { return $user->is($playlist->user); }
}
