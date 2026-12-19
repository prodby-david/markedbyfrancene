import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '../lib/cn';
import type { PaginationMeta } from '../types/api.types';
import { PortalButton } from './PortalButton';

interface PaginationControlsProps {
  meta?: PaginationMeta;
  isFetching?: boolean;
  onPageChange: (page: number) => void;
  className?: string;
}

export function PaginationControls({
  meta,
  isFetching = false,
  onPageChange,
  className,
}: PaginationControlsProps) {
  if (!meta || meta.last_page <= 1) {
    return null;
  }

  const { current_page, last_page, total } = meta;
  const hasPrevious = current_page > 1;
  const hasNext = current_page < last_page;

  return (
    <nav
      aria-label="Pagination"
      className={cn(
        'flex flex-wrap items-center justify-between gap-3 border-t border-border-warm/60 bg-cream px-4 py-3 text-xs text-taupe sm:px-5',
        className,
      )}
    >
      <p className="font-medium tabular-nums">
        Page {current_page} of {last_page} · {total}{' '}
        {total === 1 ? 'item' : 'items'}
      </p>
      <div className="flex items-center gap-2">
        <PortalButton
          variant="secondary"
          size="sm"
          disabled={!hasPrevious || isFetching}
          onClick={() => onPageChange(current_page - 1)}
          aria-label="Go to previous page"
        >
          <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Previous</span>
        </PortalButton>
        <PortalButton
          variant="secondary"
          size="sm"
          disabled={!hasNext || isFetching}
          onClick={() => onPageChange(current_page + 1)}
          aria-label="Go to next page"
        >
          <span>Next</span>
          <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        </PortalButton>
      </div>
    </nav>
  );
}
