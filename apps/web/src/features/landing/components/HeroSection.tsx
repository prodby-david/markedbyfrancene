import { motion } from 'motion/react';
import type { Transition, Variants } from 'motion/react';
import { ButtonLink } from '../../../shared/ui/Button';
import { Container } from '../../../shared/ui/Container';
import { editorialEase } from '../../../shared/lib/motion';
import { useHeroScrollMotion } from '../hooks/useHeroScrollMotion';

const heroEntranceTransition: Transition = {
  duration: 0.68,
  ease: editorialEase,
};

const heroCoverVariants: Variants = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.11, delayChildren: 0.06 },
  },
};

const heroItemVariants: Variants = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0, transition: heroEntranceTransition },
};

export function HeroSection() {
  const { sectionRef, portraitY, portraitScale } = useHeroScrollMotion();

  return (
    <section
      ref={sectionRef}
      id="home"
      className="relative flex min-h-[min(86svh,760px)] items-center overflow-hidden border-b border-border-warm bg-espresso text-cream"
    >
      <motion.img
        src="/images/bg.jpg"
        alt=""
        aria-hidden="true"
        fetchPriority="high"
        initial={{ opacity: 0.2 }}
        animate={{ opacity: 0.45 }}
        transition={heroEntranceTransition}
        style={{ y: portraitY, scale: portraitScale }}
        className="pointer-events-none absolute inset-0 h-full w-full object-cover object-[50%_35%]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-espresso/80 via-espresso/65 to-espresso/95"
      />

      <Container className="relative z-10 flex flex-col items-center py-20 text-center sm:py-28 lg:py-32">
        <motion.div
          initial="hidden"
          animate="visible"
          variants={heroCoverVariants}
          className="flex w-full flex-col items-center"
        >
          <motion.div variants={heroItemVariants} className="max-w-3xl">
            <h1 className="font-display text-[clamp(3.25rem,8vw,6rem)] font-normal italic leading-[0.94] tracking-[-0.025em] text-cream">
              get marked by francene
            </h1>
          </motion.div>

          <motion.div
            variants={heroItemVariants}
            className="mt-6 max-w-[54ch] space-y-3.5"
          >
            <p className="text-base font-normal leading-[1.5] text-cream/95 sm:text-lg">
              Professional hair and makeup services designed to help you feel
              confident, look your best, and enjoy every special moment.
            </p>
            <p className="text-base font-normal leading-[1.5] text-cream/90">
              Whether you’re preparing for an event, celebration, or photoshoot,
              let’s create a look that complements your style and makes you feel
              beautiful.
            </p>
          </motion.div>

          <motion.div
            variants={heroItemVariants}
            className="mt-10 flex w-full max-w-lg flex-col gap-3 sm:flex-row"
          >
            <ButtonLink
              to="/book"
              variant="rosewood"
              size="lg"
              fullWidth
              className="sm:whitespace-nowrap"
            >
              BOOK YOUR APPOINTMENT
            </ButtonLink>
            <ButtonLink
              to="/services"
              variant="outlineLight"
              size="lg"
              fullWidth
              className="sm:whitespace-nowrap"
            >
              MAKE AN INQUIRY
            </ButtonLink>
          </motion.div>
        </motion.div>
      </Container>
    </section>
  );
}
