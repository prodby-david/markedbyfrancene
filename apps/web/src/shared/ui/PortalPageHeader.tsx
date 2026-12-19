import type { PortalPageHeaderProps } from '../types/ui.types';

export function PortalPageHeader({
  title,
  description,
  actions,
}: PortalPageHeaderProps) {
  return (
    <header className="flex flex-col gap-3 border-b border-border-warm/80 pb-5 md:flex-row md:items-end md:justify-between">
      <div className="min-w-0">
        <h1 className="font-sans text-[1.375rem] font-semibold leading-[1.2] tracking-[-0.025em] text-balance text-espresso sm:text-2xl">
          {title}
        </h1>
        <p className="mt-1 max-w-3xl text-sm font-normal leading-[1.45] text-pretty text-taupe tabular-nums">
          {description}
        </p>
      </div>
      {actions && (
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          {actions}
        </div>
      )}
    </header>
  );
}
