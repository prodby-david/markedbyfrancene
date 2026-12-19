import type { LegalTableOfContentsProps } from '../types/legal.types';

export function LegalTableOfContents({ sections }: LegalTableOfContentsProps) {
  return (
    <aside className="lg:sticky lg:top-24 lg:col-span-4">
      <nav
        aria-label="On this page"
        className="rounded-md border border-border-warm bg-cream p-5"
      >
        <h2 className="font-sans text-sm font-semibold leading-[1.3] text-espresso">
          On this page
        </h2>
        <ol className="mt-3 flex flex-col gap-1">
          {sections.map((section) => (
            <li key={section.id} className="min-w-0">
              <a
                href={`#${section.id}`}
                className="group flex items-baseline gap-2.5 rounded-md px-2 py-1.5 text-sm font-normal leading-[1.4] text-taupe transition-colors duration-150 hover:bg-sand/70 hover:text-espresso active:translate-y-px focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rosewood"
              >
                <span className="shrink-0 font-display text-base italic text-rosewood tabular-nums">
                  {section.number}
                </span>
                <span className="min-w-0 break-words">
                  {section.title}
                </span>
              </a>
            </li>
          ))}
        </ol>
      </nav>
    </aside>
  );
}
