# Functional Requirements: Service Catalog and Pricing

## Scope

Covers public presentation and admin management of makeup packages, scoped/global add-ons, Philippine Peso integer centavo arithmetic, and server-authoritative booking pricing.

## Requirements

- **FR-CAT-01 — Public Catalog Discovery:** Unauthenticated visitors browse active services (`GET /api/services`, `GET /api/services/{slug}`) ordered by `sort_order`, including active scoped (`service_id = service.id`) and global (`service_id = null`) add-ons plus read-only 50% `deposit_centavos` preview.
- **FR-CAT-02 — Admin Service Management:** Only `admin` may create, edit, toggle active status, reorder (`SortOrderService`), or delete services (`duration_minutes` `1..720`, `base_price_centavos >= 0`). Deletion rejects packages referenced by bookings with HTTP `409` (`204 No Content` otherwise).
- **FR-CAT-03 — Service Add-Ons:** Only `admin` may manage scoped or global add-ons (`price_centavos >= 0`, `extra_minutes` `0..480`, `max_quantity` `1..50`; `409` on delete if referenced by `booking_addons`).
- **FR-CAT-04 — Authoritative Centavo Arithmetic & 50% Deposit Rule:** All prices compute server-side in integer centavos via `PricingService`, setting `deposit_required_centavos = intdiv(max(0, total_centavos) + 1, 2)` across `base_price_centavos + addons_total_centavos + travel_fee_centavos`.
- **FR-CAT-05 — Initial Estimate vs. Official Fee:** When a client supplies `estimated_one_way_fare_centavos` at checkout, initial `travel_fee_centavos = estimated_one_way_fare_centavos * 2` (`travel_fee_confirmed_at = null`) until the Artist confirms the official fee via `PATCH /api/admin/bookings/{booking}/travel-fee`.
