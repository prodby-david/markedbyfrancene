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
        Schema::create('reviews', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('booking_id')->unique()->constrained('bookings');
            $table->foreignUuid('user_id')->constrained('users');
            $table->foreignUuid('service_id')->constrained('services');
            $table->smallInteger('rating');
            $table->text('comment');
            $table->boolean('is_published')->default(false);
            $table->timestampTz('moderated_at')->nullable();
            $table->timestampsTz();

            $table->index(['service_id', 'is_published']);
            $table->index('user_id');
        });

        if (DB::getDriverName() === 'pgsql') {
            DB::statement('ALTER TABLE reviews ADD CONSTRAINT reviews_rating_check CHECK (rating BETWEEN 1 AND 5)');
            DB::statement('CREATE INDEX idx_reviews_published ON reviews (is_published, created_at DESC)');
        } else {
            Schema::table('reviews', function (Blueprint $table) {
                $table->index(['is_published', 'created_at'], 'idx_reviews_published');
            });
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('reviews');
    }
};
