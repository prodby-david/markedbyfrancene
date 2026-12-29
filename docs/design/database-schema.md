# Database Schema (`apps/api`)

PostgreSQL 16+ (relational source of truth across local dev, automated PHPUnit tests via `marked_byfrancene_test`, and production). All instant timestamps persist in UTC (`timestamptz`) and format in `Asia/Manila` at calculation and UI boundaries. Monetary columns use integer Philippine centavos (`_centavos`).

## Tables

### `users`

- `id` (`uuid`, primary key)
- `name` (`varchar`)
- `email` (`varchar`, unique; functional lower-case index `idx_users_email_lower`)
- `email_verified_at` (`timestamptz`, nullable)
- `password` (`varchar`, hashed)
- `remember_token` (`varchar(100)`, nullable)
- `phone` (`varchar(30)`, nullable)
- `role` (`varchar`, default `'client'`; PostgreSQL `CHECK (role IN ('client', 'admin'))`)
- `created_at`, `updated_at` (`timestamptz`, nullable)

### `services`

- `id` (`uuid`, primary key)
- `name` (`varchar(120)`)
- `slug` (`varchar(140)`, unique)
- `category` (`varchar(60)` - `Bridal`, `Debut`, `Soft Glam`, `Editorial`)
- `description` (`text`)
- `duration_minutes` (`integer`, `CHECK (duration_minutes > 0)`)
- `base_price_centavos` (`integer`, `CHECK (base_price_centavos >= 0)`)
- `is_active` (`boolean`, default `true`)
- `sort_order` (`integer`, default `0`)
- `created_at`, `updated_at` (`timestamptz`, nullable)

### `service_addons`

- `id` (`uuid`, primary key)
- `service_id` (`uuid`, nullable foreign key to `services.id`; `null` = global add-on across all packages)
- `name` (`varchar(120)`)
- `description` (`varchar(255)`, nullable)
- `price_centavos` (`integer`, `CHECK (price_centavos >= 0)`)
- `extra_minutes` (`integer`, default `0`, `CHECK (extra_minutes >= 0)`)
- `max_quantity` (`integer`, default `1`, `CHECK (max_quantity >= 1)`)
- `is_active` (`boolean`, default `true`)
- `created_at`, `updated_at` (`timestamptz`, nullable)

### `availability_rules`

- `id` (`uuid`, primary key)
- `day_of_week` (`smallint`, `0..6`, Sunday through Saturday)
- `start_time` (`time`)
- `end_time` (`time`)
- `is_active` (`boolean`, default `true`)
- `created_at`, `updated_at` (`timestamptz`, nullable)

### `availability_overrides`

- `id` (`uuid`, primary key)
- `date` (`date`, unique)
- `is_closed` (`boolean`, default `false`)
- `start_time` (`time`, nullable when `is_closed = true`)
- `end_time` (`time`, nullable when `is_closed = true`)
- `reason` (`varchar(255)`, nullable)
- `created_at`, `updated_at` (`timestamptz`, nullable)

### `bookings`

- `id` (`uuid`, primary key)
- `reference_code` (`varchar`, unique, e.g., `MBF-...`)
- `user_id` (`uuid`, foreign key to `users.id`)
- `service_id` (`uuid`, foreign key to `services.id`)
- `service_name_snapshot` (`varchar`)
- `service_address` (`text`)
- `client_notes` (`text`, nullable)
- `start_at`, `end_at`, `occupied_start_at`, `occupied_end_at` (`timestamptz`)
- `total_duration_minutes` (`integer`, `CHECK (total_duration_minutes > 0)`)
- `base_price_centavos` (`integer`, `CHECK (base_price_centavos >= 0)`)
- `addons_total_centavos` (`integer`, `CHECK (addons_total_centavos >= 0)`)
- `estimated_one_way_fare_centavos` (`integer`, nullable, `CHECK (estimated_one_way_fare_centavos IS NULL OR estimated_one_way_fare_centavos >= 0)`)
- `travel_fee_centavos` (`integer`, `CHECK (travel_fee_centavos >= 0)`)
- `travel_fee_confirmed_at` (`timestamptz`, nullable)
- `total_centavos` (`integer`, `CHECK (total_centavos >= 0)`)
- `deposit_required_centavos` (`integer`, `CHECK (deposit_required_centavos >= 0)`)
- `status` (`varchar(30)` - `pending_deposit`, `pending_verification`, `confirmed`, `completed`, `cancelled_by_client`, `declined_by_admin`, `expired`, `no_show`)
- `hold_expires_at` (`timestamptz`, nullable)
- `cancellation_reason` (`text`, nullable)
- `reminder_24h_sent_at` (`timestamptz`, nullable)
- `created_at`, `updated_at` (`timestamptz`, nullable)

Constraints & Indexes:

- PostgreSQL GiST `tstzrange(occupied_start_at, occupied_end_at, '[)')` exclusion constraint (`bookings_no_overlap_active`) preventing overlapping occupied intervals across active statuses (`pending_deposit`, `pending_verification`, `confirmed`).
- Indexed on `(user_id, start_at)` and `(status, hold_expires_at)`.

### `booking_addons`

- `id` (`uuid`, primary key; timestamps disabled)
- `booking_id` (`uuid`, foreign key to `bookings.id`)
- `service_addon_id` (`uuid`, foreign key to `service_addons.id`)
- `name_snapshot` (`varchar`)
- `quantity` (`integer`, `CHECK (quantity >= 1)`)
- `unit_price_centavos` (`integer`, `CHECK (unit_price_centavos >= 0)`)
- `extra_minutes_per_unit` (`integer`, `CHECK (extra_minutes_per_unit >= 0)`)
- `line_total_centavos` (`integer`, `CHECK (line_total_centavos >= 0)`)

### `deposit_proofs`

- `id` (`uuid`, primary key)
- `booking_id` (`uuid`, foreign key to `bookings.id`)
- `object_key` (`varchar(500)`, unique)
- `mime_type` (`varchar`)
- `file_size_bytes` (`integer`, `CHECK (file_size_bytes >= 1)`)
- `payment_reference` (`varchar`, nullable)
- `amount_centavos` (`integer`, nullable)
- `status` (`varchar` - `pending`, `approved`, `rejected`)
- `reviewed_by` (`uuid`, nullable foreign key to `users.id`)
- `reviewed_at` (`timestamptz`, nullable)
- `rejection_reason` (`text`, nullable)
- `created_at`, `updated_at` (`timestamptz`, nullable)

### `booking_inspo_media`

- `id` (`uuid`, primary key)
- `booking_id` (`uuid`, foreign key to `bookings.id`)
- `object_key` (`varchar(500)`, unique)
- `mime_type` (`varchar`)
- `file_size_bytes` (`integer`, `CHECK (file_size_bytes >= 1)`)
- `caption` (`varchar(255)`, nullable)
- `created_at`, `updated_at` (`timestamptz`, nullable)

### Pruned Tables & Columns (Reversible via Migrations)

- `personal_access_tokens` dropped in `2026_12_16_000002_drop_personal_access_tokens_table` (Sanctum SPA cookies only).
- `services.deposit_centavos` dropped in `2026_12_16_000001_harden_schema_indexes_and_constraints` (server-computed 50% deposit per ADR 0002).
- `reviews`, `portfolio_items`, `bookings.reschedule_count`, and `bookings.travel_fee_proof_{key,mime_type,size_bytes}` removed in `2026_12_16_000003_prune_post_v1_scope_tables_and_columns` per ADR 0003.
