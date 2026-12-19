import { LegalDocumentView } from '../components/LegalDocumentView';
import { privacyDocument } from '../data/legalContent';

export function PrivacyPage() {
  return <LegalDocumentView document={privacyDocument} />;
}
