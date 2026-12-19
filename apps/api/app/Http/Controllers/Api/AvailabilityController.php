<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Availability\AvailabilityCalendarRequest;
use App\Http\Requests\Availability\AvailabilitySlotsRequest;
use App\Http\Resources\AvailabilityCalendarResource;
use App\Http\Resources\AvailabilitySlotResource;
use App\Models\Service;
use App\Services\Availability\MonthlyScheduleService;
use App\Services\Availability\SlotAvailabilityService;
use Carbon\CarbonImmutable;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class AvailabilityController extends Controller
{
    public function __construct(
        private readonly SlotAvailabilityService $slotAvailabilityService,
        private readonly MonthlyScheduleService $monthlyScheduleService,
    ) {}

    public function calendar(AvailabilityCalendarRequest $request): AvailabilityCalendarResource
    {
        $validated = $request->validated();
        $service = Service::query()->findOrFail($validated['service_id']);
        $timezone = (string) config('booking.timezone', 'Asia/Manila');
        $manilaMonthStart = CarbonImmutable::createFromFormat('!Y-m', $validated['month'], $timezone)->startOfMonth();

        $summary = $this->monthlyScheduleService->getMonthSummary(
            $manilaMonthStart,
            $service,
            $validated['addon_ids'] ?? [],
        );

        return new AvailabilityCalendarResource($summary);
    }

    public function slots(AvailabilitySlotsRequest $request): AnonymousResourceCollection
    {
        $validated = $request->validated();
        $service = Service::query()->findOrFail($validated['service_id']);
        $manilaDate = CarbonImmutable::createFromFormat(
            '!Y-m-d',
            $validated['date'],
            (string) config('booking.timezone', 'Asia/Manila'),
        );

        $slots = $this->slotAvailabilityService->getOpenSlots(
            $manilaDate,
            $service,
            $validated['addon_ids'] ?? [],
        );

        return AvailabilitySlotResource::collection($slots);
    }
}
