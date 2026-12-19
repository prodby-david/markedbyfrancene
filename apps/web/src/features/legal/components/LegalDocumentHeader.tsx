import { FileText, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router';
import { cn } from '../../../shared/lib/cn';
import { Reveal } from '../../../shared/motion/Reveal';
import type { LegalDocumentHeaderProps } from '../types/legal.types';

const LEGAL_DOC_LINKS = [
  {
    kind: 'terms',
    to: '/terms',
    label: 'Terms & Conditions',
    icon: FileText,
  },
  {
    kind: 'privacy',
    to: '/privacy',
    label: 'Privacy Policy',
    icon: ShieldCheck,
  },
] as const;

export function LegalDocumentHeader({ document }: LegalDocumentHeaderProps) {
  return (
    <Reveal mountImmediate>
      <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl">
          <p className="text-sm font-medium text-rosewood">
            {document.eyebrow}
          </p>
          <h1 className="mt-2 font-display text-5xl font-normal italic leading-none tracking-[-0.02em] text-espresso sm:text-6xl lg:text-7xl">
            {document.title}
          </h1>
          <p className="mt-4 max-w-[58ch] text-sm font-normal leading-[1.48] text-taupe sm:text-base">
            {document.summary}
          </p>
          <p className="mt-3 text-xs font-medium text-taupe tabular-nums">
            Last updated: {document.lastUpdated}
          </p>
        </div>

        <nav
          aria-label="Legal documents"
          className="flex flex-wrap items-center gap-2"
        >
          {LEGAL_DOC_LINKS.map((item) => {
            const Icon = item.icon;
            const isCurrent = document.kind === item.kind;
            return (
              <Link
                key={item.to}
                to={item.to}
                aria-current={isCurrent ? 'page' : undefined}
                className={cn(
                  'inline-flex h-10 items-center gap-2 whitespace-nowrap rounded-md border px-4 text-sm font-medium transition-[background-color,border-color,color,transform] duration-150 motion-reduce:transition-none active:scale-[0.98] active:translate-y-px focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rosewood',
                  isCurrent
                    ? 'border-espresso bg-espresso text-cream'
                    : 'border-border-warm bg-cream text-espresso hover:border-rosewood hover:bg-sand/70',
                )}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>
    </Reveal>
  );
}
