import type { LegalDocumentContent } from '../types/legal.types';

export const LEGAL_LAST_UPDATED = 'December 17, 2026';

export const termsDocument: LegalDocumentContent = {
  kind: 'terms',
  eyebrow: 'Simple booking rules',
  title: 'terms & conditions',
  summary:
    'A clear, easy-to-read guide on how your home-service hair and makeup booking works with Marked by Francene.',
  lastUpdated: LEGAL_LAST_UPDATED,
  keyPoints: [
    {
      label: 'Home-service only',
      detail: 'Francene comes to your home, hotel, or event venue. No walk-ins.',
    },
    {
      label: '15-min checkout lock',
      detail: 'Complete your 50% deposit receipt upload within 15 minutes at checkout.',
    },
    {
      label: '48-hour notice',
      detail: 'Cancel confirmed bookings online up to 48 hours before your session.',
    },
    {
      label: 'Non-refundable deposit',
      detail: 'Message Francene directly if you need to request a schedule change.',
    },
  ],
  sections: [
    {
      id: 'what-to-expect',
      number: '01.',
      title: 'What to expect from your booking',
      paragraphs: [
        'Marked by Francene offers home-service hair and makeup by Francene Villamea.',
        'Every appointment happens at your home, hotel, or event venue. There is no physical shop and no walk-in sessions.',
      ],
    },
    {
      id: 'your-account',
      number: '02.',
      title: 'Your account',
      paragraphs: [
        'To book a session, sign up using your full name, email address, mobile number, and password. After signing up, open the email we send you and click the link to confirm your email before booking.',
        'Keep your password private and keep your mobile number up to date on your Profile page so Francene can reach you on the day of your session. If you need to change your email address, reach out to Francene directly.',
      ],
    },
    {
      id: 'holding-your-slot',
      number: '03.',
      title: 'Checkout lock and payment',
      paragraphs: [
        'You can choose any open date and time shown on the booking calendar at least 24 hours ahead. The price and session length shown when you book stay the same for your booking, even if catalog prices change later.',
      ],
      bullets: [
        'Proceeding to the Payment step locks your chosen slot for 15 minutes so nobody else can book or transfer money for the same time while you complete payment.',
        'Upload your 50% downpayment receipt and payment reference number before the 15-minute checkout lock expires.',
        'Each client may hold at most one active unpaid checkout lock at a time.',
        'If the 15 minutes pass without a receipt, your checkout lock expires and the slot reopens automatically for other clients.',
      ],
    },
    {
      id: 'downpayment-and-fees',
      number: '04.',
      title: 'Downpayment and remaining balance',
      paragraphs: [
        'A 50% downpayment of your total booking amount (service rate, add-ons, and round-trip transportation fee) is needed to submit and confirm your reservation.',
        'Francene reviews your receipt and verifies your payment. If your receipt is blurry or missing details, she can grant a 24-hour re-upload window for a clearer screenshot or decline the booking with a short note.',
        'Once confirmed, you settle the remaining 50% balance on session day. Early-morning sessions may also have an early call-time fee, which will always be shared with you before your booking is confirmed.',
      ],
    },
    {
      id: 'transportation-fees',
      number: '05.',
      title: 'How transportation fees work',
      paragraphs: [
        'Transportation fees are separate from your base makeup service rate and cover round-trip travel to your venue:',
      ],
      bullets: [
        'Check your fare: Open your preferred ride-hailing app and check the estimated one-way fare from Francene\'s base to your makeup appointment location.',
        'Calculate the round-trip fee: We multiply your estimated one-way fare by 2 to cover the round trip (for example, ₱300 one-way × 2 = ₱600 round-trip transportation fee).',
        'Enter your estimate at checkout: Share your estimated one-way fare while booking so 50% of the estimated round trip is included in your initial downpayment preview.',
        'Wait for fee confirmation: Francene reviews your venue address and estimate and confirms the official round-trip transportation fee on your booking.',
      ],
    },
    {
      id: 'changing-or-cancelling',
      number: '06.',
      title: 'Cancelling or requesting schedule changes',
      paragraphs: [
        'While your booking is awaiting receipt upload or waiting for verification, you can cancel it anytime inside your account.',
        'Once your booking is confirmed, you can self-cancel online up to 48 hours before your session. Within 48 hours of your session, or anytime you need to request a reschedule, please message Francene directly so she can review your request.',
      ],
      bullets: [
        'Your 50% downpayment cannot be refunded if you cancel or miss your session.',
        'Approved reschedules handled by Francene keep your existing booking and deposit intact on your new confirmed slot.',
        'If Francene ever needs to cancel your confirmed booking, you will receive your full downpayment back, or you may move it to another open date.',
      ],
    },
    {
      id: 'getting-ready',
      number: '07.',
      title: 'Getting ready for your session',
      paragraphs: [
        'To help your hair and makeup session go smoothly and finish on time, please get these ready before Francene arrives:',
      ],
      bullets: [
        'Start with a clean face, free from makeup.',
        'Have clean, completely dry hair with no hair oil, conditioner, or oily products so curls and styles hold well.',
        'Prepare a clean, bright space with a table and a nearby power outlet.',
        'Mention any skin allergies, sensitive skin, or special requests in your booking notes ahead of time.',
      ],
    },
    {
      id: 'look-photos',
      number: '08.',
      title: 'Your look inspiration photos',
      paragraphs: [
        'While your booking is active, you can add up to 5 look inspiration photos with short notes so Francene can plan matching shades and hair details. You can remove your photos anytime while the booking is active. Please only upload photos you are allowed to share.',
      ],
    },
    {
      id: 'policy-updates',
      number: '09.',
      title: 'Policy updates and questions',
      paragraphs: [
        'If our booking rules change, we will update this page and change the date shown at the top. If you have any questions before you book, reach out using the contact details in the footer below.',
      ],
    },
  ],
  companionLabel: 'Read Privacy Policy',
  companionTo: '/privacy',
};

