import { Container } from '../../../shared/ui/Container';
import { ContactFeedbackColumn } from './ContactFeedbackColumn';
import { FaqAccordionList } from './FaqAccordionList';

export function FaqAndContactSection() {
  return (
    <section
      id="faqs"
      className="bg-cream py-20 text-espresso sm:py-28"
    >
      <Container>
        <div className="grid grid-cols-1 items-start gap-14 lg:grid-cols-12 lg:gap-16">
          <FaqAccordionList />
          <ContactFeedbackColumn />
        </div>
      </Container>
    </section>
  );
}
