import { Plus, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { PortalButton } from '../../../components/ui/PortalButton';
import { PortalEmptyState } from '../../../components/ui/PortalEmptyState';
import { PortalPageHeader } from '../../../components/ui/PortalPageHeader';
import { Skeleton } from '../../../components/ui/Skeleton';
import type { Service, ServiceAddon } from '../../../types/catalog.types';
import { AddonEditorModal } from '../components/AddonEditorModal';
import { ServiceCatalogItem } from '../components/ServiceCatalogItem';
import { ServiceEditorModal } from '../components/ServiceEditorModal';
import { useAdminServices } from '../hooks/useAdminServices';

export function AdminServicesPage() {
  const {
    data: services = [],
    isLoading,
    isError,
    refetch,
    createServiceMutation,
    updateServiceMutation,
    reorderServiceMutation,
    upsertAddonMutation,
    toggleAddonMutation,
    isMutating,
  } = useAdminServices();

  const [expandedServiceId, setExpandedServiceId] = useState<string | null>(
    null,
  );
  const [serviceModalOpen, setServiceModalOpen] = useState(false);
  const [editingService, setEditingService] = useState<Service | null>(null);
  const [addonModalOpen, setAddonModalOpen] = useState(false);
  const [editingAddon, setEditingAddon] = useState<ServiceAddon | null>(null);
  const [addonDefaultServiceId, setAddonDefaultServiceId] = useState<
    string | null
  >(null);

  const openCreateService = () => {
    setEditingService(null);
    setServiceModalOpen(true);
  };

  const openCreateAddon = (defaultServiceId: string | null) => {
    setEditingAddon(null);
    setAddonDefaultServiceId(defaultServiceId);
    setAddonModalOpen(true);
  };

  const activeCount = services.filter((service) => service.is_active).length;

  return (
    <div className="space-y-7">
      <PortalPageHeader
        title="Services"
        description="Set your home-service makeup packages, prices, downpayments, and optional add-ons."
        actions={
          <>
            <PortalButton
              variant="secondary"
              size="sm"
              onClick={() => openCreateAddon(null)}
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>New add-on</span>
            </PortalButton>
            <PortalButton
              variant="primary"
              size="sm"
              onClick={openCreateService}
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>New service</span>
            </PortalButton>
          </>
        }
      />

      {isError ? (
        <PortalEmptyState
          icon={<Sparkles className="h-4 w-4" aria-hidden="true" />}
          title="Can't load your services right now"
          description="Check your internet connection and tap Try again."
          actionLabel="Try again"
          onAction={() => {
            void refetch();
          }}
        />
      ) : isLoading ? (
        <div className="space-y-4">
          {Array.from({ length: 4 }, (_, index) => (
            <Skeleton key={index} className="h-32 w-full" />
          ))}
        </div>
      ) : services.length === 0 ? (
        <PortalEmptyState
          icon={<Sparkles className="h-4 w-4" aria-hidden="true" />}
          title="No makeup packages yet"
          description="Add your first package—like Bridal, Debut, or Soft Glam—so clients can browse your rates and book online."
          actionLabel="Add your first service"
          onAction={openCreateService}
        />
      ) : (
        <section
          aria-label="Service packages catalog"
          className="overflow-hidden rounded-lg border border-border-warm/85 bg-cream"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border-warm/75 bg-cream px-4 py-3 sm:px-5">
            <h2 className="font-sans text-[0.9375rem] font-semibold leading-[1.3] tracking-[-0.015em] text-espresso">
              Service packages
            </h2>
            <p className="text-xs font-medium text-taupe tabular-nums">
              {activeCount} active of {services.length} total
            </p>
          </div>

          <div className="divide-y divide-border-warm/70">
            {services.map((service, index) => (
              <ServiceCatalogItem
                key={service.id}
                service={service}
                index={index}
                totalCount={services.length}
                isExpanded={expandedServiceId === service.id}
                isMutating={isMutating}
                onToggleExpand={() =>
                  setExpandedServiceId(
                    expandedServiceId === service.id ? null : service.id,
                  )
                }
                onReorder={(direction) => {
                  reorderServiceMutation.mutate({
                    serviceId: service.id,
                    direction,
                  });
                }}
                onEditService={() => {
                  setEditingService(service);
                  setServiceModalOpen(true);
                }}
                onToggleServiceActive={() => {
                  updateServiceMutation.mutate({
                    serviceId: service.id,
                    payload: { is_active: !service.is_active },
                  });
                }}
                onAddAddon={() => openCreateAddon(service.id)}
                onEditAddon={(addon) => {
                  setEditingAddon(addon);
                  setAddonDefaultServiceId(addon.service_id);
                  setAddonModalOpen(true);
                }}
                onToggleAddonActive={(addonId) => {
                  toggleAddonMutation.mutate(addonId);
                }}
              />
            ))}
          </div>
        </section>
      )}

      <ServiceEditorModal
        isOpen={serviceModalOpen}
        initialService={editingService}
        isSaving={isMutating}
        onClose={() => setServiceModalOpen(false)}
        onSubmit={async (payload, serviceId) => {
          if (serviceId !== undefined) {
            await updateServiceMutation.mutateAsync({ serviceId, payload });
          } else {
            await createServiceMutation.mutateAsync(payload);
          }
        }}
      />

      <AddonEditorModal
        isOpen={addonModalOpen}
        services={services}
        initialAddon={editingAddon}
        defaultServiceId={addonDefaultServiceId}
        isSaving={isMutating}
        onClose={() => setAddonModalOpen(false)}
        onSubmit={async (payload, addonId) => {
          await upsertAddonMutation.mutateAsync({ payload, addonId });
        }}
      />
    </div>
  );
}
