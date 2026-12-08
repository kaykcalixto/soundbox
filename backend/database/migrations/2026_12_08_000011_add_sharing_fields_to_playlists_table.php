<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Str;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('playlists', function (Blueprint $table): void {
            $table->string('slug', 64)->nullable()->unique()->after('description');
            $table->string('visibility', 20)->default('private')->index()->after('slug');
            $table->timestamp('published_at')->nullable()->after('visibility');
        });

        DB::table('playlists')->whereNull('slug')->orderBy('id')->each(function (object $playlist): void {
            DB::table('playlists')->where('id', $playlist->id)->update(['slug' => Str::lower(Str::random(32))]);
        });
    }

    public function down(): void
    {
        Schema::table('playlists', function (Blueprint $table): void {
            $table->dropColumn(['slug', 'visibility', 'published_at']);
        });
    }
};
