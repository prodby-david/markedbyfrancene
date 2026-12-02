<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

#[Fillable([
    'reference_code',
    'user_id',
    'service_id',
    'service_name_snapshot',
    'service_address',
    'client_notes',
    'start_at',
    'end_at',
    'occupied_start_at',
    'occupied_end_at',
    'total_duration_minutes',
    'base_price_centavos',
    'addons_total_centavos',
    'travel_fee_centavos',
    'total_centavos',
    'deposit_required_centavos',
    'status',
    'hold_expires_at',
    'reschedule_count',
    'cancellation_reason',
    'reminder_24h_sent_at',
])]
class Booking extends Model
{
    use HasFactory, HasUuids;

    /**
     * The model's default values for attributes.
     *
     * @var array<string, mixed>
     */
    protected $attributes = [
        'travel_fee_centavos' => 0,
        'status' => 'pending_deposit',
        'reschedule_count' => 0,
    ];

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'start_at' => 'datetime',
            'end_at' => 'datetime',
            'occupied_start_at' => 'datetime',
            'occupied_end_at' => 'datetime',
            'total_duration_minutes' => 'integer',
            'base_price_centavos' => 'integer',
            'addons_total_centavos' => 'integer',
            'travel_fee_centavos' => 'integer',
            'total_centavos' => 'integer',
            'deposit_required_centavos' => 'integer',
            'hold_expires_at' => 'datetime',
            'reschedule_count' => 'integer',
            'reminder_24h_sent_at' => 'datetime',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function service(): BelongsTo
    {
        return $this->belongsTo(Service::class);
    }

    public function addons(): HasMany
    {
        return $this->hasMany(BookingAddon::class);
    }

    public function depositProofs(): HasMany
    {
        return $this->hasMany(DepositProof::class);
    }

    public function inspoMedia(): HasMany
    {
        return $this->hasMany(BookingInspoMedia::class);
    }

    public function review(): HasOne
    {
        return $this->hasOne(Review::class);
    }
}
