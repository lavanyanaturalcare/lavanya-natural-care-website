# ONZNATURAL — Deployment & DevOps Guide

## Environments
- **Local Development:** `npm run dev` (Vite dev server at `http://localhost:5173`).
- **Preview Verification:** `npm run build && npm run preview` (or Cloudflare Workers preview deploy).
- **Production:** `https://onznatural.com/` deployed from `main` via Cloudflare Workers Static Assets (`wrangler.json` / `wrangler.toml`).

## Required Environment Variables
- **Frontend (`.env` / Cloudflare build env):**
  - `VITE_SUPABASE_URL` — Supabase project URL.
  - `VITE_SUPABASE_ANON_KEY` — Supabase public anon key (safe for browser).
- **Supabase Edge Function Secrets (Server-side only):**
  - `GEMINI_API_KEY` — Google Gemini API key.
  - `ALLOWED_ORIGINS` *(optional)* — Comma-separated extra preview origins for CORS.

## Pre-Deployment Checklist
1. Run `npm run lint` (0 errors).
2. Run `npx tsc --noEmit` (0 errors).
3. Run `npm test` (all Vitest suites passing).
4. Run `npm run build` (`dist/404.html` and `dist/_headers` created).
5. Apply any new SQL migrations in `supabase/migrations/` via Supabase SQL Editor or `supabase db push`.
6. Deploy updated Edge Functions (`supabase functions deploy gemini-consultant`) if modified.
7. Verify on preview URL before promoting to `https://onznatural.com/`.

## Rollback Procedure
- **Frontend:** In Cloudflare Dashboard → Workers & Pages → `onznatural` → Deployments, select the previous known-good deployment and click **Rollback** (or `git revert <commit>` and push to `main`).
- **Database:** Follow the rollback SQL block at the bottom of the corresponding file in `supabase/migrations/`.
