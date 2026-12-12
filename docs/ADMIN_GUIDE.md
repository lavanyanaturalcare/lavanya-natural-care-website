# ONZNATURAL — Administrator Operations Guide

## Roles & Access Control
Administrator roles in `public.admin_users` support:
- `super_admin`: Full owner access to all tabs, catalogue, privacy erasure, and audit logs.
- `store_manager`: Day-to-day catalogue, enquiry, and chat management.
- `support_agent`: Customer enquiry and consultation review.

## Adding a Staff Member
1. Create the user in **Supabase Dashboard → Authentication → Users**.
2. Copy their `user_id` (UUID).
3. Insert a row into **Table Editor → `admin_users`** with `user_id`, `email`, `full_name`, and `role`.

## Audit Trail
Every product edit, product creation/deletion, status update, and deletion request action is recorded in `admin_audit_logs` via the `public.log_admin_action` RPC, which verifies `public.is_admin()` server-side.
