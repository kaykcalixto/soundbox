<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('tracks', function (Blueprint $table): void {
            $table->string('genre', 100)->nullable()->after('album');
            $table->index(['genre', 'created_at']);
        });
    }

    public function down(): void
    {
        Schema::table('tracks', function (Blueprint $table): void {
            $table->dropIndex('tracks_genre_created_at_index');
            $table->dropColumn('genre');
        });
    }
};
