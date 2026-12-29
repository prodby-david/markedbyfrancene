import { ChevronDown } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import type { Variants } from 'motion/react';
import { editorialEase, quickTransition } from '../../../shared/lib/motion';
import { Reveal } from '../../../shared/motion/Reveal';
import { landingFaqs } from '../constants/landingContent';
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

export function FaqAccordionList() {
  const { openId, toggleItem } = useFaqAccordion();

  return (
    <Reveal className="lg:col-span-7">
      <h2 className="font-display text-[clamp(2.75rem,5.5vw,4.5rem)] font-normal italic leading-[0.98] tracking-[-0.02em] text-espresso">
        faq&apos;s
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
                    <div className="max-w-[60ch] pb-5 pl-8 pr-4 text-sm font-normal leading-[1.5] text-taupe tabular-nums">
                      <p>{faq.answer}</p>
                      {faq.bullets && (
                        <ul className="mt-2.5 list-disc space-y-1 pl-5 text-espresso">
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
  );
}
