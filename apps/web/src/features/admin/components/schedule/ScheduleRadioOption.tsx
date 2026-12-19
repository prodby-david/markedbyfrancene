import { cn } from '../../../../shared/lib/cn';
import type { ScheduleRadioOptionProps } from '../../types/schedule.types';

export function ScheduleRadioOption({
  name,
  value,
  label,
  description,
  checked,
  disabled,
  tone = 'default',
  onSelect,
}: ScheduleRadioOptionProps) {
  return (
    <label
      className={cn(
        'flex cursor-pointer items-start gap-2.5 rounded-md border px-3 py-2.5 transition-colors',
        checked
          ? tone === 'accent'
            ? 'border-rosewood bg-blush-100/55'
            : 'border-espresso bg-sand/55'
          : 'border-border-warm/75 bg-cream hover:border-espresso/40',
      )}
    >
      <input
        type="radio"
        name={name}
        value={value}
        checked={checked}
        disabled={disabled}
        onChange={onSelect}
        className="mt-0.5 h-4 w-4 accent-rosewood cursor-pointer"
      />
      <span className="min-w-0">
        <span className="block text-sm font-medium text-espresso">{label}</span>
        <span className="block text-xs text-taupe">{description}</span>
      </span>
    </label>
  );
}
