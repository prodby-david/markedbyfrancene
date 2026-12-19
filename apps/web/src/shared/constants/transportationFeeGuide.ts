export interface TransportationFeeStep {
  readonly number: string;
  readonly title: string;
  readonly description: string;
  readonly note?: string;
}

export const transportationFeeSteps: readonly TransportationFeeStep[] = [
  {
    number: '01.',
    title: 'Check your fare',
    description:
      'Open your preferred ride-hailing app and check the estimated one-way fare from Francene’s base (Taguig–Pasig) to your makeup appointment location.',
  },
  {
    number: '02.',
    title: 'Calculate the round-trip fee',
    description:
      'Multiply the estimated one-way fare by 2 to cover the round trip.',
    note: 'Example: ₱300 one-way × 2 = ₱600 round-trip transportation fee.',
  },
  {
    number: '03.',
    title: 'Enter your one-way estimate',
    description:
      'Enter your estimated one-way fare during booking so we can double it into your round-trip travel estimate and include 50% in your deposit preview.',
  },
  {
    number: '04.',
    title: 'Wait for fee confirmation',
    description:
      'Francene reviews your venue location and estimate and confirms the official round-trip fee on your booking so your total is clear with no unexpected charges.',
  },
];
