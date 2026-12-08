<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('recently_played_tracks', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->foreignId('track_id')->constrained()->cascadeOnDelete();
            $table->timestamp('played_at')->useCurrent();
            $table->timestamps();
            $table->index(['user_id', 'played_at']);
            $table->index(['track_id', 'played_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('recently_played_tracks');
    }
};
