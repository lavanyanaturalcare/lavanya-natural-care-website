# ONZNATURAL — Production Readiness Audit

**Audit Date:** 2026-12-13  
**Baseline Commit:** `2d092eb`

---

## 1. Baseline Verification Results (Observed)

| Check | Command | Result | Details |
|---|---|---|---|
| Unit Tests | `npm test` (`vitest run`) | **PASS** | 4 test files, 18 tests passed (`security`, `shippingAndCheckout`, `catalogue`, `crmPersistence`). |
| TypeScript | `tsc --noEmit` | **PASS** | 0 errors. |
| Linter | `npm run lint` | **FAIL** | `'eslint' is not recognized` — `eslint` and config are missing from `devDependencies` and repo root. |
| Production Build | `npm run build` | **PASS (with warning)** | Built `dist/assets/index-4yduAZwz.js` (516.13 kB, >500 kB warning) + `dist/404.html` + `dist/_headers`. |
| Prod Dependencies | `npm audit --omit=dev` | **2 Vulnerabilities** | 1 moderate, 1 high in `react-router` / `react-router-dom` (`^6.22.3`). |
| All Dependencies | `npm audit` | **15 Vulnerabilities** | 4 moderate, 9 high, 2 critical across dev/build dependencies. |

---

## 2. Production Readiness Gaps

### Critical / High
1. **Lint Script Broken (`npm run lint`):** Cannot enforce code quality or CI lint gates because `eslint` is not installed or configured.
2. **No CI/CD Pipeline:** `.github/workflows/` does not exist; builds, tests, and typechecks are not automatically gated on push/PR.
3. **Database RLS & RPC Authorization Gaps:** See `docs/security-audit.md` — `log_admin_action` lacks `is_admin()` check and `SET search_path`, and direct `INSERT TO public` policies exist on `conversations`, `messages`, `customers`, and `customer_enquiries`.
4. **Catalogue Desynchronization:** AI Consultant Edge Function (`ONZ_CATALOGUE` string) and several frontend pages (`Account.tsx`, `Wishlist.tsx`, `AIConsultant.tsx`, `AIAssistantWidget.tsx`) read static arrays instead of live Supabase `products` data.
5. **Auth Session Integrity:** `Account.tsx` accepts `localStorage.getItem('onznatural_customer_session')` as a fallback user identity when no active Supabase Auth session exists.

### Medium
6. **Admin Dashboard Maintainability & Pagination:** `AdminDashboard.tsx` (3,009 lines) needs modularization into focused tab components and consistent server-side pagination/error states.
7. **Bundle Size & Code Splitting:** Main JS chunk is 516.13 kB; `/admin` and `/ai-consultant` should be lazy-loaded via `React.lazy`.
8. **AI Service Resilience & Observability:** `gemini-consultant` Edge Function lacks an upstream `AbortController` timeout, uses in-memory per-isolate rate limiting, and has no structured error/latency logging table or monitoring guide.
9. **Testing Coverage:** Automated tests cover 18 unit tests only; there are no automated integration/component tests for auth guards, admin role checks, wishlist/enquiry flows, or E2E Playwright checks.

### Low
10. **Legacy Files & Docs Cleanup:** `.env.example` still lists `VITE_GEMINI_API_KEY`; `SEED_CUSTOMERS`/`SEED_CONVERSATIONS` and `LOCAL_*` helpers remain in `crmService.ts`; `wrangler.json` and `wrangler.toml` are both present.
