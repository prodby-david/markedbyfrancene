# Functional Requirements: Service Catalog and Pricing

## Scope

Covers public catalog browsing and Artist (Admin) management of home-service makeup packages, optional add-ons, location-based transportation fees, and monetary formatting in `PHP`.

## Requirements

- **FR-CAT-01 — Public Service Listing:** Guests and clients can browse active home-service packages ordered by display order, showing title, category, description, duration in minutes, base price, and required deposit amount.
- **FR-CAT-02 — Service Management (Admin):** Artist (Admin) can create, update, reorder, activate, and deactivate services. Deactivating a service hides it from new bookings without modifying historical reservations.
- **FR-CAT-03 — Add-Ons and Extra Headcounts:** Services can associate optional add-ons (such as hair styling, extra entourage heads, or early-call fees) with per-unit price, optional quantity bounds (`min_qty`, `max_qty`), and additional minutes added to appointment duration.
- **FR-CAT-04 — Location-Based Transportation Fee:** All services are exclusively home-service / on-location. Transportation fees are not tied to individual service packages; instead, `travel_fee_centavos` (default `0`) is recorded on the booking when applicable based on the client's service address and added to the remaining balance.
- **FR-CAT-05 — Integer Centavos Storage:** All prices, deposit amounts, add-on unit prices, and travel fees are stored and calculated in integer PHP centavos (`100 centavos = PHP 1.00`).
- **FR-CAT-06 — Booking Price Breakdown Preview:** Selecting a service and add-ons with quantities returns an accurate breakdown of base price, add-on subtotals, estimated total price, and required downpayment deposit, with a clear note that any location-based transportation fee is calculated per address and settled on session day.

## Acceptance Criteria

- Inactive services and inactive add-ons return HTTP `422` if submitted on a new booking request.
- Existing bookings keep their snapshotted pricing even after the Artist (Admin) edits or deactivates the underlying service or add-on.
- All monetary computations yield exact integer totals with zero floating-point drift.
