import { Container } from '../../../shared/ui/Container';
import type { LegalDocumentViewProps } from '../types/legal.types';
import { LegalArticleContent } from './LegalArticleContent';
import { LegalDocumentHeader } from './LegalDocumentHeader';
import { LegalTableOfContents } from './LegalTableOfContents';

export function LegalDocumentView({ document }: LegalDocumentViewProps) {
  return (
    <div className="bg-cream pb-20 pt-12 text-espresso sm:pt-16">
      <Container>
        <LegalDocumentHeader document={document} />

        <section
          aria-label="Key points at a glance"
          className="mt-10 rounded-md border border-border-warm bg-sand/55 p-5 sm:p-6"
        >
          <p className="text-xs font-semibold text-rosewood">At a glance</p>
          <dl className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {document.keyPoints.map((point) => (
              <div
                key={point.label}
                className="min-w-0 rounded-md border border-border-warm bg-cream p-4"
              >
                <dt className="text-sm font-semibold leading-[1.3] text-espresso tabular-nums">
                  {point.label}
                </dt>
                <dd className="mt-1.5 text-xs font-normal leading-[1.48] text-taupe tabular-nums">
                  {point.detail}
                </dd>
              </div>
            ))}
          </dl>
        </section>

        <div className="mt-10 grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-12">
          <LegalTableOfContents sections={document.sections} />
          <LegalArticleContent
            sections={document.sections}
            companionLabel={document.companionLabel}
            companionTo={document.companionTo}
          />
        </div>
      </Container>
    </div>
  );
}
