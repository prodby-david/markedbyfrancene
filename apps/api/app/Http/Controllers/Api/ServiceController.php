<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\ServiceResource;
use App\Models\Service;
use App\Services\Catalog\ServiceCatalogService;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class ServiceController extends Controller
{
    public function __construct(
        private readonly ServiceCatalogService $serviceCatalogService,
    ) {}

    public function index(): AnonymousResourceCollection
    {
        return ServiceResource::collection($this->serviceCatalogService->publicIndex());
    }

    public function show(Service $service): ServiceResource
    {
        return new ServiceResource($this->serviceCatalogService->publicShow($service));
    }
}
