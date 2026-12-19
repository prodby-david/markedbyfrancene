import { ImagePlus, Trash2 } from 'lucide-react';
import { PortalButton } from '../../../../shared/ui/PortalButton';
import { PortalEmptyState } from '../../../../shared/ui/PortalEmptyState';
import { useHoldCountdown } from '../../hooks/useHoldCountdown';
import type { BookingInspoPanelProps } from '../../types/clientBookings.types';
import { canUploadInspo } from '../../utils/clientBookings';
import { BookingInspoUploadModal } from './BookingInspoUploadModal';

export function BookingInspoPanel({
  booking,
  isMutating,
  isModalOpen,
  onOpenModal,
  onCloseModal,
  onAttachInspo,
  onDeleteInspo,
}: BookingInspoPanelProps) {
  const holdCountdown = useHoldCountdown(
    booking.status === 'pending_deposit' ? booking.hold_expires_at : null,
  );
  const allowEdit =
    !holdCountdown.isExpired && canUploadInspo(booking);
  const canAddMore = allowEdit && booking.inspo_media.length < 5;

  return (
    <div className="space-y-4 py-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-sans text-sm font-semibold text-espresso tabular-nums">
          Look inspiration ({booking.inspo_media.length} / 5)
        </h3>
        {canAddMore && (
          <PortalButton
            variant="secondary"
            size="sm"
            disabled={isMutating}
            onClick={onOpenModal}
          >
            <ImagePlus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Add inspo photo</span>
          </PortalButton>
        )}
      </div>

      {booking.inspo_media.length === 0 ? (
        <div className="rounded-md bg-sand/35">
          <PortalEmptyState
            compact
            framed={false}
            icon={<ImagePlus className="h-4 w-4" aria-hidden="true" />}
            title="No inspiration photos attached yet"
            description="Share up to 5 reference looks so Francene can prepare matching shades and hair details."
          />
        </div>
      ) : (
        <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {booking.inspo_media.map((media) => (
            <li
              key={media.id}
              className="min-w-0 overflow-hidden rounded-md bg-sand/45 p-3"
            >
              {media.preview_url && (
                <div className="aspect-[4/3] w-full overflow-hidden rounded-md bg-sand">
                  <img
                    src={media.preview_url}
                    alt={media.caption ?? 'Client makeup inspiration photo'}
                    className="h-full w-full object-cover"
                  />
                </div>
              )}
              <div className="mt-2 flex items-center justify-between gap-2">
                <p className="min-w-0 flex-1 truncate text-xs text-espresso">
                  {media.caption ?? 'Uploaded look reference'}
                </p>
                {allowEdit && (
                  <PortalButton
                    variant="danger"
                    size="sm"
                    disabled={isMutating}
                    onClick={() => {
                      void onDeleteInspo(media.id).catch(() => undefined);
                    }}
                    aria-label="Remove inspiration photo"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </PortalButton>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}

      {canAddMore && (
        <BookingInspoUploadModal
          bookingId={booking.id}
          currentInspoCount={booking.inspo_media.length}
          isOpen={isModalOpen}
          isMutating={isMutating}
          onClose={onCloseModal}
          onAttachInspo={onAttachInspo}
        />
      )}
    </div>
  );
}
