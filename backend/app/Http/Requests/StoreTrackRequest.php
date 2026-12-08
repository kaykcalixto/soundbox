<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreTrackRequest extends FormRequest
{
    public function authorize(): bool { return true; }

    public function rules(): array
    {
        return ['title' => ['required', 'string', 'max:255'], 'artist' => ['required', 'string', 'max:255'], 'album' => ['nullable', 'string', 'max:255'], 'genre' => ['nullable', 'string', 'max:100'], 'duration' => ['nullable', 'integer', 'min:0'], 'audio' => ['required', 'file', 'mimetypes:audio/mpeg,audio/wav,audio/x-wav,audio/ogg,audio/mp4,audio/x-m4a', 'max:51200'], 'cover' => ['nullable', 'image', 'max:10240'], 'cover_seed' => ['nullable', 'string', 'max:128'], 'generated_cover' => ['nullable', 'string', 'max:200000']];
    }
}
