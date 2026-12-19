<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StoreServiceRequest;
use App\Http\Requests\Admin\UpdateServiceRequest;
use App\Http\Resources\ServiceResource;
use App\Models\Service;
use App\Services\Catalog\ServiceCatalogService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Response;

class ServiceController extends Controller
{
    public function __construct(
        private readonly ServiceCatalogService $serviceCatalogService,
    ) {}

    public function index(): AnonymousResourceCollection
    {
        return ServiceResource::collection($this->serviceCatalogService->adminIndex());
    }

    public function store(StoreServiceRequest $request): JsonResponse
    {
        $service = $this->serviceCatalogService->create($request->validated());

        return (new ServiceResource($service))
            ->response()
            ->setStatusCode(201);
    }

    public function update(
        UpdateServiceRequest $request,
        Service $service,
    ): ServiceResource|AnonymousResourceCollection {
        $data = $request->validated();

        if (isset($data['move'])) {
            return ServiceResource::collection(
                $this->serviceCatalogService->moveService($service, $data['move']),
            );
        }

        return new ServiceResource(
            $this->serviceCatalogService->update($service, $data),
        );
    }

    public function destroy(Service $service): Response
    {
        $this->serviceCatalogService->deleteService($service);

        return response()->noContent();
    }
}
