import { ArrowRight } from 'lucide-react';
import { ButtonLink } from '../../../shared/ui/Button';
import type { LegalArticleContentProps } from '../types/legal.types';

export function LegalArticleContent({
  sections,
  companionLabel,
  companionTo,
}: LegalArticleContentProps) {
  return (
    <article className="min-w-0 lg:col-span-8">
      <ol className="divide-y divide-border-warm border-y border-border-warm">
        {sections.map((section) => (
          <li
            key={section.id}
            id={section.id}
            className="scroll-mt-24 py-7 first:pt-3"
          >
            <div className="flex items-baseline gap-3">
              <span className="shrink-0 font-display text-xl font-normal italic leading-none text-rosewood tabular-nums">
                {section.number}
              </span>
              <h2 className="min-w-0 font-sans text-lg font-semibold leading-[1.3] tracking-[-0.015em] text-espresso">
                {section.title}
              </h2>
            </div>

            <div className="mt-3.5 space-y-3 pl-0 sm:pl-9">
              {section.paragraphs.map((paragraph) => (
                <p
                  key={paragraph}
                  className="max-w-[65ch] text-sm font-normal leading-[1.48] text-taupe sm:text-[0.9375rem] tabular-nums"
                >
                  {paragraph}
                </p>
              ))}

              {section.bullets && (
                <ul className="max-w-[65ch] list-disc space-y-2 pl-5 pt-0.5 text-sm font-normal leading-[1.48] text-espresso marker:text-rosewood sm:text-[0.9375rem] tabular-nums">
                  {section.bullets.map((bullet) => (
                    <li key={bullet}>{bullet}</li>
                  ))}
                </ul>
              )}
            </div>
          </li>
        ))}
      </ol>

      <section
        aria-label="Questions and related links"
        className="mt-10 rounded-md border border-border-warm bg-sand/55 p-6"
      >
        <h2 className="font-sans text-base font-semibold leading-[1.3] text-espresso">
          Still have a question?
        </h2>
        <p className="mt-1.5 max-w-[58ch] text-sm font-normal leading-[1.48] text-taupe">
          Reach out anytime using our contact details in the footer below
          if something is unclear before you book or if you need help with
          your account.
        </p>

        <div className="mt-5 flex flex-wrap items-center gap-3">
          <ButtonLink to={companionTo} variant="primary" size="md">
            <span>{companionLabel}</span>
            <ArrowRight
              className="h-4 w-4 transition-transform duration-150 motion-reduce:transition-none motion-reduce:transform-none group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </ButtonLink>
          <ButtonLink to="/services" variant="secondary" size="md">
            Browse services
          </ButtonLink>
        </div>
      </section>
    </article>
  );
}
