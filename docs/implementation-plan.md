# ONZNATURAL — Staged Implementation Plan

**Baseline Commit:** `2d092eb`

This plan follows the 9-stage execution strategy in order, preserving all working storefront features, product photography, URLs, and checkout/WhatsApp/UPI/COD flows.

---

## Stage 1: Repository Audit & Architecture Report (Current)
- [x] Inspect repository files, dependencies, migrations, Edge Functions, tests, and build.
- [x] Run baseline checks (`npm test`, `tsc --noEmit`, `npm run lint`, `npm run build`, `npm audit`).
- [x] Author `docs/architecture-audit.md`, `docs/production-readiness-audit.md`, `docs/security-audit.md`, `docs/implementation-plan.md`.

## Stage 2: Critical Security & Data Integrity Fixes
- Create new non-destructive Supabase migration `supabase/migrations/20261213_security_hardening.sql` (with rollback script):
  - Add `IF NOT public.is_admin()` guard and `SET search_path = public` to `log_admin_action`.
  - Add `SET search_path = public` to `append_guest_message`, `submit_guest_enquiry`, and `create_or_get_guest_session`.
  - Tighten RLS policies on `messages`, `conversations`, `customer_enquiries`, and `customers` so guest writes go through validated RPCs or match `auth.uid()`.
- Harden `supabase/functions/gemini-consultant/index.ts`:
  - Restrict CORS origins (`https://onznatural.com` + configurable `ALLOWED_ORIGINS` / localhost dev).
  - Move `GEMINI_API_KEY` from query string to `x-goog-api-key` header.
  - Add `AbortController` timeout (e.g., 15s) and structured safe error handling.
- Remove `onznatural_customer_session` auth bypass in `Account.tsx` and `SignIn.tsx`; remove unused `VITE_GEMINI_API_KEY` from `.env.example` and dead `SEED_*`/`LOCAL_*` fallbacks in `crmService.ts` where appropriate.
- Upgrade `react-router-dom` within safe range (`npm update` / `6.x` patched release) to resolve `npm audit --omit=dev` advisories.
- Add ESLint configuration + install `eslint` devDependencies so `npm run lint` passes with 0 warnings.

## Stage 3: Product Catalogue & Backend Consistency
- Make `ProductContext` (backed by Supabase `products` table, initialized from `productsData`) the single UI source of truth across `Wishlist.tsx`, `Account.tsx`, `AIConsultant.tsx`, `AIAssistantWidget.tsx`, and `AdminDashboard.tsx`.
- Update `supabase/functions/gemini-consultant/index.ts` to dynamically load active products from Supabase `products` table (with verified fallback) so admin edits reflect in AI recommendations.
- Ensure consistent error/retry states when Supabase is unreachable (no silent fake success).

## Stage 4: Customer Authentication & Account Experience
- Verify and harden `SignIn.tsx`, `SignUp.tsx`, `ForgotPassword.tsx`, `Account.tsx` using real Supabase Auth sessions only (session persistence, expiration/auth listener, protected `/account` redirect, profile update, consent revocation, data deletion request).

## Stage 5: Owner Dashboard & AI Integration
- Split `src/pages/AdminDashboard.tsx` (3,009 lines) into clean, maintainable tab modules under `src/components/admin/` (`OverviewTab`, `CustomersTab`, `CatalogueTab`, `ChatsTab`, `EnquiriesTab`, `PrivacyTab`, `AuditTab`, etc.) without changing working functionality.
- Add server-side pagination / clear loading, empty, and error states across admin views.
- Harden `geminiService.ts` and `AIConsultant.tsx` consent-first persistence and output validation.

## Stage 6: UI/UX & Responsive Improvements
- Audit and fix responsive layouts, overflow, accessibility (focus, labels, contrast), and empty/loading/error states across `360px`, `390px`, `430px`, `768px`, `1024px`, `1366px`, `1440px`, and `1920px`.

## Stage 7: SEO, Performance & Observability
- Add `React.lazy` + `Suspense` route code-splitting in `src/App.tsx` to eliminate the `>500 kB` main chunk warning.
- Verify canonicals, `sitemap.xml`, `robots.txt`, Open Graph, JSON-LD (`Product`, `Organization`), and 404 handling.
- Add structured client/edge error logging helper without exposing PII or secrets.

## Stage 8: Automated & Manual Testing
- Expand Vitest unit & integration tests (auth guards, RLS/RPC contract checks, catalogue consistency, checkout/shipping, security sanitization/rate-limit, admin helpers).
- Run `npm run lint`, `tsc --noEmit`, `npm test`, `npm run build`, and responsive/route browser verification.

## Stage 9: Documentation, CI & Preview Deployment
- Add `.github/workflows/ci.yml` for automated lint, typecheck, test, and build.
- Create/update all required `docs/` guides (`ARCHITECTURE.md`, `DATABASE.md`, `SECURITY.md`, `DEPLOYMENT.md`, `OWNER_GUIDE.md`, `ADMIN_GUIDE.md`, `SUPABASE_GUIDE.md`, `AI_INTEGRATION.md`, `BACKUP_AND_RECOVERY.md`, `TROUBLESHOOTING.md`, `PRODUCTION_READINESS.md`).
- Deploy to preview (not production without owner approval) and deliver final acceptance report.
