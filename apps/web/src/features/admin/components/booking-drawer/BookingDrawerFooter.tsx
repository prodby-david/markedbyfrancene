import { CheckCircle2, RefreshCw, ShieldCheck } from 'lucide-react';
import { PortalButton } from '../../../../shared/ui/PortalButton';
import type { BookingStatus } from '../../../../shared/types/booking.types';
import type { BookingDrawerFooterProps } from '../../types/adminBookings.types';

const terminalStatuses = new Set<BookingStatus>([
  'completed',
  'cancelled_by_client',
  'declined_by_admin',
  'expired',
  'no_show',
]);

export function BookingDrawerFooter({
  status,
  isMutating,
  onApprove,
  onOutcome,
  onOpenAction,
}: BookingDrawerFooterProps) {
  const isTerminal = terminalStatuses.has(status);

  return (
    <div className="border-t border-border-warm/75 bg-cream px-5 py-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:px-6">
      {isTerminal ? (
        <p className="text-xs text-taupe">
          This reservation is finalized and preserved for booking records.
        </p>
      ) : (
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-2">
            {status === 'pending_verification' && (
              <>
                <PortalButton
                  variant="accent"
                  size="sm"
                  disabled={isMutating}
                  onClick={() => {
                    void onApprove();
                  }}
                >
                  <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                  <span>Approve deposit</span>
                </PortalButton>
                <PortalButton
                  variant="secondary"
                  size="sm"
                  disabled={isMutating}
                  onClick={() => onOpenAction('reupload')}
                >
                  <RefreshCw className="h-4 w-4" aria-hidden="true" />
                  <span>Request re-upload</span>
                </PortalButton>
              </>
            )}

            {status === 'confirmed' && (
              <>
                <PortalButton
                  variant="primary"
                  size="sm"
                  disabled={isMutating}
                  onClick={() => {
                    void onOutcome('completed');
                  }}
                >
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  <span>Mark completed</span>
                </PortalButton>
                <PortalButton
                  variant="secondary"
                  size="sm"
                  disabled={isMutating}
                  onClick={() => {
                    void onOutcome('no_show');
                  }}
                >
                  Mark no-show
                </PortalButton>
              </>
            )}

            <PortalButton
              variant="secondary"
              size="sm"
              disabled={isMutating}
              onClick={() => onOpenAction('reschedule')}
            >
              Reschedule
            </PortalButton>
          </div>

          <PortalButton
            variant="danger"
            size="sm"
            disabled={isMutating}
            onClick={() => onOpenAction('decline')}
          >
            Decline
          </PortalButton>
        </div>
      )}
    </div>
  );
}