export const privacyDocument: LegalDocumentContent = {
  kind: 'privacy',
  eyebrow: 'How we care for your details',
  title: 'privacy policy',
  summary:
    'A simple, honest guide to what details you share with Marked by Francene, how they help us prepare your session, and how you stay in control.',
  lastUpdated: LEGAL_LAST_UPDATED,
  keyPoints: [
    {
      label: 'Only what is needed',
      detail: 'We only ask for details needed to plan and finish your session.',
    },
    {
      label: 'Private files stay private',
      detail: 'Only you and Francene can view your receipts and look photos.',
    },
    {
      label: 'No ads or selling',
      detail: 'We never sell your personal details or follow you for ads.',
    },
    {
      label: 'You stay in control',
      detail: 'Edit your profile, remove active look photos, or ask for removal anytime.',
    },
  ],
  sections: [
    {
      id: 'what-you-share',
      number: '01.',
      title: 'What you share with us',
      paragraphs: [
        'We only ask for the details needed to run your account and prepare your home-service hair and makeup booking:',
      ],
      bullets: [
        'Your account details: Your full name, email address, mobile number, and password (saved in a locked form that no one can read).',
        'Your booking details: Your chosen service and add-ons, date and time, venue address, and any optional notes like skin sensitivities, look preferences, or parking instructions.',
        'Your payment receipt and fare estimate: The payment receipt you upload, your payment reference number, and any optional estimated one-way ride-hailing fare. We never ask for or save your bank passwords or card numbers.',
        'Your look photos: Up to 5 inspiration photos and short notes you choose to attach to an active booking.',
      ],
    },
    {
      id: 'how-details-help',
      number: '02.',
      title: 'How your details help your session',
      paragraphs: [
        'Your information is used only to manage your bookings and stay in touch with you:',
      ],
      bullets: [
        'Set up your account, confirm your email, and keep you signed in.',
        'Hold your chosen time slot during checkout and verify your downpayment receipt.',
        'Travel to your venue, confirm round-trip transport fees, and choose safe hair and makeup products based on your skin and look notes.',
        'Send clear booking updates and a 24-hour reminder before your confirmed session.',
      ],
    },
    {
      id: 'keeping-files-safe',
      number: '03.',
      title: 'Keeping your account and private files safe',
      paragraphs: [
        'Your password is locked before it is saved, so neither Francene nor anyone else can ever see it.',
        'Your payment receipts and look inspiration photos stay private. Only you and Francene can open them via expiring signed links, and they are never shared publicly.',
        'Every account can only see its own bookings. Other clients can never view your bookings, address, receipts, or photos.',
      ],
    },
    {
      id: 'staying-signed-in',
      number: '04.',
      title: 'Staying signed in',
      paragraphs: [
        'While you use the website, it keeps small sign-in details in your browser just to remember that you are logged in and to keep your forms safe.',
        'We do not follow you around the web for ads, and we never sell your personal details.',
      ],
    },
    {
      id: 'who-can-see-details',
      number: '05.',
      title: 'Who can see your details',
      paragraphs: [
        'Your personal details are shared only with the people and basic tools needed to run your booking:',
      ],
      bullets: [
        'Francene: Sees your contact details, venue address, booking notes, payment receipts, and look photos so she can prepare for and complete your session.',
        'Basic tools behind the website: Trusted services that keep the website running, store private files safely, and send your booking emails.',
      ],
    },
    {
      id: 'your-choices',
      number: '06.',
      title: 'Your choices and control',
      paragraphs: [
        'You stay in control of the details you share with us:',
      ],
      bullets: [
        'Update your full name or mobile number anytime on your Profile page.',
        'Remove your own look photos anytime while a booking is active.',
        'Sign out anytime from your Profile page when using a shared phone or computer.',
        'Reach out to Francene using the contact details in the footer below if you want to change your email address, ask for a copy of your details, or delete your account.',
      ],
    },
    {
      id: 'keeping-details-and-updates',
      number: '07.',
      title: 'How long we keep your details and updates',
      paragraphs: [
        'Your account and past bookings stay saved so you can check your booking history anytime.',
        'If you ask to delete your account, we remove your profile details and private uploads, keeping only basic booking or payment records if needed for business records.',
        'When this policy changes, we update the date shown at the top of this page.',
      ],
    },
  ],
  companionLabel: 'Read Terms & Conditions',
  companionTo: '/terms',
};
