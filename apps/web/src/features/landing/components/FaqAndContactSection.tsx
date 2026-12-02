import { ChevronDown, Mail, MapPin, Phone } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import type { Variants } from 'motion/react';
import { Reveal } from '../../../components/motion/Reveal';
import { ButtonLink } from '../../../components/ui/Button';
import { Container } from '../../../components/ui/Container';
import { brandContact } from '../../../data/brand';
import { editorialEase, quickTransition } from '../../../lib/motion';
import { landingFaqs } from '../data/landingContent';
import { useFaqAccordion } from '../hooks/useFaqAccordion';

const accordionVariants: Variants = {
  collapsed: {
    opacity: 0,
    height: 0,
    transition: { duration: 0.18, ease: editorialEase },
  },
  expanded: {
    opacity: 1,
    height: 'auto',
    transition: { duration: 0.28, ease: editorialEase },
  },
};

export function FaqAndContactSection() {
  const { openId, toggleItem } = useFaqAccordion();

  return (
    <section
      id="faqs"
      className="bg-cream py-20 text-espresso sm:py-28"
    >
      <Container>
        <div className="grid grid-cols-1 items-start gap-14 lg:grid-cols-12 lg:gap-16">
          <Reveal className="lg:col-span-7">
            <h2 className="font-display text-[clamp(2.75rem,5.5vw,4.5rem)] font-normal italic leading-[0.98] tracking-[-0.02em] text-espresso">
              faq’s
            </h2>

            <div className="mt-8 divide-y divide-border-warm border-y border-border-warm">
              {landingFaqs.map((faq) => {
                const isOpen = openId === faq.id;
                const panelId = `${faq.id}-panel`;
                return (
                  <div key={faq.id}>
                    <button
                      type="button"
                      onClick={() => toggleItem(faq.id)}
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      className="group flex min-h-[56px] w-full items-center justify-between gap-4 py-4 text-left text-sm font-medium text-espresso transition-colors hover:text-rosewood cursor-pointer"
                    >
                      <span className="flex items-baseline gap-3.5">
                        <span className="font-display text-lg font-normal italic text-rosewood tabular-nums">
                          {faq.number}
                        </span>
                        <span>{faq.question}</span>
                      </span>
                      <motion.span
                        animate={{ rotate: isOpen ? 180 : 0 }}
                        transition={quickTransition}
                        className="inline-flex shrink-0"
                      >
                        <ChevronDown
                          aria-hidden="true"
                          className="h-4 w-4 text-rosewood transition-colors group-hover:text-espresso"
                        />
                      </motion.span>
                    </button>

                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          id={panelId}
                          key="content"
                          initial="collapsed"
                          animate="expanded"
                          exit="collapsed"
                          variants={accordionVariants}
                          className="overflow-hidden"
                        >
                          <div className="max-w-[60ch] pb-5 pl-8 pr-4 text-sm leading-[1.68] text-taupe tabular-nums">
                            <p>{faq.answer}</p>
                            {faq.bullets && (
                              <ul className="mt-2.5 list-disc space-y-1 pl-5 text-espresso/90">
                                {faq.bullets.map((bullet) => (
                                  <li key={bullet}>{bullet}</li>
                                ))}
                              </ul>
                            )}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </Reveal>

          <div className="flex flex-col gap-12 lg:sticky lg:top-28 lg:col-span-5">
            <Reveal delay={0.08}>
              <div
                id="contact"
                className="rounded-md border-t-2 border-t-champagne bg-espresso p-8 text-center text-cream sm:p-12"
              >
                <h3 className="font-display text-[clamp(2rem,3.5vw,2.625rem)] font-normal italic leading-[1.08] tracking-[-0.015em] text-cream">
                  Your Feedback Matters!
                </h3>
                <p className="mx-auto mt-4 max-w-[46ch] text-base leading-[1.7] tracking-[0.01em] text-cream/85">
                  Thank you for trusting me with your look! I’d love to hear about
                  your experience. How was your overall experience with my hair
                  and makeup service? Feel free to share what you loved and any
                  suggestions for improvement.
                </p>
                <div className="mt-8">
                  <ButtonLink
                    to="/reviews"
                    variant="cream"
                    size="lg"
                    fullWidth
                  >
                    Share your experience
                  </ButtonLink>
                </div>
              </div>
            </Reveal>

            <div className="flex flex-col items-center border-t border-border-warm pt-10 text-center">
              <p className="font-display text-5xl font-normal italic tracking-[-0.02em] text-espresso sm:text-6xl">
                {brandContact.artistName}
              </p>
              <p className="mt-2 text-xs font-medium uppercase tracking-[0.14em] text-taupe">
                {brandContact.roleTitle}
              </p>

              <ul className="mt-7 space-y-3 text-sm text-espresso">
                <li>
                  <a
                    href={brandContact.phoneHref}
                    className="inline-flex items-center gap-2.5 py-1 transition-colors hover:text-rosewood"
                  >
                    <Phone className="h-4 w-4 text-rosewood" aria-hidden="true" />
                    <span className="tabular-nums">{brandContact.phoneDisplay}</span>
                  </a>
                </li>
                <li>
                  <a
                    href={`mailto:${brandContact.email}`}
                    className="inline-flex items-center gap-2.5 py-1 transition-colors hover:text-rosewood"
                  >
                    <Mail className="h-4 w-4 text-rosewood" aria-hidden="true" />
                    <span>{brandContact.email}</span>
                  </a>
                </li>
                <li className="inline-flex items-center gap-2.5 py-1">
                  <MapPin className="h-4 w-4 text-rosewood" aria-hidden="true" />
                  <span>{brandContact.location}</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
