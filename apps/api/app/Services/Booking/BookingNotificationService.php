<?php

namespace App\Services\Booking;

use App\Enums\BookingStatus;
use App\Enums\UserRole;
use App\Mail\BookingLifecycleMail;
use App\Models\Booking;
use App\Models\User;
use App\Support\DepositPaymentInstructions;
use Carbon\CarbonInterface;
use Illuminate\Support\Facades\Mail;

class BookingNotificationService
{
    public function sendBookingCreated(Booking $booking): void
    {
        $booking->loadMissing('user');
        if ($booking->user === null) {
            return;
        }

        Mail::to($booking->user->email)->queue(new BookingLifecycleMail(
            recipientName: $booking->user->name,
            subjectLine: "Complete Your Deposit: {$booking->reference_code}",
            headline: 'Your slot is temporarily held for checkout',
            intro: 'Please upload your 50% downpayment receipt within 15 minutes to submit your booking for verification.',
            details: [
                'Reference Code' => $booking->reference_code,
                'Service' => $booking->service_name_snapshot,
                'Schedule' => $this->formatManilaWindow($booking),
                'Location' => $booking->service_address,
                'Required Deposit (50%)' => $this->formatPhp($booking->deposit_required_centavos),
                ...DepositPaymentInstructions::toMailDetails(),
                'Total Estimate' => $this->formatPhp($booking->total_centavos),
                'Checkout Lock Expires' => $booking->hold_expires_at ? $this->formatManilaTimestamp($booking->hold_expires_at) : '-',
            ],
            actionUrl: $this->bookingDetailUrl($booking),
            actionLabel: 'Complete deposit upload',
        ));
    }

    public function sendDepositProofReceived(Booking $booking): void
    {
        $booking->loadMissing('user');

        if ($booking->user !== null) {
            Mail::to($booking->user->email)->queue(new BookingLifecycleMail(
                recipientName: $booking->user->name,
                subjectLine: "Deposit Receipt Received: {$booking->reference_code}",
                headline: 'We received your deposit receipt',
                intro: 'Your slot remains held while Francene verifies your payment receipt.',
                details: [
                    'Reference Code' => $booking->reference_code,
                    'Service' => $booking->service_name_snapshot,
                    'Schedule' => $this->formatManilaWindow($booking),
                    'Required Deposit' => $this->formatPhp($booking->deposit_required_centavos),
                ],
                actionUrl: $this->bookingDetailUrl($booking),
                actionLabel: 'View booking status',
            ));
        }

        $this->notifyAdmins(
            subjectLine: "New Deposit Proof Pending Verification: {$booking->reference_code}",
            headline: 'Deposit receipt ready for review',
            intro: 'A client uploaded a deposit receipt and is waiting for verification.',
            details: [
                'Client' => $booking->user?->name ?? 'Client',
                'Reference Code' => $booking->reference_code,
                'Service' => $booking->service_name_snapshot,
                'Schedule' => $this->formatManilaWindow($booking),
                'Required Deposit' => $this->formatPhp($booking->deposit_required_centavos),
            ],
            actionUrl: $this->adminBookingsUrl($booking),
            actionLabel: 'Review deposit receipt',
        );
    }

    public function sendDepositApproved(Booking $booking): void
    {
        $booking->loadMissing('user');
        if ($booking->user === null) {
            return;
        }

        Mail::to($booking->user->email)->queue(new BookingLifecycleMail(
            recipientName: $booking->user->name,
            subjectLine: "Booking Confirmed: {$booking->reference_code}",
            headline: 'Your appointment is confirmed',
            intro: 'Your deposit has been verified and your makeup appointment is officially confirmed.',
            details: [
                'Reference Code' => $booking->reference_code,
                'Service' => $booking->service_name_snapshot,
                'Schedule' => $this->formatManilaWindow($booking),
                'Service Address' => $booking->service_address,
                'Deposit Paid' => $this->formatPhp($booking->deposit_required_centavos),
                'Total Amount' => $this->formatPhp($booking->total_centavos),
            ],
            actionUrl: $this->bookingDetailUrl($booking),
            actionLabel: 'View booking details',
        ));
    }

    public function sendDepositReuploadRequested(Booking $booking, string $reason): void
    {
        $booking->loadMissing('user');
        if ($booking->user === null) {
            return;
        }

        Mail::to($booking->user->email)->queue(new BookingLifecycleMail(
            recipientName: $booking->user->name,
            subjectLine: "Action Needed: Re-upload Deposit Receipt: {$booking->reference_code}",
            headline: 'Please re-upload your deposit receipt',
            intro: 'We could not verify your previous deposit screenshot. You have 24 hours to upload a clearer receipt and keep your slot.',
            details: [
                'Reference Code' => $booking->reference_code,
                'Reason' => $reason,
                'Required Deposit' => $this->formatPhp($booking->deposit_required_centavos),
                ...DepositPaymentInstructions::toMailDetails(),
                'Re-Upload Deadline' => $booking->hold_expires_at ? $this->formatManilaTimestamp($booking->hold_expires_at) : '-',
            ],
            actionUrl: $this->bookingDetailUrl($booking),
            actionLabel: 'Upload new receipt',
        ));
    }

