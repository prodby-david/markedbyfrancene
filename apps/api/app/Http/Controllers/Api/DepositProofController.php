<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Booking\PresignDepositProofRequest;
use App\Http\Requests\Booking\StoreDepositProofRequest;
use App\Http\Resources\DepositProofResource;
use App\Http\Resources\PresignedUploadResource;
use App\Models\Booking;
use App\Services\DepositVerificationService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;

class DepositProofController extends Controller
{
    public function __construct(
        private readonly DepositVerificationService $depositVerificationService,
    ) {}

    public function presign(PresignDepositProofRequest $request, Booking $booking): PresignedUploadResource
    {
        Gate::authorize('manage', $booking);

        return new PresignedUploadResource(
            $this->depositVerificationService->presignUpload(
                $booking,
                $request->validated('mime_type'),
                (int) $request->validated('file_size_bytes'),
            )
        );
    }

    public function store(StoreDepositProofRequest $request, Booking $booking): JsonResponse
    {
        Gate::authorize('manage', $booking);

        $proof = $this->depositVerificationService->submitProof($booking, $request->validated());

        return (new DepositProofResource($proof))
            ->response()
            ->setStatusCode(201);
    }

    public function url(Request $request, Booking $booking): JsonResponse
    {
        Gate::authorize('viewDepositProof', $booking);

        $validated = $request->validate([
            'proof_id' => ['nullable', 'uuid'],
        ]);

        return response()->json([
            'data' => [
                'url' => $this->depositVerificationService->temporaryViewUrl(
                    $booking,
                    $validated['proof_id'] ?? null,
                ),
            ],
        ]);
    }
}
