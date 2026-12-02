import { CalendarDays, CheckCircle2, Images, Sparkles } from 'lucide-react';
import { PortalButtonLink } from '../../../components/ui/PortalButton';
import type { AdminSetupChecklistProps } from '../types/adminFeature.types';

export function AdminSetupChecklist({
  hasServices,
  hasSchedule,
  hasPortfolio,
}: AdminSetupChecklistProps) {
  const steps = [
    {
      title: 'Add your makeup packages',
      description:
        'List your services—like Bridal, Debut, or Soft Glam—with prices and downpayment amounts.',
      done: hasServices,
      actionLabel: 'Add services',
      to: '/admin/services',
      icon: Sparkles,
    },
    {
      title: 'Set your open days and hours',
      description:
        'Choose which days you accept clients so people can only book when you are free.',
      done: hasSchedule,
      actionLabel: 'Set hours',
      to: '/admin/schedule',
      icon: CalendarDays,
    },
    {
      title: 'Upload photos of your work',
      description:
        'Share finished looks in your gallery so visitors can preview your makeup style.',
      done: hasPortfolio,
      actionLabel: 'Add photos',
      to: '/admin/portfolio',
      icon: Images,
    },
  ];

  const completedCount = steps.filter((step) => step.done).length;

  return (
    <section
      aria-label="Getting started with your booking desk"
      className="overflow-hidden rounded-lg border border-border-warm/85 bg-cream"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border-warm/75 px-4 py-3.5 sm:px-5">
        <div>
          <h2 className="font-sans text-[0.9375rem] font-semibold leading-[1.3] tracking-[-0.015em] text-espresso">
            Welcome to your artist desk
          </h2>
          <p className="mt-0.5 text-xs text-taupe">
            Complete these simple steps so clients can browse your rates and book online.
          </p>
        </div>
        <span className="rounded-full bg-sand/70 px-2.5 py-1 text-xs font-medium text-espresso tabular-nums">
          {completedCount} of {steps.length} ready
        </span>
      </div>

      <ol className="divide-y divide-border-warm/70">
        {steps.map((step) => {
          const StepIcon = step.icon;
          return (
            <li
              key={step.to}
              className="flex flex-col gap-3 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-5"
            >
              <div className="flex min-w-0 items-start gap-3">
                <span className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-sand/65 text-espresso">
                  {step.done ? (
                    <CheckCircle2
                      className="h-4 w-4 text-rosewood"
                      aria-hidden="true"
                    />
                  ) : (
                    <StepIcon
                      className="h-4 w-4 text-taupe"
                      aria-hidden="true"
                    />
                  )}
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-espresso">
                    {step.title}
                  </p>
                  <p className="mt-0.5 max-w-[60ch] text-xs leading-[1.5] text-pretty text-taupe">
                    {step.description}
                  </p>
                </div>
              </div>

              <div className="shrink-0 pl-11 sm:pl-0">
                {step.done ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-sand/70 px-2.5 py-1 text-xs font-medium text-espresso">
                    Ready
                  </span>
                ) : (
                  <PortalButtonLink to={step.to} variant="secondary" size="sm">
                    {step.actionLabel}
                  </PortalButtonLink>
                )}
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
