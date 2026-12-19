import { Image as ImageIcon } from 'lucide-react';
import { PortalEmptyState } from '../../../../shared/ui/PortalEmptyState';
import type { BookingDrawerInspoSectionProps } from '../../types/adminBookings.types';
import { ShimmedImage } from '../../ui/ShimmedImage';

export function BookingDrawerInspoSection({
  inspoMedia,
}: BookingDrawerInspoSectionProps) {
  return (
    <section className="py-5">
      <h3 className="font-sans text-[0.9375rem] font-semibold leading-[1.3] tracking-[-0.015em] text-espresso tabular-nums">
        {inspoMedia.length > 0
          ? `Client inspiration (${inspoMedia.length})`
          : 'Client inspiration'}
      </h3>

      {inspoMedia.length === 0 ? (
        <div className="mt-3 rounded-md border border-border-warm/60 bg-sand/25">
          <PortalEmptyState
            compact
            framed={false}
            icon={<ImageIcon className="h-4 w-4" aria-hidden="true" />}
            title="No inspiration photos uploaded"
            description="This client didn't attach reference looks for this booking."
          />
        </div>
      ) : (
        <div className="mt-3 grid grid-cols-2 gap-3">
          {inspoMedia.map((media) => (
            <figure
              key={media.id}
              className="min-w-0 overflow-hidden rounded-md bg-sand/45"
            >
              {media.preview_url ? (
                <ShimmedImage
                  src={media.preview_url}
                  alt={media.caption ?? 'Client makeup inspiration photo'}
                  width={600}
                  height={750}
                  containerClassName="aspect-[4/5] w-full"
                  className="h-full w-full object-cover object-top"
                />
              ) : (
                <div className="flex aspect-[4/5] w-full flex-col items-center justify-center gap-1.5 bg-sand/60 p-3 text-center text-taupe">
                  <ImageIcon className="h-5 w-5" aria-hidden="true" />
                  <span className="text-xs font-medium">Preview unavailable</span>
                </div>
              )}
              {media.caption && (
                <figcaption className="px-2.5 py-2 text-xs text-taupe">
                  {media.caption}
                </figcaption>
              )}
            </figure>
          ))}
        </div>
      )}
    </section>
  );
}
