import { ClipboardList, Plus } from 'lucide-react';
import { useState } from 'react';
import type { Service, ServiceAddon } from '../../../shared/types/catalog.types';
import { PortalButton } from '../../../shared/ui/PortalButton';
import { PortalEmptyState } from '../../../shared/ui/PortalEmptyState';
import { PortalModal } from '../../../shared/ui/PortalModal';
import { PortalPageHeader } from '../../../shared/ui/PortalPageHeader';
import { AddonEditorModal } from '../components/AddonEditorModal';
import { ServiceCatalogItem } from '../components/ServiceCatalogItem';
import { ServiceEditorModal } from '../components/ServiceEditorModal';
import { ServiceAddonRow } from '../components/services/ServiceAddonRow';
import { ServicesCatalogSkeleton } from '../components/services/ServicesCatalogSkeleton';
import { useAdminServices } from '../hooks/useAdminServices';

type PendingDeleteTarget =
  | { kind: 'service'; service: Service }
  | { kind: 'addon'; addon: ServiceAddon }
  | null;

function findAddonById(
  services: Service[],
  globalAddons: ServiceAddon[],
  addonId: string,
): ServiceAddon | null {
  const fromGlobal = globalAddons.find((addon) => addon.id === addonId);
  if (fromGlobal) {
    return fromGlobal;
  }
  for (const service of services) {
    const match = service.addons.find((addon) => addon.id === addonId);
    if (match) {
      return match;
    }
  }
  return null;
}

export function AdminServicesPage() {
  const {
    data: services = [],
    globalAddons,
    isLoading,
    isError,
    refetch,
    createServiceMutation,
    updateServiceMutation,
    deleteServiceMutation,
    reorderServiceMutation,
    upsertAddonMutation,
    toggleAddonMutation,
    deleteAddonMutation,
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
  const [pendingDelete, setPendingDelete] = useState<PendingDeleteTarget>(null);

  const openCreateService = () => {
    setEditingService(null);
    setServiceModalOpen(true);
  };

  const openEditService = (service: Service) => {
    setEditingService(service);
    setServiceModalOpen(true);
  };

  const openCreateAddon = (defaultServiceId: string | null) => {
    setEditingAddon(null);
    setAddonDefaultServiceId(defaultServiceId);
    setAddonModalOpen(true);
  };

  const openEditAddon = (addon: ServiceAddon) => {
    setEditingAddon(addon);
    setAddonDefaultServiceId(addon.service_id);
    setAddonModalOpen(true);
  };

  const requestDeleteAddon = (addonId: string) => {
    const match = findAddonById(services, globalAddons, addonId);
    if (match) {
      setPendingDelete({ kind: 'addon', addon: match });
    }
  };

  const handleCloseDeleteModal = () => {
    if (!isMutating) {
      setPendingDelete(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!pendingDelete || isMutating) {
      return;
    }
    try {
      if (pendingDelete.kind === 'service') {
        await deleteServiceMutation.mutateAsync(pendingDelete.service.id);
      } else {
        await deleteAddonMutation.mutateAsync(pendingDelete.addon.id);
      }
      setPendingDelete(null);
    } catch {
      return;
    }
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
              disabled={isMutating}
              onClick={() => openCreateAddon(null)}
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Add add-on</span>
            </PortalButton>
            <PortalButton
              variant="primary"
              size="sm"
              disabled={isMutating}
              onClick={openCreateService}
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Add service</span>
            </PortalButton>
          </>
        }
      />

      {isError ? (
        <PortalEmptyState
          icon={<ClipboardList className="h-4 w-4" aria-hidden="true" />}
          title="Can't load your services right now"
          description="Check your internet connection and reload your service menu."
          actionLabel="Reload services"
          onAction={() => {
            void refetch();
          }}
        />
      ) : isLoading ? (
        <ServicesCatalogSkeleton />
      ) : (
        <div className="space-y-6">
          {services.length === 0 ? (
            <PortalEmptyState
              icon={<ClipboardList className="h-4 w-4" aria-hidden="true" />}
              title="No makeup packages yet"
              description="Add your first package (like Bridal, Debut, or Soft Glam) so clients can browse your rates and book online."
              actionLabel="Add your first service"
              onAction={openCreateService}
            />
          ) : (
            <section
              aria-label="Service packages catalog"
              className="overflow-hidden rounded-lg border border-border-warm/70 bg-cream"
            >
              <div className="flex items-center justify-between gap-2 border-b border-border-warm/60 bg-cream px-4 py-2.5 sm:px-5">
                <p className="text-xs font-medium text-taupe tabular-nums">
                  {activeCount} active · {services.length} total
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
                    onEditService={() => openEditService(service)}
                    onToggleServiceActive={() => {
                      updateServiceMutation.mutate({
                        serviceId: service.id,
                        payload: { is_active: !service.is_active },
                      });
                    }}
                    onDeleteService={() => {
                      setPendingDelete({ kind: 'service', service });
                    }}
                    onAddAddon={() => openCreateAddon(service.id)}
                    onEditAddon={openEditAddon}
                    onToggleAddonActive={(addonId) => {
                      toggleAddonMutation.mutate(addonId);
                    }}
                    onDeleteAddon={requestDeleteAddon}
                  />
                ))}
              </div>
            </section>
          )}

          {services.length === 0 && globalAddons.length > 0 && (
            <section
              aria-label="Global add-ons"
              className="overflow-hidden rounded-lg border border-border-warm/70 bg-cream"
            >
              <div className="flex items-center justify-between gap-2 border-b border-border-warm/60 bg-cream px-4 py-2.5 sm:px-5">
                <p className="text-xs font-medium text-taupe tabular-nums">
                  Global add-ons ({globalAddons.length})
                </p>
              </div>
              <div className="divide-y divide-border-warm/70 px-4 sm:px-5">
                {globalAddons.map((addon) => (
                  <ServiceAddonRow
                    key={addon.id}
                    addon={addon}
                    isMutating={isMutating}
                    onEditAddon={openEditAddon}
                    onToggleAddonActive={(addonId) => {
                      toggleAddonMutation.mutate(addonId);
                    }}
                    onDeleteAddon={requestDeleteAddon}
                  />
                ))}
              </div>
            </section>
          )}
        </div>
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

      <PortalModal
        isOpen={pendingDelete !== null}
        onClose={handleCloseDeleteModal}
        title={
          pendingDelete?.kind === 'service'
            ? 'Delete service package'
            : 'Delete add-on'
        }
        description={
          pendingDelete?.kind === 'service'
            ? `Remove "${pendingDelete.service.name}" from your catalog? Services referenced by existing bookings cannot be deleted. Deactivate them instead.`
            : pendingDelete?.kind === 'addon'
              ? `Remove "${pendingDelete.addon.name}" from your catalog? Add-ons linked to existing bookings cannot be deleted. Disable them instead.`
              : undefined
        }
        size="sm"
        footer={
          <div className="flex flex-wrap items-center justify-end gap-2.5">
            <PortalButton
              variant="secondary"
              size="md"
              disabled={isMutating}
              onClick={handleCloseDeleteModal}
            >
              Cancel
            </PortalButton>
            <PortalButton
              variant="danger"
              size="md"
              disabled={isMutating}
              onClick={() => {
                void handleConfirmDelete();
              }}
            >
              Delete
            </PortalButton>
          </div>
        }
      >
        <p className="text-sm text-taupe">
          This action removes the item from your active service configuration.
        </p>
      </PortalModal>
    </div>
  );
}
