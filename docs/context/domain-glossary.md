# Domain Glossary

| Term | Definition |
| :--- | :--- |
| **Service** | A primary bookable home-service makeup package (for example, Bridal, Debut, Soft Glam, or Editorial) with a defined duration, base price, and derived 50% deposit preview. |
| **Add-On** | An optional enhancement attached to a booking (for example, extra entourage headcount or hair styling) that adds price and/or extra duration, scoped to one service or global (`service_id = null`). |
| **Service Address** | Required client-supplied home, hotel, or event preparation address where the artist travels for the appointment. |
| **Travel Allowance** | Post-session trailing buffer (`travel_buffer_before_minutes = 0`, `travel_buffer_after_minutes = 60`) appended to each booking's `occupied_end_at` so adjacent clients always have a 1-hour transit and sanitation gap. |
| **Occupied Window** | The full UTC time interval `[occupied_start_at, occupied_end_at)` reserved on the artist's calendar (`[start_at, end_at + 60m)`). |
| **Checkout Hold** | Temporary 15-minute reservation lock (`checkout_hold_minutes = 15`) granted upon Step 4 confirmation (`pending_deposit`) while the client submits the 50% deposit receipt on Step 5. Limited to one active unpaid initial checkout hold per client. |
| **Re-Upload Hold** | Extended 24-hour window (`reupload_hold_hours = 24`) granted when the Artist rejects an unclear receipt and requests a re-upload (`pending_verification` -> `pending_deposit`). |
| **Deposit Proof** | A private JPEG, PNG, WebP, or PDF receipt uploaded into staging, magic-byte verified, and promoted to an immutable private object key for admin verification. |
| **Inspo Media** | Up to `5` optional reference photos uploaded privately on a booking to communicate desired makeup style and skin notes. |
| **Cutoff Window** | The minimum lead time prior to `start_at` required before an action is disallowed (`min_notice_hours = 24` for new bookings; `client_cutoff_hours = 48` for client cancellation of `confirmed` bookings). |
| **Centavos** | Minor integer currency unit of Philippine Peso (`PHP`), where `100` centavos equals `₱1.00`, avoiding floating-point rounding errors. |
