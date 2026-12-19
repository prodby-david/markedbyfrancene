import type {
  ArtistStatItem,
  BookingStepItem,
  FaqItem,
  ReferenceLookCard,
} from '../types/landing.types';

export const artistStats: readonly ArtistStatItem[] = [
  { value: '100+', label: 'Satisfied Clients' },
  { value: '5+ Years', label: 'Beauty Experience' },
  { value: '99%', label: 'Positive Feedback' },
];

export const bookingJourneySteps: readonly BookingStepItem[] = [
  {
    title: 'Choose package & location',
    description:
      'Pick your makeup package, optional add-ons, venue address, and optional one-way ride-hailing fare estimate.',
  },
  {
    title: 'Select date & time slot',
    description:
      'Browse real-time open slots in Philippine Standard Time at least 24 hours ahead.',
  },
  {
    title: 'Checkout & 50% downpayment',
    description:
      'Lock your slot for 15 minutes during checkout and upload your 50% downpayment receipt with your reference number.',
  },
  {
    title: 'Artist verification & confirmation',
    description:
      'Francene verifies your receipt and travel fee, then confirms your home-service appointment with a 24-hour reminder.',
  },
];

export const referenceLooks: readonly ReferenceLookCard[] = [
  {
    id: 'look-fresh-natural',
    title: 'Fresh / Natural Makeup',
    description:
      'A clean, natural-looking glow that enhances your features with a fresh, radiant, and effortless finish.',
    imageUrl: '/images/natural.avif',
  },
  {
    id: 'look-soft-glam',
    title: 'Soft Glam Makeup',
    description:
      'A soft, romantic look with blended tones and delicate details for a naturally beautiful finish.',
    imageUrl: '/images/softglam.avif',
  },
  {
    id: 'look-full-glam',
    title: 'Full Glam Makeup',
    description:
      'A glamorous, polished look with enhanced eyes, defined features, and a flawless finish for special occasions.',
    imageUrl: '/images/fullglam.avif',
  },
  {
    id: 'look-creative',
    title: 'Creative Makeup',
    description:
      'A bold, artistic look that brings your imagination to life through unique colors, expressive details, and creative techniques.',
    imageUrl: '/images/creative.avif',
  },
];

export const landingFaqs: readonly FaqItem[] = [
  {
    id: 'faq-01',
    number: '01.',
    question: 'Where are you based?',
    answer:
      'I am a Taguig–Pasig-based home-service hair and makeup artist. I cater to clients within Metro Manila and selected nearby areas depending on availability and travel arrangements.',
  },
  {
    id: 'faq-02',
    number: '02.',
    question: 'Do you accept studio appointments or walk-ins?',
    answer:
      'I exclusively offer home-service and on-location hair and makeup. I travel directly to your home, hotel, event venue, or preferred preparation location. Please note that I do not have a physical studio and do not accommodate walk-in appointments.',
  },
  {
    id: 'faq-03',
    number: '03.',
    question: 'What areas do you cover?',
    answer:
      'I am primarily based in the Taguig–Pasig area and accommodate home-service appointments in nearby cities and selected out-of-town locations. Transportation fees may apply depending on the distance and location of your event.',
  },
  {
    id: 'faq-04',
    number: '04.',
    question: 'What services do you offer?',
    answer:
      'I offer Fresh Natural Makeup, Soft Glam Makeup, Full Glam Makeup, and Creative Makeup for weddings, debuts, birthdays, photoshoots, and other special occasions.',
  },
  {
    id: 'faq-05',
    number: '05.',
    question: 'How much are your makeup rates?',
    answer:
      'My regular makeup rate is ₱1,800 per person for any makeup look as part of my special Ber-months promotion! Whether you prefer natural, soft glam, full glam, or event makeup, the promotional rate remains the same. For hair styling, hair and makeup combinations, bridal services, and group inquiries, kindly send your event details so I can provide the appropriate quotation.',
  },
  {
    id: 'faq-06',
    number: '06.',
    question: 'Are there additional fees?',
    answer:
      'Depending on your preparation location and schedule, additional charges may apply, including transportation fees or early call-time fees. Any applicable additional charges will be communicated before confirming your booking.',
  },
  {
    id: 'faq-07',
    number: '07.',
    question: 'How long does a hair and makeup session take?',
    answer:
      'Preparation time depends on the desired look, hairstyle complexity, makeup requirements, and number of clients. For group bookings, please share your preferred call time and event schedule so I can plan the timeline accordingly.',
  },
  {
    id: 'faq-08',
    number: '08.',
    question: 'What should I prepare before the session?',
    answer: 'To ensure a smooth and comfortable home-service preparation, I recommend the following:',
    bullets: [
      'Arrive with a clean face, free from makeup.',
      'Strictly do not put any hair oil, conditioner or any oily products to hold your curls or hairstyle',
      'Have clean and completely dry hair unless otherwise instructed.',
      'Wear comfortable clothing that is easy to change out of.',
      'Prepare your preferred hair and makeup inspiration photos.',
      'Provide a clean, well-lit, and comfortable preparation area.',
      'Have a table and accessible power outlet available.',
      'Inform me beforehand of any special requests or requirements.',
    ],
  },
  {
    id: 'faq-09',
    number: '09.',
    question: 'Do you accommodate group bookings?',
    answer:
      'Yes! I accommodate individual and group bookings for weddings, debuts, birthdays, and other special occasions. Kindly indicate the total number of people requiring makeup, hair styling, or both so I can plan preparation time and provide the appropriate quotation.',
  },
];
