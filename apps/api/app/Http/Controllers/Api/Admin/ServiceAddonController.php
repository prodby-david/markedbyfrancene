<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StoreServiceAddonRequest;
use App\Http\Requests\Admin\UpdateServiceAddonRequest;
use App\Http\Resources\ServiceAddonResource;
use App\Models\ServiceAddon;
use App\Services\Catalog\ServiceCatalogService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Response;

class ServiceAddonController extends Controller
{
    public function __construct(
        private readonly ServiceCatalogService $serviceCatalogService,
    ) {}

    public function index(): AnonymousResourceCollection
    {
        return ServiceAddonResource::collection($this->serviceCatalogService->listAddons());
    }

    public function store(StoreServiceAddonRequest $request): JsonResponse
    {
        $addon = $this->serviceCatalogService->createAddon($request->validated());

        return (new ServiceAddonResource($addon))
            ->response()
            ->setStatusCode(201);
    }

    public function update(UpdateServiceAddonRequest $request, ServiceAddon $serviceAddon): ServiceAddonResource
    {
        return new ServiceAddonResource(
            $this->serviceCatalogService->updateAddon($serviceAddon, $request->validated()),
        );
    }

    public function destroy(ServiceAddon $serviceAddon): Response
    {
        $this->serviceCatalogService->deleteAddon($serviceAddon);

        return response()->noContent();
    }
}
