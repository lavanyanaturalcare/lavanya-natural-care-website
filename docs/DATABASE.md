# ONZNATURAL — Database Schema & Migrations

## PostgreSQL Tables (Supabase `public` schema)
1. `customers` — Registered and lead customer profiles (`auth_user_id`, `full_name`, `email`, `phone`, `preferred_language`, `status`).
2. `customer_sessions` — Cryptographically hashed guest session tokens (`session_token_hash`, 30-day expiration).
3. `customer_consents` — Auditable DPDP Act consent grants/revocations.
4. `products` — Authoritative 17-product catalogue (`id`, `name`, `category`, `mrp`, `discount_price`, `stock_quantity`, `availability_status`, `ingredients`, `benefits`, `image`).
5. `conversations` — AI consultation sessions linked to `customer_id` or hashed `session_id`.
6. `messages` — Chronological chat turns (`sender`: `customer` | `ai`, `message_content`, `recommended_product_ids`, `metadata` JSONB).
7. `product_interests` & `customer_events` — Consent-aware behavioral telemetry.
8. `customer_enquiries` — Contact form & WhatsApp/COD/UPI order leads (`status`: `new` | `contacted` | `resolved` | `closed`).
9. `customer_wishlists` — Saved products for authenticated customers.
10. `data_deletion_requests` — DPDP Right-to-Erasure queue.
11. `admin_users` — Owner/staff allowlist mapped to `auth.users(id)` (`super_admin`, `store_manager`, `support_agent`).
12. `admin_audit_logs` — Immutable trail of admin actions (`admin_user_id`, `action`, `target_entity`, `target_id`, `details`).
13. `retention_policies` — Configurable retention windows.

## Migration History (`supabase/migrations/`)
1. `20261120_onznatural_upgrade.sql` — Core CRM, hashed guest sessions, and RPCs.
2. `20261121_fix_auth_and_admin.sql` — `admin_users`, `products`, `customer_events`, `admin_audit_logs`.
3. `20261126_harden_rls_policies.sql` — `public.is_admin()` helper and RLS enforcement.
4. `20261127_fix_data_history_and_rpcs.sql` — Chat `metadata`, chronological indexes, `submit_guest_enquiry`, `log_admin_action`.
5. `20261213_security_hardening.sql` — Enforces `public.is_admin()` inside `log_admin_action`, sets `SET search_path = public` on `SECURITY DEFINER` RPCs, and tightens direct table `INSERT` RLS policies.
