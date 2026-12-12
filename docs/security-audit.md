# ONZNATURAL — Security Audit

**Audit Date:** 2026-12-13  
**Baseline Commit:** `2d092eb`

---

## 1. Positive Controls Already Present

- Gemini API calls are routed through `supabase/functions/gemini-consultant/index.ts` using `Deno.env.get("GEMINI_API_KEY")`; no Gemini secret is bundled in `src/`.
- `AdminDashboard.tsx` checks `supabase.auth.getSession()` and verifies membership in `public.admin_users` (`user_id = session.user.id`).
- `public/_headers` sets `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, `Strict-Transport-Security`, and a `Content-Security-Policy`.
- `src/utils/security.ts` provides `sanitizeInput`, `checkRateLimit`, `recordFailedAttempt`, and `isBotDetected` honeypot helpers.

---

## 2. Verified Security Findings

### CRITICAL / HIGH

1. **`log_admin_action` RPC Missing Admin Authorization & `search_path` (`supabase/migrations/20261127_fix_data_history_and_rpcs.sql:110-144`)**
   - `public.log_admin_action` is `SECURITY DEFINER` **without** `SET search_path = public` and **without** verifying `public.is_admin()`.
   - Any authenticated customer (or caller with `EXECUTE` grant) can invoke `supabase.rpc('log_admin_action', ...)` and forge entries in `public.admin_audit_logs`.
   - `append_guest_message` and `submit_guest_enquiry` in the same migration are also `SECURITY DEFINER` without `SET search_path = public`.

2. **Overly Permissive Public `INSERT` RLS Policies (`supabase/migrations/20261126_harden_rls_policies.sql`)**
   - `public.messages` has `CREATE POLICY "Public can insert messages" ON public.messages FOR INSERT TO public WITH CHECK (conversation_id IS NOT NULL);` — bypasses `append_guest_message` token verification and allows inserting forged `ai` or `customer` messages into any known/guessed `conversation_id`.
   - `public.conversations` (`WITH CHECK (session_id IS NOT NULL)`), `public.customers` (`WITH CHECK (email IS NOT NULL)`), and `public.customer_enquiries` (`WITH CHECK (customer_name IS NOT NULL AND contact_details IS NOT NULL)`) allow unauthenticated direct table inserts bypassing RPC validation/rate limits.

3. **Client-Side `localStorage` Session Fallback on `/account` (`src/pages/Account.tsx:58-86`, `src/pages/SignIn.tsx:71`)**
   - `SignIn.tsx` caches user details in `localStorage` (`onznatural_customer_session`), and `Account.tsx` uses that local object as `effectiveUser` if `supabase.auth.getUser()` returns `null` (e.g., expired or signed-out session). This blurs real auth state and allows stale/tampered local data to render an authenticated profile UI.

4. **Permissive CORS on Gemini Edge Function (`supabase/functions/gemini-consultant/index.ts:9-13`)**
   - `Access-Control-Allow-Origin: "*"` allows any third-party origin to call the Edge Function endpoint directly. Should be restricted to `https://onznatural.com` (and configured dev/preview origins).

5. **Production Dependency Vulnerabilities (`npm audit --omit=dev`)**
   - `react-router` / `react-router-dom` (`^6.22.3`) has 2 known advisories (1 High: open redirect / SSR deserialization / ReDoS; 1 Moderate).

### MEDIUM

6. **Gemini API Key Passed in URL Query String (`supabase/functions/gemini-consultant/index.ts:144`)**
   - `geminiUrl` appends `?key=${geminiKey}` instead of passing `x-goog-api-key` in request headers (headers avoid accidental URL/access-log leakage).
7. **No Upstream Fetch Timeout on Gemini Calls (`supabase/functions/gemini-consultant/index.ts:145`)**
   - Missing `AbortController` timeout can leave Edge Function invocations hanging when upstream Gemini is slow.
8. **`.env.example` & `supabaseClient.ts` Configuration Hygiene**
   - `.env.example` still documents `VITE_GEMINI_API_KEY` (unused on client).
   - `supabaseClient.ts` hardcodes `DEFAULT_SUPABASE_URL` and `DEFAULT_SUPABASE_ANON_KEY` fallback values.
9. **Supabase Edge Function Rate Limiting**
   - `rateLimitMap` in `gemini-consultant/index.ts` is in-memory per Deno isolate, so it resets on cold starts and does not coordinate across isolates.
