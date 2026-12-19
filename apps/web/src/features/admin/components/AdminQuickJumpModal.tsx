import { PortalModal } from '../../../shared/ui/PortalModal';
import { PortalSearchInput } from '../../../shared/ui/PortalSearchInput';
import { useQuickJumpSearch } from '../hooks/useQuickJumpSearch';
import type { AdminQuickJumpModalProps } from '../types/adminBookings.types';
import { QuickJumpResultsList } from './bookings/QuickJumpResultsList';

function QuickJumpBody({
  pendingVerificationsCount,
  onNavigateRoute,
  onInspectBooking,
}: Omit<AdminQuickJumpModalProps, 'isOpen' | 'onClose'>) {
  const {
    query,
    normalizedQuery,
    matchingRoutes,
    matchingBookings,
    totalResults,
    boundedIndex,
    setActiveIndex,
    handleQueryChange,
    handleKeyDown,
  } = useQuickJumpSearch(true, onNavigateRoute, onInspectBooking);

  return (
    <div className="space-y-4">
      <PortalSearchInput
        id="admin-quick-jump-input"
        label="Jump to an admin section or search bookings"
        autoFocus
        value={query}
        onChange={(event) => handleQueryChange(event.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="Jump to a page or find a client booking..."
      />

      <QuickJumpResultsList
        normalizedQuery={normalizedQuery}
        matchingRoutes={matchingRoutes}
        matchingBookings={matchingBookings}
        totalResults={totalResults}
        boundedIndex={boundedIndex}
        pendingVerificationsCount={pendingVerificationsCount}
        onHighlight={setActiveIndex}
        onNavigateRoute={onNavigateRoute}
        onInspectBooking={onInspectBooking}
      />
    </div>
  );
}

export function AdminQuickJumpModal(props: AdminQuickJumpModalProps) {
  const { isOpen, onClose, ...bodyProps } = props;

  return (
    <PortalModal
      isOpen={isOpen}
      onClose={onClose}
      title="Quick jump"
      description="Jump to a page or find a client booking."
      size="lg"
      footer={
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-taupe">
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-1">
              <kbd className="rounded border border-border-warm/85 bg-cream px-1.5 py-0.5 font-sans text-xs leading-none text-espresso">
                ↑↓
              </kbd>
              <span>move</span>
            </span>
            <span className="inline-flex items-center gap-1">
              <kbd className="rounded border border-border-warm/85 bg-cream px-1.5 py-0.5 font-sans text-xs leading-none text-espresso">
                ↵
              </kbd>
              <span>open</span>
            </span>
            <span className="hidden items-center gap-1 sm:inline-flex">
              <kbd className="rounded border border-border-warm/85 bg-cream px-1.5 py-0.5 font-sans text-xs leading-none text-espresso">
                [
              </kbd>
              <span>sidebar</span>
            </span>
          </div>
          <span className="inline-flex items-center gap-1">
            <kbd className="rounded border border-border-warm/85 bg-cream px-1.5 py-0.5 font-sans text-xs leading-none text-espresso">
              Esc
            </kbd>
            <span>close</span>
          </span>
        </div>
      }
    >
      <QuickJumpBody {...bodyProps} />
    </PortalModal>
  );
}
