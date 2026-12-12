# ONZNATURAL — Backup & Recovery Guide

## 1. Automated & Manual Database Backups (Supabase)
- **Supabase Dashboard Backups:** Navigate to **Project Settings → Database → Backups** in Supabase to view scheduled backups (or enable Point-in-Time Recovery on Pro plans).
- **Manual Logical Dump (Before Any Schema Migration):**
  ```bash
  pg_dump "$SUPABASE_DB_URL" --format=custom --no-owner --file="onznatural_backup_$(date +%Y%m%d).dump"
  ```
- **CSV Operational Exports:** From `/admin`, you can export Customers, AI Chats, and Enquiries as CSV at any time.

## 2. Recovery Procedures
- **Restore from Logical Dump:**
  ```bash
  pg_restore --clean --if-exists --no-owner --dbname="$SUPABASE_DB_URL" onznatural_backup_YYYYMMDD.dump
  ```
- **Rollback a Migration:** Every migration in `supabase/migrations/` is additive/non-destructive. If a policy or RPC change causes an issue, run the rollback section documented at the bottom of `supabase/migrations/20261213_security_hardening.sql`.
- **Frontend Rollback:** Re-deploy the previous verified Git commit or roll back to the previous deployment in Cloudflare Workers & Pages.
