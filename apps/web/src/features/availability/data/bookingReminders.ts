import type { BookingReminderSection } from '../types/availability.types';

export const bookingReminderSections: readonly BookingReminderSection[] = [
  {
    heading: '1. Check Availability Before Booking',
    paragraphs: [
      'All dates and time slots marked as busy or booked on the calendar are already reserved and are NOT available for booking. Please check the calendar carefully before submitting your booking request.',
    ],
  },
  {
    heading: '2. Downpayment Is Required',
    paragraphs: [
      'A 50% downpayment of your selected makeup service rate is required to confirm your booking.',
      'For example, if your selected service costs ₱1,800:',
    ],
    bullets: [
      'Downpayment (50%): ₱900',
      'Remaining Balance (50%): ₱900',
      'Transportation Fee: Added to the remaining balance.',
    ],
  },
  {
    heading: '3. Transportation Fee',
    paragraphs: [
      'The transportation fee is not included in the initial service rate. It will be calculated based on your location and added to your remaining balance.',
    ],
  },
  {
    heading: '4. Booking Confirmation & Calendar Updates',
    paragraphs: [
      'After submitting your booking, please check the calendar again on the following days to ensure that your booking has been reflected.',
      'If your booking does not appear on the calendar within 3 days, kindly contact us for assistance and verification.',
      'Thank you for choosing Marked by Francene! We appreciate your trust and look forward to being part of your special occasion.',
    ],
  },
];
