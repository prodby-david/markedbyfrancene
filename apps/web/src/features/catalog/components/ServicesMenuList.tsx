import {
  formatDurationMinutes,
  formatPhpFromCentavos,
} from '../../../shared/lib/currency';
import { StaggerGroup } from '../../../shared/motion/StaggerGroup';
import { StaggerItem } from '../../../shared/motion/StaggerItem';
import type { Service } from '../../../shared/types/catalog.types';
import { EmptyState } from '../../../shared/ui/EmptyState';
import { Skeleton } from '../../../shared/ui/Skeleton';

interface ServicesMenuListProps {
  services: Service[];
  isLoading: boolean;
  isError: boolean;
  onRetry: () => void;
}

export function ServicesMenuList({
  services,
  isLoading,
  isError,
  onRetry,
}: ServicesMenuListProps) {
  if (isError) {
    return (
      <div className="mt-8">
        <EmptyState
          title="Unable to load services right now"
          description="Please check your connection and try loading the service menu again."
          actionLabel="Reload services"
          onAction={onRetry}
        />
      </div>
    );
  }

  if (isLoading) {
    return (
      <ol
        aria-hidden="true"
        className="mt-8 divide-y divide-border-warm border-y border-border-warm"
      >
        {Array.from({ length: 4 }, (_, index) => (
          <li key={index} className="space-y-2 py-5">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <Skeleton className="h-5 w-48" />
              <Skeleton className="h-4 w-24" />
            </div>
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-4/5" />
            <Skeleton className="h-3.5 w-44" />
          </li>
        ))}
      </ol>
    );
  }

  if (services.length === 0) {
    return (
      <div className="mt-8">
        <EmptyState
          title="No services available yet"
          description="New hair and makeup packages will be listed here soon."
        />
      </div>
    );
  }

  return (
    <StaggerGroup mountImmediate delay={0.08}>
      <ol className="mt-8 divide-y divide-border-warm border-y border-border-warm">
        {services.map((service, index) => {
          const numberPrefix = String(index + 1).padStart(2, '0');
          return (
            <StaggerItem key={service.id} as="li" className="py-5">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="font-sans text-base font-bold leading-[1.3] tracking-tight text-espresso tabular-nums">
                  {numberPrefix}. {service.name}
                </h2>
                <span className="text-sm font-semibold text-rosewood tabular-nums">
                  From {formatPhpFromCentavos(service.base_price_centavos)}
                </span>
              </div>
              <p className="mt-1.5 text-sm font-normal leading-[1.48] text-taupe">
                {service.description}
              </p>
              <p className="mt-1.5 text-xs text-taupe tabular-nums">
                Duration: {formatDurationMinutes(service.duration_minutes)} ·
                Base deposit: {formatPhpFromCentavos(service.deposit_centavos)} (50% of total incl. add-ons &amp; travel)
              </p>
            </StaggerItem>
          );
        })}
      </ol>
    </StaggerGroup>
  );
}
