import { Check, ClipboardList } from 'lucide-react';
import { PortalButton } from '../../../../shared/ui/PortalButton';
import { PortalEmptyState } from '../../../../shared/ui/PortalEmptyState';
import { Skeleton } from '../../../../shared/ui/Skeleton';
import { cn } from '../../../../shared/lib/cn';
import {
  formatDurationMinutes,
  formatPhpFromCentavos,
} from '../../../../shared/lib/currency';
import type { BookServiceStepProps } from '../../types/clientFeature.types';

export function BookServiceStep({
  services,
  selectedServiceId,
  isLoading,
  isError,
  onRetry,
  onSelectService,
}: BookServiceStepProps) {
  if (isError) {
    return (
      <PortalEmptyState
        icon={<ClipboardList className="h-4 w-4" aria-hidden="true" />}
        title="Unable to load service menu"
        description="Check your connection and reload active makeup packages."
        actionLabel="Reload services"
        onAction={onRetry}
      />
    );
  }

  if (isLoading) {
    return (
      <section
        aria-label="Loading makeup services"
        aria-busy="true"
        className="overflow-hidden rounded-lg border border-border-warm bg-cream"
      >
        <div className="space-y-1.5 border-b border-border-warm bg-sand/40 px-5 py-3.5">
          <Skeleton className="h-4 w-44" />
          <Skeleton className="h-3.5 w-72 max-w-full" />
        </div>
        <ul className="divide-y divide-border-warm">
          {Array.from({ length: 4 }, (_, idx) => (
            <li
              key={idx}
              className="flex flex-col gap-4 px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0 flex-1 space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <Skeleton className="h-5 w-44" />
                  <Skeleton className="h-5 w-20 rounded-full" />
                </div>
                <Skeleton className="h-3.5 w-full max-w-lg" />
                <Skeleton className="h-3.5 w-5/6 max-w-md" />
                <Skeleton className="h-3 w-48" />
              </div>
              <div className="flex shrink-0 items-center justify-between gap-4 sm:flex-col sm:items-end">
                <div className="space-y-1.5 sm:text-right">
                  <Skeleton className="h-5 w-20 sm:ml-auto" />
                  <Skeleton className="h-3.5 w-24 sm:ml-auto" />
                </div>
                <Skeleton className="h-10 w-28 sm:h-8" />
              </div>
            </li>
          ))}
        </ul>
      </section>
    );
  }

  if (services.length === 0) {
    return (
      <PortalEmptyState
        icon={<ClipboardList className="h-4 w-4" aria-hidden="true" />}
        title="No active services listed yet"
        description="Published makeup packages appear here as soon as they open for booking."
      />
    );
  }

  return (
    <section
      aria-label="Choose a makeup service"
      className="overflow-hidden rounded-lg border border-border-warm bg-cream"
    >
      <div className="border-b border-border-warm bg-sand/40 px-4 py-3.5 sm:px-5">
        <h2 className="font-sans text-sm font-semibold leading-[1.3] text-espresso">
          Choose your makeup service
        </h2>
        <p className="mt-0.5 text-xs font-normal leading-[1.45] text-taupe">
          Select one package to customize add-ons and inspect open times.
        </p>
      </div>

      <ul className="divide-y divide-border-warm">
        {services.map((service) => {
          const isSelected = service.id === selectedServiceId;

          return (
            <li
              key={service.id}
              className={cn(
                'flex flex-col gap-4 px-4 py-4 transition-colors duration-150 sm:flex-row sm:items-center sm:justify-between sm:px-5',
                isSelected ? 'bg-blush-100/45' : 'hover:bg-sand/30',
              )}
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="break-words font-sans text-base font-semibold leading-[1.3] text-espresso">
                    {service.name}
                  </span>
                  <span className="whitespace-nowrap rounded-full bg-sand px-2.5 py-0.5 text-xs font-medium text-espresso">
                    {service.category}
                  </span>
                </div>
                <p className="mt-1.5 max-w-[60ch] break-words text-xs font-normal leading-[1.45] text-taupe sm:text-sm">
                  {service.description}
                </p>
                <p className="mt-2 text-xs font-normal leading-[1.4] text-taupe tabular-nums">
                  {formatDurationMinutes(service.duration_minutes)} · Home / on-location service
                </p>
              </div>

              <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 sm:flex-col sm:items-end tabular-nums">
                <div className="sm:text-right">
                  <p className="font-sans text-base font-semibold leading-[1.3] text-espresso">
                    {formatPhpFromCentavos(service.base_price_centavos)}
                  </p>
                  <p className="mt-0.5 text-xs font-medium text-rosewood">
                    Est. base deposit {formatPhpFromCentavos(service.deposit_centavos)} (50% of booking total)
                  </p>
                </div>

                <PortalButton
                  variant={isSelected ? 'accent' : 'secondary'}
                  size="sm"
                  aria-pressed={isSelected}
                  onClick={() => onSelectService(service)}
                >
                  {isSelected && (
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  <span>{isSelected ? 'Selected' : 'Select package'}</span>
                </PortalButton>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
