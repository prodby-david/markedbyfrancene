import { bookingReminderSections } from '../data/bookingReminders';

export function BookingRemindersPanel() {
  return (
    <div className="border-t border-border-warm pt-6 lg:col-span-7 lg:border-l lg:border-t-0 lg:pl-10 lg:pt-0">
      <h2 className="font-display text-2xl font-semibold tracking-tight text-espresso">
        Important Booking Reminders
      </h2>

      <div className="mt-4 divide-y divide-border-warm/80 text-sm leading-[1.68] tabular-nums">
        {bookingReminderSections.map((section) => (
          <div key={section.heading} className="space-y-2 py-4 first:pt-0 last:pb-0">
            <p className="font-semibold tracking-[-0.01em] text-espresso">
              {section.heading}
            </p>
            {section.paragraphs.map((paragraph) => (
              <p key={paragraph} className="max-w-[58ch] text-taupe">
                {paragraph}
              </p>
            ))}
            {section.bullets && (
              <ul className="list-disc space-y-1 pl-5 text-espresso">
                {section.bullets.map((bullet) => (
                  <li key={bullet}>{bullet}</li>
                ))}
              </ul>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
