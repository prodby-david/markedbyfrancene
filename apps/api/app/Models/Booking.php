<?php

namespace App\Models;

use App\Enums\BookingStatus;
use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Facades\DB;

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
    'estimated_one_way_fare_centavos',
    'travel_fee_centavos',
    'travel_fee_confirmed_at',
    'total_centavos',
    'deposit_required_centavos',
    'status',
    'hold_expires_at',
    'cancellation_reason',
    'reminder_24h_sent_at',
])]
class Booking extends Model
{
    use HasFactory, HasUuids;

    public const DETAIL_RELATIONS = ['addons', 'depositProofs', 'inspoMedia'];

    protected $attributes = [
        'travel_fee_centavos' => 0,
        'status' => 'pending_deposit',
    ];

    protected function casts(): array
    {
        return [
            'status' => BookingStatus::class,
            'start_at' => 'datetime',
            'end_at' => 'datetime',
            'occupied_start_at' => 'datetime',
            'occupied_end_at' => 'datetime',
            'total_duration_minutes' => 'integer',
            'base_price_centavos' => 'integer',
            'addons_total_centavos' => 'integer',
            'estimated_one_way_fare_centavos' => 'integer',
            'travel_fee_centavos' => 'integer',
            'travel_fee_confirmed_at' => 'datetime',
            'total_centavos' => 'integer',
            'deposit_required_centavos' => 'integer',
            'hold_expires_at' => 'datetime',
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

    public function scopeEffectivelyActive(Builder $query, ?CarbonImmutable $nowUtc = null): Builder
    {
        $now = $nowUtc ?? CarbonImmutable::now('UTC');

        return $query
            ->whereIn('status', BookingStatus::activeValues())
            ->where(function (Builder $subQuery) use ($now): void {
                $subQuery
                    ->where('status', '!=', BookingStatus::PendingDeposit->value)
                    ->orWhereNull('hold_expires_at')
                    ->orWhere('hold_expires_at', '>', $now);
            });
    }

    public function scopeOverlappingOccupied(
        Builder $query,
        CarbonImmutable $startUtc,
        CarbonImmutable $endUtc,
    ): Builder {
        if (DB::getDriverName() === 'pgsql') {
            return $query->whereRaw(
                "tstzrange(occupied_start_at, occupied_end_at, '[)') && tstzrange(?, ?, '[)')",
                [$startUtc->utc()->toIso8601String(), $endUtc->utc()->toIso8601String()],
            );
        }

        return $query
            ->where('occupied_start_at', '<', $endUtc->utc())
            ->where('occupied_end_at', '>', $startUtc->utc());
    }
}
