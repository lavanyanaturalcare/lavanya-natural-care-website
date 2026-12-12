# ONZNATURAL — Architecture Audit

**Repository:** `https://github.com/lavanyanaturalcare/lavanya-natural-care-website.git`  
**Live Domain:** `https://onznatural.com/`  
**Audit Date:** 2026-12-13  
**Baseline Commit:** `2d092eb`

---

## 1. Verified Technology Stack

| Layer | Technology (Observed in `package.json` & Repo) |
|---|---|
| Frontend Framework | React `^18.2.0`, TypeScript `^5.2.2` |
| Build Tool | Vite `^5.1.6` (running `5.4.21`) + `scripts/postbuild.js` |
| Styling | Tailwind CSS `^3.4.1`, PostCSS, Lucide React `^0.344.0` |
| Routing | React Router DOM `^6.22.3` (`BrowserRouter` in `src/App.tsx`) |
| Backend / Database / Auth | Supabase (`@supabase/supabase-js` `^2.109.0`), PostgreSQL + RLS + RPCs |
| AI Integration | Supabase Edge Function (`supabase/functions/gemini-consultant/index.ts`) calling Google Gemini (`gemini-2.5-flash`) |
| Testing | Vitest `^2.1.8` (4 test files, 18 tests) |
| Hosting / Edge | Cloudflare Workers Static Assets (`wrangler.json` + `wrangler.toml`, `not_found_handling: "single-page-application"`) |

---

## 2. Current Directory & Module Map

- **Entry & Routing:** `src/main.tsx`, `src/App.tsx` (20+ routes: storefront, 17 product pages, 3 blog posts, 5 legal/policy pages, auth, `/account`, `/wishlist`, `/ai-consultant`, `/admin`).
- **Context:** `src/context/ProductContext.tsx` (hydrates `productsData` from Supabase `products` table via `getProductsFromDb()`).
- **Pages (`src/pages/`):**
  - Storefront: `Home.tsx`, `Products.tsx`, `ProductDetail.tsx`, `About.tsx`, `Ingredients.tsx`, `Process.tsx`, `Blog.tsx`, `BlogPost.tsx`, `Contact.tsx`, `Wishlist.tsx`, `NotFound.tsx`.
  - Legal: `PrivacyPolicy.tsx`, `Terms.tsx`, `CookiePolicy.tsx`, `ShippingDelivery.tsx`, `RefundPolicy.tsx`.
  - Auth & Account: `SignIn.tsx`, `SignUp.tsx`, `ForgotPassword.tsx`, `Account.tsx`.
  - AI & Admin: `AIConsultant.tsx` (~1,500+ lines), `AdminDashboard.tsx` (3,009 lines).
- **Services (`src/services/`):**
  - `supabaseClient.ts`: Initializes Supabase client.
  - `crmService.ts` (1,442 lines): Customers, sessions, consents, conversations, messages, enquiries, deletion requests, audit logs, wishlist, and product CRUD.
  - `geminiService.ts` (603 lines): Calls `supabase.functions.invoke('gemini-consultant')` with local deterministic Ayurvedic fallback.
- **Data (`src/data/`):** `products.ts`, `productKnowledge.ts`, `ingredients.ts`, `process.ts`, `blogPosts.ts`, `social.ts`.
- **Utilities (`src/utils/`):** `checkout.ts`, `shipping.ts`, `security.ts`, `analytics.ts`.
- **Database & Edge (`supabase/`):** `schema.sql`, 4 migration files (`20261120`–`20261127`), `supabase/functions/gemini-consultant/index.ts`.

---

## 3. Actual Architectural Problems Found

1. **Monolithic UI Components:**
   - `src/pages/AdminDashboard.tsx` is **3,009 lines** in a single component managing auth, overview metrics, customers, events, interests, chats, catalogue CRUD, enquiries, privacy/deletion, audit logs, settings, and help docs.
   - `src/pages/AIConsultant.tsx` and `src/services/crmService.ts` (1,442 lines) similarly mix multiple domains in single files.
2. **Broken Single Source of Truth for Products:**
   - `ProductContext.tsx` syncs Supabase `products` for the storefront, **but** `Account.tsx`, `Wishlist.tsx`, `AIConsultant.tsx`, `AdminDashboard.tsx`, `geminiService.ts`, and `crmService.ts` import static `VERIFIED_PRODUCTS` (`src/data/productKnowledge.ts`), `AIAssistantWidget.tsx` imports `productsData` (`src/data/products.ts`), and `supabase/functions/gemini-consultant/index.ts` hardcodes `ONZ_CATALOGUE` as a string literal (lines 33–51).
   - Consequence: Admin price, stock, or availability changes in `/admin` do not propagate to Wishlist, Account, or AI Consultant prompts/recommendations.
3. **No Route-Level Code Splitting:**
   - `src/App.tsx` eagerly imports `AdminDashboard.tsx` and `AIConsultant.tsx`, inflating the main bundle (`dist/assets/index-4yduAZwz.js` = **516.13 kB**, triggering Vite's `>500 kB` chunk warning).
4. **Silent Local Fallbacks & Dead Legacy Code:**
   - `crmService.ts` retains `SEED_CUSTOMERS`, `SEED_CONVERSATIONS`, `LOCAL_CUSTOMERS_KEY`, `LOCAL_ENQUIRIES_KEY`, `LOCAL_PRODUCTS_KEY`, and `RETENTION_STORAGE_KEY`.
   - `SignIn.tsx` writes `onznatural_customer_session` to `localStorage`, and `Account.tsx` (lines 58–86) falls back to that `localStorage` payload when `supabase.auth.getUser()` returns `null`.
   - `src/components/ApiKeyModal.tsx` and `VITE_GEMINI_API_KEY` in `.env.example` are remnants of client-side Gemini usage even though AI now runs via Edge Function.
5. **Client-Side Environment Fallback:**
   - `src/services/supabaseClient.ts` hardcodes `DEFAULT_SUPABASE_URL` and `DEFAULT_SUPABASE_ANON_KEY`, masking missing `.env` configuration.
6. **Duplicate Wrangler Configs & Node Modules Patching:**
   - Both `wrangler.json` and `wrangler.toml` exist in root, and `scripts/patch-wrangler.js` mutates `node_modules/wrangler` on `postinstall`.
