<?php

namespace Database\Seeders;

use App\Enums\ServiceCategory;
use App\Enums\UserRole;
use App\Models\AvailabilityRule;
use App\Models\Service;
use App\Models\ServiceAddon;
use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    public function run(): void
    {
        $now = now();

        if (app()->environment(['local', 'testing'])) {
            $admin = User::query()->firstOrNew(['email' => 'francene@markedbyfrancene.test']);
            $admin->fill([
                'name' => 'Francene',
                'phone' => '09171234567',
            ]);
            if (! $admin->exists) {
                $admin->password = Hash::make('Password123!');
            }
            $admin->role = UserRole::Admin;
            $admin->email_verified_at = $admin->email_verified_at ?? $now;
            $admin->save();

            $client = User::query()->firstOrNew(['email' => 'client@markedbyfrancene.test']);
            $client->fill([
                'name' => 'Sample Client',
                'phone' => '09181234567',
            ]);
            if (! $client->exists) {
                $client->password = Hash::make('Password123!');
            }
            $client->role = UserRole::Client;
            $client->email_verified_at = $client->email_verified_at ?? $now;
            $client->save();
        }

        $services = [
            [
                'slug' => 'bridal-atelier-glam',
                'name' => 'Bridal Makeup',
                'category' => ServiceCategory::Bridal,
                'description' => 'Full home-service bridal makeup with skin prep, individual lashes, and touch-up notes.',
                'duration_minutes' => 150,
                'base_price_centavos' => 850000,
                'is_active' => true,
                'sort_order' => 1,
            ],
            [
                'slug' => 'debut-radiance-look',
                'name' => 'Debut Makeup',
                'category' => ServiceCategory::Debut,
                'description' => 'Soft glam for 18th birthday portraits and evening reception lighting.',
                'duration_minutes' => 120,
                'base_price_centavos' => 550000,
                'is_active' => true,
                'sort_order' => 2,
            ],
            [
                'slug' => 'soft-glam-session',
                'name' => 'Soft Glam Home Session',
                'category' => ServiceCategory::SoftGlam,
                'description' => 'Soft everyday-to-evening makeup for graduations, dinners, and formal events.',
                'duration_minutes' => 90,
                'base_price_centavos' => 320000,
                'is_active' => true,
                'sort_order' => 3,
            ],
            [
                'slug' => 'editorial-campaign-look',
                'name' => 'Editorial Shoot Makeup',
                'category' => ServiceCategory::Editorial,
                'description' => 'Camera-ready makeup for studio shoots, campaigns, and press appearances.',
                'duration_minutes' => 120,
                'base_price_centavos' => 480000,
                'is_active' => true,
                'sort_order' => 4,
            ],
        ];

        $seededServices = [];
        foreach ($services as $item) {
            $seededServices[$item['slug']] = Service::query()->updateOrCreate(
                ['slug' => $item['slug']],
                $item,
            );
        }

        ServiceAddon::query()->updateOrCreate(
            ['service_id' => $seededServices['bridal-atelier-glam']->id, 'name' => 'Bridal trial session extension'],
            [
                'description' => 'Extended consultation and second finish test on the same appointment.',
                'price_centavos' => 150000,
                'extra_minutes' => 45,
                'max_quantity' => 1,
                'is_active' => true,
            ],
        );

        ServiceAddon::query()->updateOrCreate(
            ['service_id' => null, 'name' => 'Additional head (Soft glam)'],
            [
                'description' => 'Available across home-service bookings for mothers, bridesmaids, or guests.',
                'price_centavos' => 220000,
                'extra_minutes' => 60,
                'max_quantity' => 3,
                'is_active' => true,
            ],
        );

        for ($day = 0; $day <= 6; $day++) {
            AvailabilityRule::query()->updateOrCreate(
                ['day_of_week' => $day],
                [
                    'start_time' => '08:00:00',
                    'end_time' => '18:00:00',
                    'is_active' => $day !== 0,
                ],
            );
        }
    }
}
