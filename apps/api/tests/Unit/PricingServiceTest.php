<?php

namespace Tests\Unit;

use App\Enums\ServiceCategory;
use App\Models\Service;
use App\Models\ServiceAddon;
use App\Services\PricingService;
use Illuminate\Validation\ValidationException;
use Tests\TestCase;

class PricingServiceTest extends TestCase
{
    public function test_calculates_exact_integer_centavos_and_duration(): void
    {
        $service = new Service([
            'name' => 'Bridal Glam',
            'slug' => 'bridal-glam',
            'category' => ServiceCategory::Bridal,
            'description' => 'Full bridal makeup.',
            'duration_minutes' => 120,
            'base_price_centavos' => 450000,
            'is_active' => true,
        ]);
        $service->id = '0195a000-0000-7000-8000-000000000001';

        $scopedAddon = new ServiceAddon([
            'service_id' => $service->id,
            'name' => 'Extra Head',
            'price_centavos' => 120000,
            'extra_minutes' => 45,
            'max_quantity' => 5,
            'is_active' => true,
        ]);
        $scopedAddon->id = '0195a000-0000-7000-8000-000000000002';

        $globalAddon = new ServiceAddon([
            'service_id' => null,
            'name' => 'Early Call Fee',
            'price_centavos' => 50000,
            'extra_minutes' => 0,
            'max_quantity' => 1,
            'is_active' => true,
        ]);
        $globalAddon->id = '0195a000-0000-7000-8000-000000000003';

        $result = (new PricingService)->calculate($service, [
            ['addon' => $scopedAddon, 'quantity' => 2],
            ['addon' => $globalAddon, 'quantity' => 1],
        ], 30000);

        $this->assertSame(450000, $result['base_price_centavos']);
        $this->assertSame(290000, $result['addons_total_centavos']);
        $this->assertSame(30000, $result['travel_fee_centavos']);
        $this->assertSame(770000, $result['total_centavos']);
        $this->assertSame(385000, $result['deposit_required_centavos']);
        $this->assertSame(210, $result['total_duration_minutes']);
        $this->assertCount(2, $result['addon_lines']);
    }

    public function test_calculates_fifty_percent_deposit_after_round_trip_travel_fee_using_integer_centavos(): void
    {
        $service = new Service([
            'name' => 'Sample Service',
            'slug' => 'sample-service',
            'category' => ServiceCategory::SoftGlam,
            'description' => 'Sample makeup package.',
            'duration_minutes' => 90,
            'base_price_centavos' => 180000,
            'is_active' => true,
        ]);
        $service->id = '0195a000-0000-7000-8000-000000000004';

        $result = (new PricingService)->calculate($service, [], 13700 * 2);

        $this->assertSame(27400, $result['travel_fee_centavos']);
        $this->assertSame(207400, $result['total_centavos']);
        $this->assertSame(103700, $result['deposit_required_centavos']);
        $this->assertSame(50001, PricingService::calculateDepositCentavos(100001));
    }

    public function test_rejects_inactive_service(): void
    {
        $service = new Service([
            'name' => 'Archived Package',
            'duration_minutes' => 60,
            'base_price_centavos' => 100000,
            'is_active' => false,
        ]);

        $this->expectException(ValidationException::class);

        (new PricingService)->calculate($service);
    }

    public function test_rejects_addon_from_another_service(): void
    {
        $service = new Service([
            'name' => 'Soft Glam',
            'duration_minutes' => 90,
            'base_price_centavos' => 250000,
            'is_active' => true,
        ]);
        $service->id = '0195a000-0000-7000-8000-000000000010';

        $otherAddon = new ServiceAddon([
            'service_id' => '0195a000-0000-7000-8000-000000000099',
            'name' => 'Bridal Veil Setup',
            'price_centavos' => 50000,
            'extra_minutes' => 15,
            'max_quantity' => 1,
            'is_active' => true,
        ]);

        $this->expectException(ValidationException::class);

        (new PricingService)->calculate($service, [
            ['addon' => $otherAddon, 'quantity' => 1],
        ]);
    }

    public function test_rejects_quantity_above_max_quantity(): void
    {
        $service = new Service([
            'name' => 'Debut Package',
            'duration_minutes' => 90,
            'base_price_centavos' => 300000,
            'is_active' => true,
        ]);
        $service->id = '0195a000-0000-7000-8000-000000000020';

        $addon = new ServiceAddon([
            'service_id' => $service->id,
            'name' => 'Touch-up Kit',
            'price_centavos' => 25000,
            'extra_minutes' => 0,
            'max_quantity' => 2,
            'is_active' => true,
        ]);

        $this->expectException(ValidationException::class);

        (new PricingService)->calculate($service, [
            ['addon' => $addon, 'quantity' => 3],
        ]);
    }
}
