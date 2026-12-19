<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Booking\PresignInspoMediaRequest;
use App\Http\Requests\Booking\StoreBookingInspoRequest;
use App\Http\Resources\BookingInspoMediaResource;
use App\Http\Resources\PresignedUploadResource;
use App\Models\Booking;
use App\Models\BookingInspoMedia;
use App\Services\Booking\BookingInspoService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Gate;

class BookingInspoMediaController extends Controller
{
    public function __construct(private readonly BookingInspoService $bookingInspoService) {}

    public function presign(PresignInspoMediaRequest $request, Booking $booking): PresignedUploadResource
    {
        Gate::authorize('manage', $booking);

        return new PresignedUploadResource(
            $this->bookingInspoService->presignUpload(
                $booking,
                $request->validated('mime_type'),
                (int) $request->validated('file_size_bytes'),
            )
        );
    }

    public function store(StoreBookingInspoRequest $request, Booking $booking): JsonResponse
    {
        Gate::authorize('manage', $booking);

        $media = $this->bookingInspoService->attach($booking, $request->validated());

        return (new BookingInspoMediaResource($media))
            ->response()
            ->setStatusCode(201);
    }

    public function destroy(Booking $booking, BookingInspoMedia $inspoMedia): Response
    {
        Gate::authorize('manage', $booking);

        $this->bookingInspoService->detach($booking, $inspoMedia);

        return response()->noContent();
    }
}