    public function sendBookingDeclined(Booking $booking, string $reason): void
    {
        $booking->loadMissing('user');
        if ($booking->user === null) {
            return;
        }

        Mail::to($booking->user->email)->queue(new BookingLifecycleMail(
            recipientName: $booking->user->name,
            subjectLine: "Booking Declined: {$booking->reference_code}",
            headline: 'Booking request declined',
            intro: 'Unfortunately, this booking request was declined and the slot has been released.',
            details: [
                'Reference Code' => $booking->reference_code,
                'Service' => $booking->service_name_snapshot,
                'Reason' => $reason,
            ],
            actionUrl: $this->frontendBaseUrl().'/bookings',
            actionLabel: 'View bookings',
        ));
    }

    public function sendBookingCancelled(Booking $booking, ?string $reason, bool $wasConfirmed): void
    {
        $booking->loadMissing('user');

        if ($booking->user !== null) {
            Mail::to($booking->user->email)->queue(new BookingLifecycleMail(
                recipientName: $booking->user->name,
                subjectLine: "Booking Cancelled: {$booking->reference_code}",
                headline: 'Your booking was cancelled',
                intro: 'Your reservation has been cancelled as requested and the slot has been released.',
                details: array_filter([
                    'Reference Code' => $booking->reference_code,
                    'Service' => $booking->service_name_snapshot,
                    'Original Schedule' => $this->formatManilaWindow($booking),
                    'Reason' => $reason ?? 'Cancelled by client',
                ]),
                actionUrl: $this->frontendBaseUrl().'/bookings',
                actionLabel: 'View bookings',
            ));
        }

        if ($wasConfirmed) {
            $this->notifyAdmins(
                subjectLine: "Confirmed Booking Cancelled by Client: {$booking->reference_code}",
                headline: 'Confirmed booking cancelled by client',
                intro: 'A previously confirmed appointment was cancelled by the client.',
                details: [
                    'Client' => $booking->user?->name ?? 'Client',
                    'Reference Code' => $booking->reference_code,
                    'Schedule' => $this->formatManilaWindow($booking),
                    'Reason' => $reason ?? 'No reason provided',
                ],
                actionUrl: $this->adminBookingsUrl($booking),
                actionLabel: 'Open admin bookings',
            );
        }
    }

    public function sendBookingRescheduled(
        Booking $booking,
        CarbonInterface $previousStartAt,
        CarbonInterface $previousEndAt,
    ): void {
        $booking->loadMissing('user');

        if ($booking->user === null) {
            return;
        }

        Mail::to($booking->user->email)->queue(new BookingLifecycleMail(
            recipientName: $booking->user->name,
            subjectLine: "Booking Rescheduled: {$booking->reference_code}",
            headline: 'Your appointment was rescheduled by the artist',
            intro: 'Your appointment schedule has been updated. Please review your new Philippine Standard Time slot below.',
            details: [
                'Reference Code' => $booking->reference_code,
                'Service' => $booking->service_name_snapshot,
                'Previous Schedule' => $this->formatManilaRange($previousStartAt, $previousEndAt),
                'New Schedule' => $this->formatManilaWindow($booking),
            ],
            actionUrl: $this->bookingDetailUrl($booking),
            actionLabel: 'View updated booking',
        ));
    }

    public function sendHoldExpired(Booking $booking): void
    {
        $booking->loadMissing('user');
        if ($booking->user === null) {
            return;
        }

        Mail::to($booking->user->email)->queue(new BookingLifecycleMail(
            recipientName: $booking->user->name,
            subjectLine: "Booking Hold Expired: {$booking->reference_code}",
            headline: 'Your unpaid booking hold expired',
            intro: 'Because no deposit receipt was submitted before the deadline ended, your slot has been released.',
            details: [
                'Reference Code' => $booking->reference_code,
                'Service' => $booking->service_name_snapshot,
                'Requested Schedule' => $this->formatManilaWindow($booking),
            ],
            actionUrl: $this->frontendBaseUrl().'/book',
            actionLabel: 'Book another slot',
        ));
    }

