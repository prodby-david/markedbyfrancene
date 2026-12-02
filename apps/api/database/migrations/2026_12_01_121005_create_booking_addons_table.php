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
        Schema::create('booking_addons', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('booking_id')->constrained('bookings')->cascadeOnDelete();
            $table->foreignUuid('service_addon_id')->constrained('service_addons');
            $table->string('name_snapshot', 120);
            $table->integer('quantity');
            $table->integer('unit_price_centavos');
            $table->integer('extra_minutes_per_unit');
            $table->integer('line_total_centavos');

            $table->unique(['booking_id', 'service_addon_id']);
            $table->index('service_addon_id');
        });

        if (DB::getDriverName() === 'pgsql') {
            DB::statement('ALTER TABLE booking_addons ADD CONSTRAINT booking_addons_values_check CHECK (quantity >= 1 AND unit_price_centavos >= 0 AND extra_minutes_per_unit >= 0 AND line_total_centavos >= 0)');
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('booking_addons');
    }
};
