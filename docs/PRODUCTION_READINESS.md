# ONZNATURAL — Production Readiness Summary

## Engineering Status
- **Architecture:** Route-level `React.lazy` code-splitting, centralized `ProductContext`, modularized admin login/help components, and PII-masked structured logging (`src/utils/logger.ts`).
- **Security:** Supabase RLS + `log_admin_action` `is_admin()` guard (`20261213_security_hardening.sql`), strict Supabase Auth session check on `/account` and `/admin`, hardened `gemini-consultant` Edge Function (origin allowlist, `x-goog-api-key` header, 15s timeout, image validation), and `0` production dependency vulnerabilities (`npm audit --omit=dev`).
- **CI/CD:** `.github/workflows/ci.yml` runs `npm ci`, `npm run lint`, `npx tsc --noEmit`, `npm test`, and `npm run build` on every push/PR to `main`.

## Remaining Owner Actions Before Production Promotion
1. Apply `supabase/migrations/20261213_security_hardening.sql` in the Supabase SQL Editor.
2. Deploy the updated Edge Function: `supabase functions deploy gemini-consultant`.
3. Verify preview deployment and approve promotion to `https://onznatural.com/`.
