# ONZNATURAL — Supabase Configuration Guide

## 1. Frontend Environment Variables
Set these in `.env.local` (for local development) and in Cloudflare Workers build environment variables:
- `VITE_SUPABASE_URL` — Your Supabase Project URL (`https://<project-ref>.supabase.co`).
- `VITE_SUPABASE_ANON_KEY` — Your Supabase `anon` public key.

## 2. Server-Side Edge Function Secrets
Never put `GEMINI_API_KEY` or `SUPABASE_SERVICE_ROLE_KEY` in `VITE_*` variables. Set them in Supabase only:
```bash
supabase secrets set GEMINI_API_KEY="your-gemini-api-key"
```

## 3. Applying Database Migrations
Run the SQL files in `supabase/migrations/` in chronological order in the **Supabase SQL Editor** (or via `supabase db push`), ending with:
- `supabase/migrations/20261213_security_hardening.sql`

## 4. Deploying the AI Edge Function
```bash
supabase functions deploy gemini-consultant
```
