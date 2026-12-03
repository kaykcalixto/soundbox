<?php

namespace App\Http\Requests;

class UpdateTrackRequest extends StoreTrackRequest
{
    public function rules(): array
    {
        return ['title' => ['sometimes', 'string', 'max:255'], 'artist' => ['sometimes', 'string', 'max:255'], 'album' => ['sometimes', 'nullable', 'string', 'max:255'], 'duration' => ['sometimes', 'nullable', 'integer', 'min:0'], 'audio' => ['sometimes', 'file', 'mimetypes:audio/mpeg,audio/wav,audio/x-wav,audio/ogg,audio/mp4,audio/x-m4a', 'max:51200'], 'cover' => ['sometimes', 'nullable', 'image', 'max:10240']];
    }
}
