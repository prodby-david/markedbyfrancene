<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('portfolio_items', function (Blueprint $table) {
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
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('portfolio_items');
    }
};
