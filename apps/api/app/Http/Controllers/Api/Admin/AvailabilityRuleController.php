<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\UpdateAvailabilityRulesRequest;
use App\Http\Resources\AvailabilityRuleResource;
use App\Http\Resources\BookingConflictResource;
use App\Services\Availability\AvailabilityScheduleService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class AvailabilityRuleController extends Controller
{
    public function __construct(
        private readonly AvailabilityScheduleService $availabilityScheduleService,
    ) {}

    public function index(): AnonymousResourceCollection
    {
        return AvailabilityRuleResource::collection(
            $this->availabilityScheduleService->listWeeklyRules(),
        );
    }

    public function update(UpdateAvailabilityRulesRequest $request): JsonResponse
    {
        $result = $this->availabilityScheduleService->replaceWeeklyRules(
            $request->validated('rules'),
        );

        return response()->json([
            'data' => [
                'rules' => AvailabilityRuleResource::collection($result['rules'])->resolve($request),
                'conflicts' => BookingConflictResource::collection($result['conflicts'])->resolve($request),
            ],
        ]);
    }
}
