<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Booking\CancelBookingRequest;
use App\Http\Requests\Booking\IndexBookingsRequest;
use App\Http\Requests\Booking\StoreBookingRequest;
use App\Http\Resources\AdminBookingResource;
use App\Http\Resources\BookingResource;
use App\Models\Booking;
use App\Services\Booking\BookingLifecycleService;
use App\Services\Booking\BookingService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Facades\Gate;

class BookingController extends Controller
{
    public function __construct(
        private readonly BookingService $bookingService,
        private readonly BookingLifecycleService $bookingLifecycleService,
    ) {}

    public function index(IndexBookingsRequest $request): AnonymousResourceCollection
    {
        $result = $this->bookingService->listForClient(
            $request->user(),
            $request->validated('status'),
            $request->resolvedPerPage(),
        );

        return BookingResource::collection($result['bookings'])->additional([
            'meta' => [
                'bucket_counts' => $result['bucket_counts'],
            ],
            'priority_booking' => $result['priority_booking'] !== null
                ? (new BookingResource($result['priority_booking']))->resolve($request)
                : null,
        ]);
    }

    public function store(StoreBookingRequest $request): JsonResponse
    {
        $booking = $this->bookingService->create($request->user(), $request->validated());

        return (new BookingResource($booking->load(Booking::DETAIL_RELATIONS)))
            ->response()
            ->setStatusCode(201);
    }

    public function show(Request $request, Booking $booking): BookingResource|AdminBookingResource
    {
        Gate::authorize('view', $booking);

        if ($request->user()->isAdmin()) {
            return new AdminBookingResource($booking->load(['user', ...Booking::DETAIL_RELATIONS]));
        }

        return new BookingResource($booking->load(Booking::DETAIL_RELATIONS));
    }

    public function cancel(CancelBookingRequest $request, Booking $booking): BookingResource
    {
        Gate::authorize('manage', $booking);

        $updated = $this->bookingLifecycleService->cancelByClient($booking, $request->validated('reason'));

        return new BookingResource($updated->load(Booking::DETAIL_RELATIONS));
    }
}
