<?php

namespace App\Services;

use App\Models\Service;
use Illuminate\Validation\ValidationException;

class PricingService
{
    public function calculate(Service $service, array $selectedAddons = [], int $travelFeeCentavos = 0): array
    {
        if (! $service->is_active) {
            throw ValidationException::withMessages([
                'service_id' => ['The selected service is no longer available for booking.'],
            ]);
        }

        if ($travelFeeCentavos < 0) {
            throw ValidationException::withMessages([
                'travel_fee_centavos' => ['Travel fee cannot be negative.'],
            ]);
        }

        $addonsTotalCentavos = 0;
        $extraMinutes = 0;
        $addonLines = [];

        foreach ($selectedAddons as $index => $entry) {
            $addon = $entry['addon'];
            $quantity = (int) $entry['quantity'];

            if (! $addon->is_active) {
                throw ValidationException::withMessages([
                    "addons.{$index}.service_addon_id" => ["Add-on '{$addon->name}' is no longer active."],
                ]);
            }

            if ($addon->service_id !== null && $addon->service_id !== $service->id) {
                throw ValidationException::withMessages([
                    "addons.{$index}.service_addon_id" => ["Add-on '{$addon->name}' does not belong to the selected service."],
                ]);
            }

            if ($quantity < 1 || $quantity > $addon->max_quantity) {
                throw ValidationException::withMessages([
                    "addons.{$index}.quantity" => ["Quantity for '{$addon->name}' must be between 1 and {$addon->max_quantity}."],
                ]);
            }

            $lineTotalCentavos = $addon->price_centavos * $quantity;
            $addonsTotalCentavos += $lineTotalCentavos;
            $extraMinutes += $addon->extra_minutes * $quantity;

            $addonLines[] = [
                'service_addon_id' => $addon->id,
                'name_snapshot' => $addon->name,
                'quantity' => $quantity,
                'unit_price_centavos' => $addon->price_centavos,
                'extra_minutes_per_unit' => $addon->extra_minutes,
                'line_total_centavos' => $lineTotalCentavos,
            ];
        }

        $basePriceCentavos = $service->base_price_centavos;
        $totalCentavos = $basePriceCentavos + $addonsTotalCentavos + $travelFeeCentavos;

        return [
            'base_price_centavos' => $basePriceCentavos,
            'addons_total_centavos' => $addonsTotalCentavos,
            'travel_fee_centavos' => $travelFeeCentavos,
            'total_centavos' => $totalCentavos,
            'deposit_required_centavos' => self::calculateDepositCentavos($totalCentavos),
            'total_duration_minutes' => $service->duration_minutes + $extraMinutes,
            'addon_lines' => $addonLines,
        ];
    }

    public static function calculateDepositCentavos(int $totalCentavos): int
    {
        return intdiv(max(0, $totalCentavos) + 1, 2);
    }
}
