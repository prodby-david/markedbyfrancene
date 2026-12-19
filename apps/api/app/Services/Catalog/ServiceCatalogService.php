<?php

namespace App\Services\Catalog;

use App\Exceptions\ConflictException;
use App\Models\Service;
use App\Models\ServiceAddon;
use App\Services\SortOrderService;
use App\Support\DatabaseErrorClassifier;
use Illuminate\Database\QueryException;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class ServiceCatalogService
{
    public function __construct(
        private readonly SortOrderService $sortOrderService,
    ) {}

    /**
     * @return Collection<int, Service>
     */
    public function publicIndex(): Collection
    {
        $services = Service::query()
            ->where('is_active', true)
            ->with(['addons' => fn ($query) => $query->where('is_active', true)->orderBy('name')])
            ->orderBy('sort_order')
            ->orderBy('name')
            ->get();

        return $this->attachGlobalAddons($services, onlyActive: true);
    }

    public function publicShow(Service $service): Service
    {
        abort_unless($service->is_active, 404);

        $service->load(['addons' => fn ($query) => $query->where('is_active', true)->orderBy('name')]);
        $this->attachGlobalAddons(collect([$service]), onlyActive: true);

        return $service;
    }

    /**
     * @return Collection<int, Service>
     */
    public function adminIndex(): Collection
    {
        $services = Service::query()
            ->with(['addons' => fn ($query) => $query->orderBy('name')])
            ->orderBy('sort_order')
            ->orderBy('created_at')
            ->get();

        return $this->attachGlobalAddons($services, onlyActive: false);
    }

    /**
     * @param  array<string, mixed>  $data
     */
    public function create(array $data): Service
    {
        try {
            $service = DB::transaction(function () use ($data): Service {
                if (DB::getDriverName() === 'pgsql') {
                    DB::statement('SELECT pg_advisory_xact_lock(78241093)');
                }

                $data['slug'] = filled($data['slug'] ?? null)
                    ? Str::slug((string) $data['slug'])
                    : $this->uniqueSlug((string) $data['name']);

                if ($data['slug'] === '') {
                    throw ValidationException::withMessages([
                        'slug' => ['Provide a valid service name or URL slug with letters or numbers.'],
                    ]);
                }

                if (! array_key_exists('sort_order', $data) || $data['sort_order'] === null) {
                    $lastService = Service::query()
                        ->orderByDesc('sort_order')
                        ->lockForUpdate()
                        ->first(['sort_order']);

                    $data['sort_order'] = ((int) ($lastService?->sort_order ?? 0)) + 1;
                }

                return Service::query()->create($data);
            });
        } catch (QueryException $exception) {
            if (DatabaseErrorClassifier::isUniqueViolation($exception, 'slug')) {
                throw ValidationException::withMessages([
                    'slug' => ['The slug has already been taken.'],
                ]);
            }

            throw $exception;
        }

        $service->load(['addons' => fn ($query) => $query->orderBy('name')]);
        $this->attachGlobalAddons(collect([$service]), onlyActive: false);

        return $service;
    }

    /**
     * @param  array<string, mixed>  $data
     */
    public function update(Service $service, array $data): Service
    {
        unset($data['move']);

        if (array_key_exists('slug', $data) && blank($data['slug'])) {
            unset($data['slug']);
        } elseif (isset($data['slug'])) {
            $data['slug'] = Str::slug((string) $data['slug']);
        }

        try {
            $service->update($data);
        } catch (QueryException $exception) {
            if (DatabaseErrorClassifier::isUniqueViolation($exception, 'slug')) {
                throw ValidationException::withMessages([
                    'slug' => ['The slug has already been taken.'],
                ]);
            }

            throw $exception;
        }

        $service->refresh()->load(['addons' => fn ($query) => $query->orderBy('name')]);
        $this->attachGlobalAddons(collect([$service]), onlyActive: false);

        return $service;
    }

    /**
     * @return Collection<int, Service>
     */
    public function moveService(Service $service, string $direction): Collection
    {
        $this->sortOrderService->move(
            Service::class,
            $service->id,
            $direction,
            'created_at',
            'asc',
        );

        return $this->adminIndex();
    }

    public function deleteService(Service $service): void
    {
        try {
            DB::transaction(function () use ($service): void {
                $locked = Service::query()
                    ->whereKey($service->id)
                    ->lockForUpdate()
                    ->firstOrFail();

                if ($locked->bookings()->exists()) {
                    throw new ConflictException(
                        'Services with existing bookings cannot be deleted. Deactivate it instead.',
                        'service',
                        'Historical bookings reference this service.',
                    );
                }

                $locked->delete();
            });
        } catch (QueryException $exception) {
            if (DatabaseErrorClassifier::isForeignKeyViolation($exception)) {
                throw new ConflictException(
                    'Services with existing bookings or linked add-ons cannot be deleted. Deactivate it instead.',
                    'service',
                    'Existing records reference this service.',
                );
            }

            throw $exception;
        }
    }

    /**
     * @return Collection<int, ServiceAddon>
     */
    public function listAddons(): Collection
    {
        return ServiceAddon::query()
            ->orderBy('name')
            ->get();
    }

    /**
     * @param  array<string, mixed>  $data
     */
    public function createAddon(array $data): ServiceAddon
    {
        return ServiceAddon::query()->create($data);
    }

    /**
     * @param  array<string, mixed>  $data
     */
    public function updateAddon(ServiceAddon $serviceAddon, array $data): ServiceAddon
    {
        if (! empty($data['toggle_active'])) {
            $serviceAddon->update(['is_active' => ! $serviceAddon->is_active]);

            return $serviceAddon->refresh();
        }

        unset($data['toggle_active']);
        $serviceAddon->update($data);

        return $serviceAddon->refresh();
    }

    public function deleteAddon(ServiceAddon $serviceAddon): void
    {
        try {
            DB::transaction(function () use ($serviceAddon): void {
                $locked = ServiceAddon::query()
                    ->whereKey($serviceAddon->id)
                    ->lockForUpdate()
                    ->firstOrFail();

                if ($locked->bookingAddons()->exists()) {
                    throw new ConflictException(
                        'Add-ons referenced by existing bookings cannot be deleted. Deactivate it instead.',
                        'service_addon',
                        'Historical bookings reference this add-on.',
                    );
                }

                $locked->delete();
            });
        } catch (QueryException $exception) {
            if (DatabaseErrorClassifier::isForeignKeyViolation($exception)) {
                throw new ConflictException(
                    'Add-ons referenced by existing bookings cannot be deleted. Deactivate it instead.',
                    'service_addon',
                    'Historical bookings reference this add-on.',
                );
            }

            throw $exception;
        }
    }

    /**
     * @param  Collection<int, Service>  $services
     * @return Collection<int, Service>
     */
    private function attachGlobalAddons(Collection $services, bool $onlyActive = false): Collection
    {
        if ($services->isEmpty()) {
            return $services;
        }

        $globalAddons = ServiceAddon::query()
            ->whereNull('service_id')
            ->when($onlyActive, fn ($query) => $query->where('is_active', true))
            ->orderBy('name')
            ->get();

        return $services->each(function (Service $service) use ($globalAddons): void {
            $serviceAddons = $service->relationLoaded('addons')
                ? $service->addons
                : collect();

            $service->setRelation('addons', $serviceAddons->concat($globalAddons)->values());
        });
    }

    private function uniqueSlug(string $name): string
    {
        $base = Str::slug($name);
        if ($base === '') {
            $base = 'service';
        }
        $slug = $base;
        $counter = 2;

        while (Service::query()->where('slug', $slug)->lockForUpdate()->first(['id']) !== null) {
            $slug = "{$base}-{$counter}";
            $counter++;
        }

        return $slug;
    }
}
