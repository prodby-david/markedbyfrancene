<?php

namespace Tests\Unit;

use App\Exceptions\ConflictException;
use Tests\TestCase;

class ConflictExceptionTest extends TestCase
{
    public function test_renders_default_status_conflict_as_409_json(): void
    {
        $exception = new ConflictException('Only active bookings can be cancelled.');
        $response = $exception->render();

        $this->assertFalse($exception->report());
        $this->assertSame(409, $response->getStatusCode());
        $this->assertSame([
            'message' => 'Only active bookings can be cancelled.',
            'errors' => [
                'status' => ['Only active bookings can be cancelled.'],
            ],
        ], $response->getData(true));
    }

    public function test_renders_slot_unavailable_conflict_with_start_at_error(): void
    {
        $exception = ConflictException::slotUnavailable();
        $response = $exception->render();

        $this->assertFalse($exception->report());
        $this->assertSame(409, $response->getStatusCode());
        $this->assertSame([
            'message' => 'The selected time slot is no longer available.',
            'errors' => [
                'start_at' => ['The selected time slot conflicts with an existing hold or booking.'],
            ],
        ], $response->getData(true));
    }

    public function test_renders_custom_field_and_field_message(): void
    {
        $exception = new ConflictException(
            'Deposit proof can only be uploaded for bookings awaiting deposit.',
            'booking',
            'Booking is not in pending_deposit status.',
        );
        $response = $exception->render();

        $this->assertSame(409, $response->getStatusCode());
        $this->assertSame([
            'message' => 'Deposit proof can only be uploaded for bookings awaiting deposit.',
            'errors' => [
                'booking' => ['Booking is not in pending_deposit status.'],
            ],
        ], $response->getData(true));
    }
}
