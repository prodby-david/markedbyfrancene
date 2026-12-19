<?php

use App\Enums\ServiceCategory;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        $isPgsql = DB::getDriverName() === 'pgsql';

        if ($isPgsql) {
            DB::statement('ALTER TABLE services DROP CONSTRAINT IF EXISTS services_deposit_centavos_check');
        }

        if (Schema::hasColumn('services', 'deposit_centavos')) {
            Schema::table('services', function (Blueprint $table): void {
                $table->dropColumn('deposit_centavos');
            });
        }

        if ($isPgsql) {
            $categories = implode("', '", array_map(
                static fn (ServiceCategory $case): string => $case->value,
                ServiceCategory::cases(),
            ));

            DB::statement("ALTER TABLE services ADD CONSTRAINT services_category_check CHECK (category IN ('{$categories}'))");
            DB::statement('ALTER TABLE bookings ALTER COLUMN travel_fee_proof_key TYPE VARCHAR(500)');
            DB::statement('ALTER TABLE bookings ADD CONSTRAINT bookings_occupied_bounds_check CHECK (occupied_start_at <= start_at AND occupied_end_at >= end_at)');
        }

        DB::statement('UPDATE users SET email = LOWER(email) WHERE email <> LOWER(email)');

        if ($isPgsql) {
            DB::statement('CREATE UNIQUE INDEX IF NOT EXISTS idx_users_email_lower ON users (LOWER(email))');
            DB::statement('CREATE INDEX IF NOT EXISTS idx_bookings_start_at ON bookings (start_at DESC)');
            DB::statement('CREATE INDEX IF NOT EXISTS idx_reviews_created_at ON reviews (created_at DESC)');
        } else {
            Schema::table('bookings', function (Blueprint $table): void {
                $table->index('start_at', 'idx_bookings_start_at');
            });
            Schema::table('reviews', function (Blueprint $table): void {
                $table->index('created_at', 'idx_reviews_created_at');
            });
        }

        Schema::table('deposit_proofs', function (Blueprint $table): void {
            $table->unique('object_key', 'deposit_proofs_object_key_unique');
        });

        Schema::table('booking_inspo_media', function (Blueprint $table): void {
            $table->unique('object_key', 'booking_inspo_media_object_key_unique');
        });

        Schema::table('portfolio_items', function (Blueprint $table): void {
            $table->index(['is_published', 'category', 'sort_order'], 'idx_portfolio_published_category_sort');
        });
    }

    public function down(): void
    {
        $isPgsql = DB::getDriverName() === 'pgsql';

        Schema::table('portfolio_items', function (Blueprint $table): void {
            $table->dropIndex('idx_portfolio_published_category_sort');
        });

        Schema::table('booking_inspo_media', function (Blueprint $table): void {
            $table->dropUnique('booking_inspo_media_object_key_unique');
        });

        Schema::table('deposit_proofs', function (Blueprint $table): void {
            $table->dropUnique('deposit_proofs_object_key_unique');
        });

        if ($isPgsql) {
            DB::statement('DROP INDEX IF EXISTS idx_reviews_created_at');
            DB::statement('DROP INDEX IF EXISTS idx_bookings_start_at');
            DB::statement('DROP INDEX IF EXISTS idx_users_email_lower');
            DB::statement('ALTER TABLE bookings DROP CONSTRAINT IF EXISTS bookings_occupied_bounds_check');
            DB::statement('ALTER TABLE bookings ALTER COLUMN travel_fee_proof_key TYPE VARCHAR(255)');
            DB::statement('ALTER TABLE services DROP CONSTRAINT IF EXISTS services_category_check');
        } else {
            Schema::table('reviews', function (Blueprint $table): void {
                $table->dropIndex('idx_reviews_created_at');
            });
            Schema::table('bookings', function (Blueprint $table): void {
                $table->dropIndex('idx_bookings_start_at');
            });
        }

        if (! Schema::hasColumn('services', 'deposit_centavos')) {
            Schema::table('services', function (Blueprint $table): void {
                $table->integer('deposit_centavos')->default(0)->after('base_price_centavos');
            });
            DB::statement('UPDATE services SET deposit_centavos = (base_price_centavos + 1) / 2');
        }

        if ($isPgsql) {
            DB::statement('ALTER TABLE services ADD CONSTRAINT services_deposit_centavos_check CHECK (deposit_centavos >= 0)');
        }
    }
};
