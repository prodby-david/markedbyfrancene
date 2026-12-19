<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StoreAvailabilityOverrideRequest;
use App\Http\Resources\AvailabilityOverrideResource;
use App\Http\Resources\BookingConflictResource;
use App\Models\AvailabilityOverride;
use App\Services\Availability\AvailabilityScheduleService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class AvailabilityOverrideController extends Controller
{
    public function __construct(
        private readonly AvailabilityScheduleService $availabilityScheduleService,
    ) {}

    public function index(): AnonymousResourceCollection
    {
        return AvailabilityOverrideResource::collection(
            $this->availabilityScheduleService->listOverrides(),
        );
    }

    public function store(StoreAvailabilityOverrideRequest $request): JsonResponse
    {
        $result = $this->availabilityScheduleService->upsertOverride($request->validated());

        return response()->json([
            'data' => [
                'override' => (new AvailabilityOverrideResource($result['override']))->resolve($request),
                'conflicts' => BookingConflictResource::collection($result['conflicts'])->resolve($request),
            ],
        ], 201);
    }

    public function destroy(Request $request, AvailabilityOverride $availabilityOverride): JsonResponse
    {
        $conflicts = $this->availabilityScheduleService->deleteOverride($availabilityOverride);

        return response()->json([
            'data' => [
                'conflicts' => BookingConflictResource::collection($conflicts)->resolve($request),
            ],
        ]);
    }
}
