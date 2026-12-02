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
        if (DB::getDriverName() === 'pgsql') {
            DB::statement('CREATE EXTENSION IF NOT EXISTS btree_gist');
        }

        Schema::create('bookings', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->string('reference_code', 20)->unique();
            $table->foreignUuid('user_id')->constrained('users');
            $table->foreignUuid('service_id')->constrained('services');
            $table->string('service_name_snapshot', 120);
            $table->text('service_address');
            $table->text('client_notes')->nullable();
            $table->timestampTz('start_at');
            $table->timestampTz('end_at');
            $table->timestampTz('occupied_start_at');
            $table->timestampTz('occupied_end_at');
            $table->integer('total_duration_minutes');
            $table->integer('base_price_centavos');
            $table->integer('addons_total_centavos');
            $table->integer('travel_fee_centavos')->default(0);
            $table->integer('total_centavos');
            $table->integer('deposit_required_centavos');
            $table->string('status', 30)->default('pending_deposit');
            $table->timestampTz('hold_expires_at')->nullable();
            $table->smallInteger('reschedule_count')->default(0);
            $table->text('cancellation_reason')->nullable();
            $table->timestampTz('reminder_24h_sent_at')->nullable();
            $table->timestampsTz();

            $table->index(['status', 'start_at'], 'idx_bookings_status_start');
            $table->index('service_id', 'idx_bookings_service_id');
        });

        if (DB::getDriverName() === 'pgsql') {
            DB::statement("ALTER TABLE bookings ADD CONSTRAINT bookings_status_check CHECK (status IN ('pending_deposit', 'pending_verification', 'confirmed', 'completed', 'cancelled_by_client', 'declined_by_admin', 'expired', 'no_show'))");
            DB::statement('ALTER TABLE bookings ADD CONSTRAINT bookings_time_bounds_check CHECK (end_at > start_at AND occupied_end_at > occupied_start_at)');
            DB::statement('ALTER TABLE bookings ADD CONSTRAINT bookings_amounts_check CHECK (total_duration_minutes > 0 AND base_price_centavos >= 0 AND addons_total_centavos >= 0 AND travel_fee_centavos >= 0 AND total_centavos >= 0 AND deposit_required_centavos >= 0 AND reschedule_count >= 0)');
            DB::statement("ALTER TABLE bookings ADD CONSTRAINT bookings_no_overlapping_active_slots EXCLUDE USING gist (tstzrange(occupied_start_at, occupied_end_at, '[)') WITH &&) WHERE (status IN ('pending_deposit', 'pending_verification', 'confirmed'))");
            DB::statement("CREATE INDEX idx_bookings_hold_expiry ON bookings (hold_expires_at) WHERE status = 'pending_deposit'");
            DB::statement('CREATE INDEX idx_bookings_user_start ON bookings (user_id, start_at DESC)');
        } else {
            Schema::table('bookings', function (Blueprint $table) {
                $table->index('hold_expires_at', 'idx_bookings_hold_expiry');
                $table->index(['user_id', 'start_at'], 'idx_bookings_user_start');
            });
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('bookings');
    }
};
