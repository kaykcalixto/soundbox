<?php

namespace App\Http\Requests;

class UpdatePlaylistRequest extends StorePlaylistRequest
{
    public function rules(): array
    {
        return ['name' => ['sometimes', 'string', 'max:255'], 'description' => ['nullable', 'string', 'max:5000']];
    }
}
