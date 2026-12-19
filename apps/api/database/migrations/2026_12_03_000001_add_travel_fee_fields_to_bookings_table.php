<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('bookings', function (Blueprint $table) {
            $table->integer('estimated_one_way_fare_centavos')->nullable()->after('addons_total_centavos');
            $table->string('travel_fee_proof_key', 255)->nullable()->after('travel_fee_centavos');
            $table->string('travel_fee_proof_mime_type', 64)->nullable()->after('travel_fee_proof_key');
            $table->integer('travel_fee_proof_size_bytes')->nullable()->after('travel_fee_proof_mime_type');
            $table->timestampTz('travel_fee_confirmed_at')->nullable()->after('travel_fee_proof_size_bytes');
        });

        if (DB::getDriverName() === 'pgsql') {
            DB::statement('ALTER TABLE bookings ADD CONSTRAINT bookings_travel_fee_meta_check CHECK ((estimated_one_way_fare_centavos IS NULL OR estimated_one_way_fare_centavos >= 0) AND (travel_fee_proof_size_bytes IS NULL OR travel_fee_proof_size_bytes > 0))');
        }
    }

    public function down(): void
    {
        if (DB::getDriverName() === 'pgsql') {
            DB::statement('ALTER TABLE bookings DROP CONSTRAINT IF EXISTS bookings_travel_fee_meta_check');
        }

        Schema::table('bookings', function (Blueprint $table) {
            $table->dropColumn([
                'estimated_one_way_fare_centavos',
                'travel_fee_proof_key',
                'travel_fee_proof_mime_type',
                'travel_fee_proof_size_bytes',
                'travel_fee_confirmed_at',
            ]);
        });
    }
};
