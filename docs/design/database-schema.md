# Database Schema (PostgreSQL)

## Entity-Relationship Overview

```mermaid
erDiagram
    users ||--o{ bookings : "books"
    users ||--o{ deposit_proofs : "reviews"
    users ||--o{ reviews : "writes"
    services ||--o{ service_addons : "offers"
    services ||--o{ bookings : "selected_in"
    services ||--o{ portfolio_items : "showcases"
    services ||--o{ reviews : "rated_for"
    bookings ||--o{ booking_addons : "includes"
    service_addons ||--o{ booking_addons : "referenced_by"
    bookings ||--o{ deposit_proofs : "paid_via"
    bookings ||--o{ booking_inspo_media : "attaches"
    bookings ||--o| reviews : "receives"
```

## Identifier Convention

- All application entity primary keys (`id`) and foreign keys (`*_id`, `reviewed_by`) use PostgreSQL native `uuid` columns populated with time-ordered UUIDv7 values via Laravel's `HasUuids` concern.
- All monetary columns (`*_centavos`), durations (`*_minutes`), counts, ordering values (`sort_order`), ratings (`rating`), weekdays (`day_of_week`), and file sizes (`file_size_bytes`) remain integer types (`integer` / `smallint`).

## Core Tables

### `users`

- `id` (`uuid`, PK)
- `name` (`varchar(120)`)
- `email` (`varchar(255)`, unique)
- `phone` (`varchar(30)`, nullable)
- `role` (`varchar(20)`, default `'client'`, check `'client' | 'admin'`; `'admin'` represents the solo makeup artist, Francene)
- `email_verified_at` (`timestamptz`, nullable)
- `password` (`varchar(255)`)
- `remember_token` (`varchar(100)`, nullable)
- `created_at`, `updated_at` (`timestamptz`)

### `services`

- `id` (`uuid`, PK)
- `name` (`varchar(120)`)
- `slug` (`varchar(140)`, unique)
- `category` (`varchar(60)`)
- `description` (`text`)
- `duration_minutes` (`integer`, `> 0`)
- `base_price_centavos` (`integer`, `>= 0`)
- `deposit_centavos` (`integer`, `>= 0`)
- `is_active` (`boolean`, default `true`)
- `sort_order` (`integer`, default `0`)
- `created_at`, `updated_at` (`timestamptz`)

### `service_addons`

- `id` (`uuid`, PK)
- `service_id` (`uuid`, FK -> `services.id`, nullable for global add-ons or scoped per service)
- `name` (`varchar(120)`)
- `description` (`varchar(255)`, nullable)
- `price_centavos` (`integer`, `>= 0`)
- `extra_minutes` (`integer`, `>= 0`, default `0`)
- `max_quantity` (`integer`, `>= 1`, default `1`)
- `is_active` (`boolean`, default `true`)
- `created_at`, `updated_at` (`timestamptz`)

### `availability_rules`

- `id` (`uuid`, PK)
- `day_of_week` (`smallint`, `0..6` where `0 = Sunday`)
- `start_time` (`time`, interpreted in `Asia/Manila`)
- `end_time` (`time`, interpreted in `Asia/Manila`, `> start_time`)
- `is_active` (`boolean`, default `true`)
- `created_at`, `updated_at` (`timestamptz`)

### `availability_overrides`

- `id` (`uuid`, PK)
- `date` (`date`, unique, interpreted in `Asia/Manila`)
- `is_closed` (`boolean`, default `false`)
- `start_time` (`time`, nullable, required when `is_closed = false`)
- `end_time` (`time`, nullable, required when `is_closed = false`)
- `reason` (`varchar(255)`, nullable)
- `created_at`, `updated_at` (`timestamptz`)

### `bookings`

- `id` (`uuid`, PK)
- `reference_code` (`varchar(20)`, unique)
- `user_id` (`uuid`, FK -> `users.id`)
- `service_id` (`uuid`, FK -> `services.id`)
- `service_name_snapshot` (`varchar(120)`)
- `service_address` (`text`, not null)
- `client_notes` (`text`, nullable)
- `start_at` (`timestamptz`)
- `end_at` (`timestamptz`)
- `occupied_start_at` (`timestamptz`)
- `occupied_end_at` (`timestamptz`)
- `total_duration_minutes` (`integer`, `> 0`)
- `base_price_centavos` (`integer`, `>= 0`)
- `addons_total_centavos` (`integer`, `>= 0`)
- `travel_fee_centavos` (`integer`, `>= 0`, default `0`)
- `total_centavos` (`integer`, `>= 0`)
- `deposit_required_centavos` (`integer`, `>= 0`)
- `status` (`varchar(30)`, default `'pending_deposit'`, check `'pending_deposit' | 'pending_verification' | 'confirmed' | 'completed' | 'cancelled_by_client' | 'declined_by_admin' | 'expired' | 'no_show'`)
- `hold_expires_at` (`timestamptz`, nullable)
- `reschedule_count` (`smallint`, `>= 0`, default `0`)
- `cancellation_reason` (`text`, nullable)
- `reminder_24h_sent_at` (`timestamptz`, nullable)
- `created_at`, `updated_at` (`timestamptz`)

