import { motion } from 'motion/react';
import { Link } from 'react-router';
import { Reveal } from '../../../shared/motion/Reveal';
import { StaggerGroup } from '../../../shared/motion/StaggerGroup';
import { StaggerItem } from '../../../shared/motion/StaggerItem';
import { Container } from '../../../shared/ui/Container';
import { cardHoverLift, quickTransition } from '../../../shared/lib/motion';
import { referenceLooks } from '../constants/landingContent';
import { PortraitImageFrame } from './PortraitImageFrame';

export function FeaturedLooksSection() {
  return (
    <section
      id="looks"
      className="relative overflow-hidden border-t border-cream/15 bg-espresso py-20 text-cream sm:py-28"
    >
      <Container className="relative z-10">
        <Reveal className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-end lg:gap-10">
          <div className="lg:col-span-7">
            <h2 className="font-display text-[clamp(2.75rem,5.5vw,4.5rem)] font-normal italic leading-[0.98] tracking-[-0.02em] text-cream">
              find the perfect look for you
            </h2>
          </div>
          <div className="lg:col-span-5">
            <p className="max-w-[46ch] text-base font-normal leading-[1.5] text-cream/90">
              Every occasion is different, and your beauty look should reflect
              your personal style. Explore the available services and choose the
              one that suits your needs.
            </p>
          </div>
        </Reveal>

        <StaggerGroup className="mt-12 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:mt-16 lg:grid-cols-4 lg:gap-7 [&>*]:min-w-0">
          {referenceLooks.map((look, index) => (
            <StaggerItem key={look.id}>
              <motion.div whileHover={cardHoverLift} transition={quickTransition}>
                <Link to="/services" className="group block">
                  <Reveal variant="curtain" delay={index * 0.05}>
                    <PortraitImageFrame
                      src={look.imageUrl}
                      alt={look.title}
                      containerClassName="bg-sand/10"
                    />
                  </Reveal>
                  <h3 className="mt-4 font-display text-[1.625rem] font-normal italic leading-[1.12] tracking-[-0.015em] text-cream transition-colors group-hover:text-blush-400">
                    {look.title}
                  </h3>
                  <p className="mt-2 text-sm font-normal leading-[1.48] text-cream/90">
                    {look.description}
                  </p>
                </Link>
              </motion.div>
            </StaggerItem>
          ))}
        </StaggerGroup>
      </Container>
    </section>
  );
}
