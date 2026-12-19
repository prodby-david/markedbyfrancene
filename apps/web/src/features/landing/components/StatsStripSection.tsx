import { Container } from '../../../shared/ui/Container';
import { artistStats } from '../constants/landingContent';

export function StatsStripSection() {
  return (
    <section
      aria-label="Artist highlights"
      className="border-b border-border-warm bg-sand py-7 sm:py-9"
    >
      <Container>
        <dl className="grid grid-cols-1 divide-y divide-border-warm text-center sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          {artistStats.map((stat) => (
            <div
              key={stat.label}
              className="flex flex-col items-center py-4 first:pt-0 last:pb-0 sm:px-6 sm:py-0"
            >
              <dt className="order-2 mt-2 text-xs font-semibold uppercase tracking-[0.14em] text-taupe">
                {stat.label}
              </dt>
              <dd className="order-1 font-display text-[clamp(2.5rem,4.5vw,3.5rem)] font-semibold leading-none tracking-[-0.02em] text-espresso tabular-nums">
                {stat.value}
              </dd>
            </div>
          ))}
        </dl>
      </Container>
    </section>
  );
}