### `booking_addons`

- `id` (`uuid`, PK)
- `booking_id` (`uuid`, FK -> `bookings.id`, cascade delete)
- `service_addon_id` (`uuid`, FK -> `service_addons.id`)
- `name_snapshot` (`varchar(120)`)
- `quantity` (`integer`, `>= 1`)
- `unit_price_centavos` (`integer`, `>= 0`)
- `extra_minutes_per_unit` (`integer`, `>= 0`)
- `line_total_centavos` (`integer`, `>= 0`)
- Unique constraint: `(booking_id, service_addon_id)`

### `deposit_proofs`

- `id` (`uuid`, PK)
- `booking_id` (`uuid`, FK -> `bookings.id`, cascade delete)
- `object_key` (`varchar(500)`)
- `mime_type` (`varchar(100)`)
- `file_size_bytes` (`integer`, `> 0`)
- `payment_reference` (`varchar(120)`, nullable)
- `amount_centavos` (`integer`, nullable, `>= 0`)
- `status` (`varchar(20)`, default `'pending'`, check `'pending' | 'approved' | 'rejected'`)
- `rejection_reason` (`text`, nullable)
- `reviewed_by` (`uuid`, FK -> `users.id`, nullable, set null on delete)
- `reviewed_at` (`timestamptz`, nullable)
- `created_at`, `updated_at` (`timestamptz`)

### `booking_inspo_media`

- `id` (`uuid`, PK)
- `booking_id` (`uuid`, FK -> `bookings.id`, cascade delete)
- `object_key` (`varchar(500)`)
- `mime_type` (`varchar(100)`)
- `file_size_bytes` (`integer`, `> 0`)
- `caption` (`varchar(255)`, nullable)
- `created_at`, `updated_at` (`timestamptz`)

### `portfolio_items`

- `id` (`uuid`, PK)
- `service_id` (`uuid`, FK -> `services.id`, nullable, set null on delete)
- `title` (`varchar(140)`)
- `category` (`varchar(60)`)
- `caption` (`text`, nullable)
- `object_key` (`varchar(500)`)
- `public_url` (`varchar(600)`)
- `sort_order` (`integer`, default `0`)
- `is_published` (`boolean`, default `true`)
- `created_at`, `updated_at` (`timestamptz`)

### `reviews`

- `id` (`uuid`, PK)
- `booking_id` (`uuid`, FK -> `bookings.id`, unique)
- `user_id` (`uuid`, FK -> `users.id`)
- `service_id` (`uuid`, FK -> `services.id`)
- `rating` (`smallint`, check `1..5`)
- `comment` (`text`)
- `is_published` (`boolean`, default `false`)
- `moderated_at` (`timestamptz`, nullable)
- `created_at`, `updated_at` (`timestamptz`)

## Critical PostgreSQL Constraints and Indexes

- **Double-Booking Exclusion Constraint (`bookings`):**
  Requires `CREATE EXTENSION IF NOT EXISTS btree_gist;` and prevents overlapping occupied intervals for active statuses:
  ```sql
  ALTER TABLE bookings
  ADD CONSTRAINT bookings_no_overlapping_active_slots
  EXCLUDE USING gist (
      tstzrange(occupied_start_at, occupied_end_at, '[)') WITH &&
  )
  WHERE (status IN ('pending_deposit', 'pending_verification', 'confirmed'));
  ```
- **Hold Expiry Sweep Index (`bookings`):** `CREATE INDEX idx_bookings_hold_expiry ON bookings (hold_expires_at) WHERE status = 'pending_deposit';`
- **Client History Index (`bookings`):** `CREATE INDEX idx_bookings_user_start ON bookings (user_id, start_at DESC);`
- **Admin Ledger & Reminder Queue Index (`bookings`):** `CREATE INDEX idx_bookings_status_start ON bookings (status, start_at);`
- **Public Reviews Index (`reviews`):** `CREATE INDEX idx_reviews_published ON reviews (is_published, created_at DESC);`
- **Catalog, Schedule, Media & Foreign-Key Lookup Indexes:**
  - `services (is_active, sort_order)` for public catalog ordering
  - `service_addons (service_id, is_active)` for scoped and global active add-on queries
  - `availability_rules (day_of_week, is_active)` for daily slot calculation lookups
  - `bookings (service_id)` for service FK joins and referential integrity checks
  - `booking_addons (booking_id, service_addon_id)` unique + `booking_addons (service_addon_id)` for FK lookups
  - `deposit_proofs (booking_id, created_at)` and `deposit_proofs (reviewed_by)` for receipt history and reviewer FK lookups
  - `booking_inspo_media (booking_id)` for booking inspo listing and attachment count checks
  - `portfolio_items (is_published, sort_order)` and `portfolio_items (service_id)` for public lookbook ordering and service filtering
  - `reviews (service_id, is_published)` and `reviews (user_id)` for per-service public reviews and client FK lookups
