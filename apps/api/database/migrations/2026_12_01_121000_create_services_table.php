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
        Schema::create('services', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->string('name', 120);
            $table->string('slug', 140)->unique();
            $table->string('category', 60);
            $table->text('description');
            $table->integer('duration_minutes');
            $table->integer('base_price_centavos');
            $table->integer('deposit_centavos');
            $table->boolean('is_active')->default(true);
            $table->integer('sort_order')->default(0);
            $table->timestampsTz();

            $table->index(['is_active', 'sort_order']);
        });

        if (DB::getDriverName() === 'pgsql') {
            DB::statement('ALTER TABLE services ADD CONSTRAINT services_duration_minutes_check CHECK (duration_minutes > 0)');
            DB::statement('ALTER TABLE services ADD CONSTRAINT services_base_price_centavos_check CHECK (base_price_centavos >= 0)');
            DB::statement('ALTER TABLE services ADD CONSTRAINT services_deposit_centavos_check CHECK (deposit_centavos >= 0)');
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('services');
    }
};
