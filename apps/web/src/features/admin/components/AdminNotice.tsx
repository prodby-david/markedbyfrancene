import { cn } from '../../../lib/cn';
import type { AdminNoticeProps } from '../types/adminFeature.types';

export function AdminNotice({ tone, message, className }: AdminNoticeProps) {
  return (
    <div
      role={tone === 'error' ? 'alert' : 'status'}
      className={cn(
        'rounded-md border px-4 py-3 text-sm font-medium',
        tone === 'error'
          ? 'border-rosewood bg-blush-100 text-rosewood'
          : 'border-champagne bg-sand/60 text-espresso',
        className,
      )}
    >
      {message}
    </div>
  );
}
