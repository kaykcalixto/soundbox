<?php

namespace App\Http\Requests;

class UpdatePlaylistRequest extends StorePlaylistRequest
{
    public function rules(): array
    {
        return ['name' => ['sometimes', 'string', 'max:255'], 'description' => ['sometimes', 'nullable', 'string', 'max:5000'], 'visibility' => ['sometimes', 'string', 'in:private,public']];
    }
}