    public function sendTravelFeeUpdated(
        Booking $booking,
        int $previousTravelFeeCentavos,
        int $previousDepositCentavos,
    ): void {
        $booking->loadMissing('user');
        if ($booking->user === null) {
            return;
        }

        $isPendingDeposit = $booking->status === BookingStatus::PendingDeposit;
        $remainingBalanceCentavos = max(0, (int) $booking->total_centavos - (int) $booking->deposit_required_centavos);

        $details = [
            'Reference Code' => $booking->reference_code,
            'Service' => $booking->service_name_snapshot,
            'Schedule' => $this->formatManilaWindow($booking),
            'Previous Travel Fee' => $this->formatPhp($previousTravelFeeCentavos),
            'Confirmed Round-Trip Travel Fee' => $this->formatPhp((int) $booking->travel_fee_centavos),
            'Updated Total' => $this->formatPhp((int) $booking->total_centavos),
        ];

        if ($isPendingDeposit) {
            $details['Previous Deposit (50%)'] = $this->formatPhp($previousDepositCentavos);
            $details['Updated Deposit Due (50%)'] = $this->formatPhp((int) $booking->deposit_required_centavos);
            $details = array_merge($details, DepositPaymentInstructions::toMailDetails());
            $intro = 'Francene updated your official round-trip travel fee. Please check your updated 50% downpayment amount before uploading your receipt.';
        } else {
            $details['Deposit Required (50%)'] = $this->formatPhp((int) $booking->deposit_required_centavos);
            $details['Remaining Balance Due'] = $this->formatPhp($remainingBalanceCentavos);
            $intro = 'Francene confirmed your official round-trip travel fee. Your updated total and remaining balance due on session day are shown below.';
        }

        Mail::to($booking->user->email)->queue(new BookingLifecycleMail(
            recipientName: $booking->user->name,
            subjectLine: "Travel Fee Updated: {$booking->reference_code}",
            headline: 'Your transportation fee was updated',
            intro: $intro,
            details: $details,
            actionUrl: $this->bookingDetailUrl($booking),
            actionLabel: 'View updated booking',
        ));
    }

    public function sendReminder24h(Booking $booking): void
    {
        $booking->loadMissing('user');
        if ($booking->user === null) {
            return;
        }

        $remainingBalanceCentavos = max(0, (int) $booking->total_centavos - (int) $booking->deposit_required_centavos);

        Mail::to($booking->user->email)->queue(new BookingLifecycleMail(
            recipientName: $booking->user->name,
            subjectLine: "Appointment Reminder (Tomorrow): {$booking->reference_code}",
            headline: 'Your makeup session is coming up',
            intro: 'This is a friendly reminder for your upcoming confirmed home-service appointment.',
            details: [
                'Reference Code' => $booking->reference_code,
                'Service' => $booking->service_name_snapshot,
                'Schedule' => $this->formatManilaWindow($booking),
                'Service Address' => $booking->service_address,
                'Total Amount' => $this->formatPhp((int) $booking->total_centavos),
                'Deposit Required (50%)' => $this->formatPhp((int) $booking->deposit_required_centavos),
                'Remaining Balance Due' => $this->formatPhp($remainingBalanceCentavos),
            ],
            actionUrl: $this->bookingDetailUrl($booking),
            actionLabel: 'View booking details',
        ));
    }

    /**
     * @param  array<string, string>  $details
     */
    private function notifyAdmins(
        string $subjectLine,
        string $headline,
        string $intro,
        array $details,
        string $actionUrl,
        string $actionLabel,
    ): void {
        $admins = User::query()
            ->where('role', UserRole::Admin->value)
            ->get(['name', 'email'])
            ->filter(fn (User $admin): bool => filled($admin->email))
            ->unique(fn (User $admin): string => mb_strtolower((string) $admin->email));

        foreach ($admins as $admin) {
            Mail::to($admin->email)->queue(new BookingLifecycleMail(
                recipientName: trim((string) $admin->name) !== '' ? (string) $admin->name : 'Admin',
                subjectLine: $subjectLine,
                headline: $headline,
                intro: $intro,
                details: $details,
                actionUrl: $actionUrl,
                actionLabel: $actionLabel,
            ));
        }
    }

    private function formatManilaWindow(Booking $booking): string
    {
        return $this->formatManilaRange($booking->start_at, $booking->end_at);
    }

    private function formatManilaRange(CarbonInterface $start, CarbonInterface $end): string
    {
        $tz = (string) config('booking.timezone', 'Asia/Manila');
        $startLocal = $start->copy()->setTimezone($tz);
        $endLocal = $end->copy()->setTimezone($tz);

        return sprintf(
            '%s, %s - %s PHT',
            $startLocal->format('M j, Y'),
            $startLocal->format('g:i A'),
            $endLocal->format('g:i A'),
        );
    }

    private function formatManilaTimestamp(CarbonInterface $instant): string
    {
        $tz = (string) config('booking.timezone', 'Asia/Manila');

        return $instant->copy()->setTimezone($tz)->format('M j, Y g:i A').' PHT';
    }

    private function formatPhp(int $centavos): string
    {
        return 'PHP '.number_format($centavos / 100, 2);
    }

    private function bookingDetailUrl(Booking $booking): string
    {
        return $this->frontendBaseUrl()."/bookings/{$booking->id}";
    }

    private function adminBookingsUrl(Booking $booking): string
    {
        return $this->frontendBaseUrl()."/admin/bookings?inspect={$booking->id}";
    }

    private function frontendBaseUrl(): string
    {
        return rtrim((string) config('app.frontend_url', 'http://localhost:5173'), '/');
    }
}
