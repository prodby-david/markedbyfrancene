<?php

namespace Database\Factories;

use App\Enums\ServiceCategory;
use App\Models\Service;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends Factory<Service>
 */
class ServiceFactory extends Factory
{
    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $name = fake()->unique()->words(3, true);

        return [
            'name' => Str::title($name),
            'slug' => Str::slug($name).'-'.Str::lower(Str::random(4)),
            'category' => ServiceCategory::SoftGlam,
            'description' => fake()->sentence(10),
            'duration_minutes' => 90,
            'base_price_centavos' => 250000,
            'is_active' => true,
            'sort_order' => 0,
        ];
    }
}
