<?php

namespace Database\Factories;

use App\Models\Service;
use App\Models\ServiceAddon;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<ServiceAddon>
 */
class ServiceAddonFactory extends Factory
{
    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'service_id' => Service::factory(),
            'name' => ucfirst(fake()->words(2, true)),
            'description' => fake()->sentence(6),
            'price_centavos' => 50000,
            'extra_minutes' => 30,
            'max_quantity' => 2,
            'is_active' => true,
        ];
    }
}
