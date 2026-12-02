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
        Schema::create('deposit_proofs', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('booking_id')->constrained('bookings')->cascadeOnDelete();
            $table->string('object_key', 500);
            $table->string('mime_type', 100);
            $table->integer('file_size_bytes');
            $table->string('payment_reference', 120)->nullable();
            $table->integer('amount_centavos')->nullable();
            $table->string('status', 20)->default('pending');
            $table->text('rejection_reason')->nullable();
            $table->foreignUuid('reviewed_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestampTz('reviewed_at')->nullable();
            $table->timestampsTz();

            $table->index(['booking_id', 'created_at']);
            $table->index('reviewed_by');
        });

        if (DB::getDriverName() === 'pgsql') {
            DB::statement("ALTER TABLE deposit_proofs ADD CONSTRAINT deposit_proofs_status_check CHECK (status IN ('pending', 'approved', 'rejected'))");
            DB::statement('ALTER TABLE deposit_proofs ADD CONSTRAINT deposit_proofs_values_check CHECK (file_size_bytes > 0 AND (amount_centavos IS NULL OR amount_centavos >= 0))');
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('deposit_proofs');
    }
};
