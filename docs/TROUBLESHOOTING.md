# ONZNATURAL — Troubleshooting Guide

## 1. `/admin` Shows "Access Denied" After Login
- Confirm the user's `auth.users.id` exists in `public.admin_users.user_id`.
- Confirm the user's email is verified in Supabase Auth.

## 2. `npm run lint` Fails Locally
- Ensure dependencies are installed with `npm ci`.
- On Windows PowerShell, if `npx` is blocked by execution policy, run `npm.cmd run lint` or `node ./node_modules/eslint/bin/eslint.js . --quiet`.

## 3. AI Consultant Falls Back to Local Engine
- Check that `gemini-consultant` Edge Function is deployed and `GEMINI_API_KEY` is set in Supabase secrets.
- Check Supabase Edge Function logs for `429` (rate limit), `502` (upstream Gemini error), or `504` (15s timeout).
- Verify the request origin is in `ALLOWED_ORIGINS` if testing from a custom preview URL.

## 4. Product Changes Not Appearing
- Confirm the Supabase `products` table update succeeded in `/admin` (errors are now surfaced instead of silently cached).
- Refresh the storefront or verify `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY` point to the expected Supabase project.
