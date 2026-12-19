<?php

namespace Tests\Unit;

use App\Enums\BookingStatus;
use App\Enums\UserRole;
use App\Models\Booking;
use App\Models\User;
use App\Policies\BookingPolicy;
use PHPUnit\Framework\TestCase;

class BookingStatusTest extends TestCase
{
    public function test_active_statuses_hold_slot_and_terminal_statuses_do_not(): void
    {
        $this->assertTrue(BookingStatus::PendingDeposit->holdsSlot());
        $this->assertTrue(BookingStatus::PendingVerification->holdsSlot());
        $this->assertTrue(BookingStatus::Confirmed->holdsSlot());

        $this->assertTrue(BookingStatus::Completed->isTerminal());
        $this->assertTrue(BookingStatus::CancelledByClient->isTerminal());
        $this->assertTrue(BookingStatus::DeclinedByAdmin->isTerminal());
        $this->assertTrue(BookingStatus::Expired->isTerminal());
        $this->assertTrue(BookingStatus::NoShow->isTerminal());

        $this->assertSame(
            ['pending_deposit', 'pending_verification', 'confirmed'],
            BookingStatus::activeValues()
        );
    }

    public function test_booking_policy_enforces_owner_and_admin_boundaries(): void
    {
        $policy = new BookingPolicy;

        $owner = new User;
        $owner->id = '0195a000-0000-7000-8000-000000000101';
        $owner->role = UserRole::Client;

        $otherClient = new User;
        $otherClient->id = '0195a000-0000-7000-8000-000000000102';
        $otherClient->role = UserRole::Client;

        $admin = new User;
        $admin->id = '0195a000-0000-7000-8000-000000000103';
        $admin->role = UserRole::Admin;

        $booking = new Booking;
        $booking->user_id = $owner->id;

        $this->assertTrue($policy->view($owner, $booking));
        $this->assertTrue($policy->view($admin, $booking));
        $this->assertFalse($policy->view($otherClient, $booking));

        $this->assertTrue($policy->manage($owner, $booking));
        $this->assertFalse($policy->manage($admin, $booking));
        $this->assertFalse($policy->manage($otherClient, $booking));

        $this->assertTrue($policy->viewDepositProof($owner, $booking));
        $this->assertTrue($policy->viewDepositProof($admin, $booking));
        $this->assertFalse($policy->viewDepositProof($otherClient, $booking));
    }
}
