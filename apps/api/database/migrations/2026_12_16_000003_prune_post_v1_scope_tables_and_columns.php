<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::dropIfExists('reviews');
        Schema::dropIfExists('portfolio_items');

        $isPgsql = DB::getDriverName() === 'pgsql';

        if ($isPgsql) {
            DB::statement('ALTER TABLE bookings DROP CONSTRAINT IF EXISTS bookings_amounts_check');
            DB::statement('ALTER TABLE bookings DROP CONSTRAINT IF EXISTS bookings_travel_fee_meta_check');
        }

        $columnsToDrop = array_values(array_filter([
            'reschedule_count',
            'travel_fee_proof_key',
            'travel_fee_proof_mime_type',
            'travel_fee_proof_size_bytes',
        ], static fn (string $column): bool => Schema::hasColumn('bookings', $column)));

        if ($columnsToDrop !== []) {
            Schema::table('bookings', function (Blueprint $table) use ($columnsToDrop): void {
                $table->dropColumn($columnsToDrop);
            });
        }

        if ($isPgsql) {
            DB::statement('ALTER TABLE bookings ADD CONSTRAINT bookings_amounts_check CHECK (total_duration_minutes > 0 AND base_price_centavos >= 0 AND addons_total_centavos >= 0 AND travel_fee_centavos >= 0 AND total_centavos >= 0 AND deposit_required_centavos >= 0)');
            DB::statement('ALTER TABLE bookings ADD CONSTRAINT bookings_travel_fee_meta_check CHECK (estimated_one_way_fare_centavos IS NULL OR estimated_one_way_fare_centavos >= 0)');
        }
    }

    public function down(): void
    {
        $isPgsql = DB::getDriverName() === 'pgsql';

        if ($isPgsql) {
            DB::statement('ALTER TABLE bookings DROP CONSTRAINT IF EXISTS bookings_amounts_check');
            DB::statement('ALTER TABLE bookings DROP CONSTRAINT IF EXISTS bookings_travel_fee_meta_check');
        }

        Schema::table('bookings', function (Blueprint $table): void {
            if (! Schema::hasColumn('bookings', 'reschedule_count')) {
                $table->smallInteger('reschedule_count')->default(0)->after('hold_expires_at');
            }
            if (! Schema::hasColumn('bookings', 'travel_fee_proof_key')) {
                $table->string('travel_fee_proof_key', 500)->nullable()->after('travel_fee_centavos');
            }
            if (! Schema::hasColumn('bookings', 'travel_fee_proof_mime_type')) {
                $table->string('travel_fee_proof_mime_type', 64)->nullable()->after('travel_fee_proof_key');
            }
            if (! Schema::hasColumn('bookings', 'travel_fee_proof_size_bytes')) {
                $table->integer('travel_fee_proof_size_bytes')->nullable()->after('travel_fee_proof_mime_type');
            }
        });

        if ($isPgsql) {
            DB::statement('ALTER TABLE bookings ADD CONSTRAINT bookings_amounts_check CHECK (total_duration_minutes > 0 AND base_price_centavos >= 0 AND addons_total_centavos >= 0 AND travel_fee_centavos >= 0 AND total_centavos >= 0 AND deposit_required_centavos >= 0 AND reschedule_count >= 0)');
            DB::statement('ALTER TABLE bookings ADD CONSTRAINT bookings_travel_fee_meta_check CHECK ((estimated_one_way_fare_centavos IS NULL OR estimated_one_way_fare_centavos >= 0) AND (travel_fee_proof_size_bytes IS NULL OR travel_fee_proof_size_bytes > 0))');
        }

        if (! Schema::hasTable('portfolio_items')) {
            Schema::create('portfolio_items', function (Blueprint $table): void {
                $table->uuid('id')->primary();
                $table->foreignUuid('service_id')->nullable()->constrained('services')->nullOnDelete();
                $table->string('title', 140);
                $table->string('category', 60);
                $table->text('caption')->nullable();
                $table->string('object_key', 500);
                $table->string('public_url', 600);
                $table->integer('sort_order')->default(0);
                $table->boolean('is_published')->default(true);
                $table->timestampsTz();

                $table->index(['is_published', 'sort_order']);
                $table->index('service_id');
                $table->index(['is_published', 'category', 'sort_order'], 'idx_portfolio_published_category_sort');
            });
        }

        if (! Schema::hasTable('reviews')) {
            Schema::create('reviews', function (Blueprint $table): void {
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

            if ($isPgsql) {
                DB::statement('ALTER TABLE reviews ADD CONSTRAINT reviews_rating_check CHECK (rating BETWEEN 1 AND 5)');
                DB::statement('CREATE INDEX idx_reviews_published ON reviews (is_published, created_at DESC)');
                DB::statement('CREATE INDEX IF NOT EXISTS idx_reviews_created_at ON reviews (created_at DESC)');
            } else {
                Schema::table('reviews', function (Blueprint $table): void {
                    $table->index(['is_published', 'created_at'], 'idx_reviews_published');
                    $table->index('created_at', 'idx_reviews_created_at');
                });
            }
        }
    }
};
