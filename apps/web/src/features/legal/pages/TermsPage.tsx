import { LegalDocumentView } from '../components/LegalDocumentView';
import { termsDocument } from '../data/legalContent';

export function TermsPage() {
  return <LegalDocumentView document={termsDocument} />;
}
