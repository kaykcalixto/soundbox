<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class SyncPlaylistTracksRequest extends FormRequest
{
    public function authorize(): bool { return true; }

    public function rules(): array
    {
        return ['track_ids' => ['required', 'array', 'distinct'], 'track_ids.*' => ['integer', 'exists:tracks,id']];
    }
}
