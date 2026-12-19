import { useServicesQuery } from '../../../shared/hooks/useServicesQuery';
import { Reveal } from '../../../shared/motion/Reveal';
import { ButtonLink } from '../../../shared/ui/Button';
import { Container } from '../../../shared/ui/Container';
import { ServicesMenuList } from '../components/ServicesMenuList';

export function ServicesPage() {
  const { data: services = [], isLoading, isError, refetch } = useServicesQuery();

  return (
    <section id="services" className="bg-cream py-16 sm:py-20">
      <Container>
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-6">
            <Reveal mountImmediate>
              <h1 className="font-display text-5xl font-normal italic leading-none tracking-[-0.02em] text-espresso sm:text-6xl lg:text-7xl">
                services
              </h1>
            </Reveal>

            <ServicesMenuList
              services={services}
              isLoading={isLoading}
              isError={isError}
              onRetry={() => {
                void refetch();
              }}
            />

            <Reveal mountImmediate delay={0.16} className="mt-8 flex max-w-[504px] flex-col gap-3">
              <ButtonLink to="/book" variant="primary" size="lg" fullWidth>
                BOOK YOUR APPOINTMENT
              </ButtonLink>
            </Reveal>
          </div>

          <Reveal mountImmediate delay={0.12} className="lg:col-span-6">
            <div className="h-[460px] w-full overflow-hidden rounded-md bg-sand sm:h-[580px] lg:h-[640px]">
              <img
                src="/images/2.jpg"
                alt="Glamorous waves and rose-toned makeup artistry by Marked by Francene"
                loading="lazy"
                className="h-full w-full object-cover object-top"
              />
            </div>
          </Reveal>
        </div>
      </Container>
    </section>
  );
}
