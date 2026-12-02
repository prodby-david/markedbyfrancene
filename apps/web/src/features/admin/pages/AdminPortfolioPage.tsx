import { Image, Plus } from 'lucide-react';
import { useMemo, useState } from 'react';
import { PortalButton } from '../../../components/ui/PortalButton';
import { PortalEmptyState } from '../../../components/ui/PortalEmptyState';
import { PortalPageHeader } from '../../../components/ui/PortalPageHeader';
import { Skeleton } from '../../../components/ui/Skeleton';
import type { PortfolioItem } from '../../../types/catalog.types';
import { AdminFilterPills } from '../components/AdminFilterPills';
import { AdminPortfolioCard } from '../components/AdminPortfolioCard';
import { PortfolioEditorModal } from '../components/PortfolioEditorModal';
import { portfolioVisibilityFilterOptions } from '../data/adminNavigation';
import { useAdminPortfolio } from '../hooks/useAdminPortfolio';
import { useAdminServices } from '../hooks/useAdminServices';
import type { PortfolioVisibilityFilter } from '../types/adminFeature.types';

export function AdminPortfolioPage() {
  const {
    data: items = [],
    isLoading,
    isError,
    refetch,
    createItemMutation,
    updateItemMutation,
    reorderItemMutation,
    deleteItemMutation,
    isMutating,
  } = useAdminPortfolio();

  const { data: services = [] } = useAdminServices();

  const [visibilityFilter, setVisibilityFilter] =
    useState<PortfolioVisibilityFilter>('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<PortfolioItem | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const openCreateModal = () => {
    setEditingItem(null);
    setModalOpen(true);
  };

  const publishedCount = useMemo(
    () => items.filter((item) => item.is_published).length,
    [items],
  );
  const draftCount = items.length - publishedCount;

  const filteredItems = useMemo(() => {
    if (visibilityFilter === 'published') {
      return items.filter((item) => item.is_published);
    }
    if (visibilityFilter === 'draft') {
      return items.filter((item) => !item.is_published);
    }
    return items;
  }, [items, visibilityFilter]);

  return (
    <div className="space-y-7">
      <PortalPageHeader
        title="Portfolio"
        description="Upload finished looks, link your makeup packages, and arrange what visitors see in your gallery."
        actions={
          <PortalButton variant="primary" size="sm" onClick={openCreateModal}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Add look</span>
          </PortalButton>
        }
      />

      {!isError && !isLoading && items.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <AdminFilterPills
            ariaLabel="Filter portfolio looks by visibility"
            options={portfolioVisibilityFilterOptions}
            activeValue={visibilityFilter}
            onChange={setVisibilityFilter}
            getCount={(value) =>
              value === 'all'
                ? items.length
                : value === 'published'
                  ? publishedCount
                  : draftCount
            }
          />
          <p className="text-xs font-medium text-taupe tabular-nums">
            Showing {filteredItems.length} of {items.length} looks
          </p>
        </div>
      )}

      {isError ? (
        <PortalEmptyState
          icon={<Image className="h-4 w-4" aria-hidden="true" />}
          title="Can't load your gallery right now"
          description="Check your internet connection and tap Try again."
          actionLabel="Try again"
          onAction={() => {
            void refetch();
          }}
        />
      ) : isLoading ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }, (_, index) => (
            <Skeleton key={index} className="aspect-[4/5] w-full" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <PortalEmptyState
          icon={<Image className="h-4 w-4" aria-hidden="true" />}
          title="Your gallery is empty"
          description="Upload photos of your favorite bridal, debut, or soft glam looks so visitors can see your style on the website."
          actionLabel="Upload your first look"
          onAction={openCreateModal}
        />
      ) : filteredItems.length === 0 ? (
        <PortalEmptyState
          icon={<Image className="h-4 w-4" aria-hidden="true" />}
          title="No looks match this filter"
          description="Switch back to All looks or upload a new photo to your gallery."
          actionLabel="Show all looks"
          onAction={() => setVisibilityFilter('all')}
        />
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filteredItems.map((item, index) => (
            <AdminPortfolioCard
              key={item.id}
              item={item}
              index={index}
              totalCount={filteredItems.length}
              isMutating={isMutating}
              isConfirmingDelete={confirmDeleteId === item.id}
              onReorder={(direction) => {
                reorderItemMutation.mutate({
                  itemId: item.id,
                  direction,
                });
              }}
              onEdit={() => {
                setEditingItem(item);
                setModalOpen(true);
              }}
              onTogglePublish={() => {
                updateItemMutation.mutate({
                  itemId: item.id,
                  payload: { is_published: !item.is_published },
                });
              }}
              onRequestDelete={() => setConfirmDeleteId(item.id)}
              onConfirmDelete={() => {
                deleteItemMutation.mutate(item.id, {
                  onSuccess: () => setConfirmDeleteId(null),
                });
              }}
              onCancelDelete={() => setConfirmDeleteId(null)}
            />
          ))}
        </div>
      )}

      <PortfolioEditorModal
        isOpen={modalOpen}
        services={services}
        initialItem={editingItem}
        isSaving={isMutating}
        onClose={() => setModalOpen(false)}
        onSubmit={async (payload, itemId) => {
          if (itemId !== undefined) {
            await updateItemMutation.mutateAsync({ itemId, payload });
          } else {
            await createItemMutation.mutateAsync(payload);
          }
        }}
      />
    </div>
  );
}
