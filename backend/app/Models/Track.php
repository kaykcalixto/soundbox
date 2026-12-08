<?php

namespace App\Models;

use Database\Factories\TrackFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

#[Fillable(['user_id', 'title', 'artist', 'album', 'genre', 'duration', 'audio_path', 'cover_path', 'cover_seed', 'generated_cover'])]
class Track extends Model
{
    /** @use HasFactory<TrackFactory> */
    use HasFactory;

    /** @return BelongsTo<User, $this> */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /** @return BelongsToMany<Playlist, $this> */
    public function playlists(): BelongsToMany
    {
        return $this->belongsToMany(Playlist::class)
            ->withPivot('position')
            ->withTimestamps()
            ->orderByPivot('position');
    }

    /** @return BelongsToMany<User, $this> */
    public function favoritedBy(): BelongsToMany
    {
        return $this->belongsToMany(User::class, 'user_favorite_tracks')->withTimestamps();
    }

    /** @return BelongsToMany<User, $this> */
    public function recentlyPlayedBy(): BelongsToMany
    {
        return $this->belongsToMany(User::class, 'recently_played_tracks')
            ->withPivot('played_at')
            ->withTimestamps();
    }

    protected function casts(): array
    {
        return ['duration' => 'integer'];
    }
}
