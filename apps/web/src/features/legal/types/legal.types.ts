export type LegalDocumentKind = 'terms' | 'privacy';

export interface LegalKeyPoint {
  readonly label: string;
  readonly detail: string;
}

export interface LegalSection {
  readonly id: string;
  readonly number: string;
  readonly title: string;
  readonly paragraphs: readonly string[];
  readonly bullets?: readonly string[];
}

export interface LegalDocumentContent {
  readonly kind: LegalDocumentKind;
  readonly eyebrow: string;
  readonly title: string;
  readonly summary: string;
  readonly lastUpdated: string;
  readonly keyPoints: readonly LegalKeyPoint[];
  readonly sections: readonly LegalSection[];
  readonly companionLabel: string;
  readonly companionTo: string;
}

export interface LegalDocumentViewProps {
  readonly document: LegalDocumentContent;
}

export interface LegalDocumentHeaderProps {
  readonly document: LegalDocumentContent;
}

export interface LegalTableOfContentsProps {
  readonly sections: readonly LegalSection[];
}

export interface LegalArticleContentProps {
  readonly sections: readonly LegalSection[];
  readonly companionLabel: string;
  readonly companionTo: string;
}
