<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use Illuminate\Support\Facades\Storage;

class TrackResource extends JsonResource
{
    /** @return array<string, mixed> */
    public function toArray(Request $request): array
    {
        $disk = Storage::disk('public');

        return [
            'id' => $this->id,
            'title' => $this->title,
            'artist' => $this->artist,
            'album' => $this->album,
            'genre' => $this->genre,
            'duration' => $this->duration,
            'audio_url' => $disk->url($this->audio_path),
            'cover_url' => $this->cover_path ? $disk->url($this->cover_path) : $this->generated_cover,
            'cover_seed' => $this->cover_seed,
            'generated_cover' => $this->generated_cover,
            'is_favorite' => $this->when($request->user(), function () use ($request): bool {
                return $this->relationLoaded('favoritedBy')
                    ? $this->favoritedBy->contains('id', $request->user()->getKey())
                    : $request->user()->favoriteTracks()->whereKey($this->getKey())->exists();
            }),
            'created_at' => $this->created_at,
            'updated_at' => $this->updated_at,
            'owner' => $this->whenLoaded('user', fn () => [
                'id' => $this->user->id,
                'name' => $this->user->name,
            ]),
        ];
    }
}
