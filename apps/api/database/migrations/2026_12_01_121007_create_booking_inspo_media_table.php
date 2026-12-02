<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('booking_inspo_media', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('booking_id')->constrained('bookings')->cascadeOnDelete();
            $table->string('object_key', 500);
            $table->string('mime_type', 100);
            $table->integer('file_size_bytes');
            $table->string('caption', 255)->nullable();
            $table->timestampsTz();

            $table->index('booking_id');
        });

        if (DB::getDriverName() === 'pgsql') {
            DB::statement('ALTER TABLE booking_inspo_media ADD CONSTRAINT booking_inspo_media_file_size_check CHECK (file_size_bytes > 0)');
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('booking_inspo_media');
    }
};
