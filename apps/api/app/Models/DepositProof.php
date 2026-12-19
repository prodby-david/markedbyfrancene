<?php

namespace App\Models;

use App\Enums\DepositProofStatus;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable([
    'booking_id',
    'object_key',
    'mime_type',
    'file_size_bytes',
    'payment_reference',
    'amount_centavos',
    'status',
    'rejection_reason',
    'reviewed_by',
    'reviewed_at',
])]
class DepositProof extends Model
{
    use HasUuids;

    protected $attributes = [
        'status' => 'pending',
    ];

    protected function casts(): array
    {
        return [
            'status' => DepositProofStatus::class,
            'file_size_bytes' => 'integer',
            'amount_centavos' => 'integer',
            'reviewed_at' => 'datetime',
        ];
    }

    public function booking(): BelongsTo
    {
        return $this->belongsTo(Booking::class);
    }

    public function reviewer(): BelongsTo
    {
        return $this->belongsTo(User::class, 'reviewed_by');
    }
}
