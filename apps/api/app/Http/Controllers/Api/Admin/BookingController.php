<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\AdminIndexBookingsRequest;
use App\Http\Requests\Admin\AdminRescheduleBookingRequest;
use App\Http\Requests\Admin\DeclineBookingRequest;
use App\Http\Requests\Admin\RequestDepositReuploadRequest;
use App\Http\Requests\Admin\UpdateBookingTravelFeeRequest;
use App\Http\Resources\AdminBookingResource;
use App\Models\Booking;
use App\Services\Booking\BookingLifecycleService;
use App\Services\Booking\BookingService;
use App\Services\DepositVerificationService;
use Carbon\CarbonImmutable;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class BookingController extends Controller
{
    public function __construct(
        private readonly BookingService $bookingService,
        private readonly BookingLifecycleService $bookingLifecycleService,
        private readonly DepositVerificationService $depositVerificationService,
    ) {}

    public function index(AdminIndexBookingsRequest $request): AnonymousResourceCollection
    {
        $result = $this->bookingService->listForAdmin(
            $request->validated('status'),
            $request->validated('search'),
            $request->resolvedPerPage(),
        );

        return AdminBookingResource::collection($result['bookings'])->additional([
            'meta' => [
                'status_counts' => $result['status_counts'],
            ],
        ]);
    }

    public function show(Booking $booking): AdminBookingResource
    {
        return new AdminBookingResource($this->loadBookingRelations($booking));
    }

    public function approveDeposit(Request $request, Booking $booking): AdminBookingResource
    {
        $updated = $this->depositVerificationService->approve($booking, $request->user());

        return new AdminBookingResource($this->loadBookingRelations($updated));
    }

    public function requestDepositReupload(RequestDepositReuploadRequest $request, Booking $booking): AdminBookingResource
    {
        $updated = $this->depositVerificationService->requestReupload(
            $booking,
            $request->user(),
            $request->validated('rejection_reason')
        );

        return new AdminBookingResource($this->loadBookingRelations($updated));
    }

    public function decline(DeclineBookingRequest $request, Booking $booking): AdminBookingResource
    {
        $updated = $this->bookingLifecycleService->declineByAdmin(
            $booking,
            $request->user(),
            $request->validated('reason')
        );

        return new AdminBookingResource($this->loadBookingRelations($updated));
    }

    public function reschedule(AdminRescheduleBookingRequest $request, Booking $booking): AdminBookingResource
    {
        $validated = $request->validated();
        $timezone = (string) config('booking.timezone', 'Asia/Manila');

        $newStartUtc = isset($validated['start_at'])
            ? CarbonImmutable::parse($validated['start_at'])->utc()
            : CarbonImmutable::createFromFormat('!Y-m-d H:i', "{$validated['date']} {$validated['start_time']}", $timezone)->utc();

        $updated = $this->bookingService->rescheduleByAdmin($booking, $newStartUtc);

        return new AdminBookingResource($this->loadBookingRelations($updated));
    }

    public function complete(Booking $booking): AdminBookingResource
    {
        $updated = $this->bookingLifecycleService->markCompleted($booking);

        return new AdminBookingResource($this->loadBookingRelations($updated));
    }

    public function noShow(Booking $booking): AdminBookingResource
    {
        $updated = $this->bookingLifecycleService->markNoShow($booking);

        return new AdminBookingResource($this->loadBookingRelations($updated));
    }

    public function updateTravelFee(UpdateBookingTravelFeeRequest $request, Booking $booking): AdminBookingResource
    {
        $updated = $this->bookingService->updateTravelFeeByAdmin(
            $booking,
            (int) $request->validated('travel_fee_centavos')
        );

        return new AdminBookingResource($this->loadBookingRelations($updated));
    }

    private function loadBookingRelations(Booking $booking): Booking
    {
        return $booking->load(['user', ...Booking::DETAIL_RELATIONS]);
    }
}
