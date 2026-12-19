<?php

namespace Tests\Feature;

use Tests\TestCase;

class HealthCheckTest extends TestCase
{
    public function test_api_health_and_root_status_endpoints_return_ok(): void
    {
        $this->getJson('/api/health')
            ->assertOk()
            ->assertExactJson([
                'status' => 'success',
                'message' => 'Makeup Reservation API is running.',
            ]);

        $this->getJson('/')
            ->assertOk()
            ->assertJson([
                'status' => 'ok',
            ]);
    }
}
