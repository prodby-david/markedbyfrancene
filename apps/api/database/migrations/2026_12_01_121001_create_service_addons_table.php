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
        Schema::create('service_addons', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('service_id')->nullable()->constrained('services');
            $table->string('name', 120);
            $table->string('description', 255)->nullable();
            $table->integer('price_centavos');
            $table->integer('extra_minutes')->default(0);
            $table->integer('max_quantity')->default(1);
            $table->boolean('is_active')->default(true);
            $table->timestampsTz();

            $table->index(['service_id', 'is_active']);
        });

        if (DB::getDriverName() === 'pgsql') {
            DB::statement('ALTER TABLE service_addons ADD CONSTRAINT service_addons_price_centavos_check CHECK (price_centavos >= 0)');
            DB::statement('ALTER TABLE service_addons ADD CONSTRAINT service_addons_extra_minutes_check CHECK (extra_minutes >= 0)');
            DB::statement('ALTER TABLE service_addons ADD CONSTRAINT service_addons_max_quantity_check CHECK (max_quantity >= 1)');
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('service_addons');
    }
};
