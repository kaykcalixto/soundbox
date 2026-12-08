<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('tracks', function (Blueprint $table): void {
            $table->string('cover_seed', 128)->nullable()->after('cover_path');
            $table->text('generated_cover')->nullable()->after('cover_seed');
        });
    }

    public function down(): void
    {
        Schema::table('tracks', function (Blueprint $table): void {
            $table->dropColumn(['cover_seed', 'generated_cover']);
        });
    }
};
