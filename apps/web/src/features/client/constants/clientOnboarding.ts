import type { ClientOnboardingStepContent } from '../types/clientFeature.types';

export const clientOnboardingSteps: readonly ClientOnboardingStepContent[] = [
  {
    key: 'verify_email',
    title: 'Verify your email address',
    description:
      'Confirm the verification link we sent to your inbox so you can complete reservations.',
    actionLabel: 'Resend link',
  },
  {
    key: 'book_session',
    title: 'Choose your look & slot',
    description:
      'Pick a makeup package, enter your venue address and optional one-way fare estimate, and choose an open slot.',
    actionLabel: 'Book session',
    to: '/book',
  },
  {
    key: 'upload_proofs',
    title: 'Complete your 50% deposit at checkout',
    description:
      'Finish uploading your downpayment receipt during the 15-minute checkout lock so Francene can verify and confirm your date.',
    actionLabel: 'View booking terms',
    to: '/terms',
  },
];
