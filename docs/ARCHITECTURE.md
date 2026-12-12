# ONZNATURAL — System Architecture

## Overview
ONZNATURAL (`https://onznatural.com/`) is a React + TypeScript + Vite single-page application (SPA) backed by Supabase (PostgreSQL, Auth, Row Level Security, and Deno Edge Functions) and hosted on Cloudflare Workers Static Assets.

## Layer Separation
- **Routing & Code Splitting (`src/App.tsx`):** Eagerly loads `Home`, `Products`, and `ProductDetail`; lazy-loads `AdminDashboard`, `AIConsultant`, `Account`, `Wishlist`, `Blog`, legal pages, and auth pages via `React.lazy` + `Suspense`.
- **State / Catalogue Context (`src/context/ProductContext.tsx`):** Single UI source of truth for the 17-product catalogue, hydrating from Supabase `products` and propagating admin edits across Storefront, Wishlist, Account, and AI Consultant.
- **Services (`src/services/`):**
  - `supabaseClient.ts`: Initializes the Supabase client with `persistSession` and `autoRefreshToken`.
  - `crmService.ts`: Customer profiles, hashed guest sessions, consents, conversations/messages, enquiries, wishlists, audit logs, and product CRUD.
  - `geminiService.ts`: Calls the `gemini-consultant` Supabase Edge Function and validates returned product IDs against `VERIFIED_PRODUCTS`, with a deterministic Ayurvedic fallback.
- **Domain Utilities (`src/utils/`):** `shipping.ts` (Vadodara PIN zone `₹40` vs Pan-India `₹50`), `checkout.ts` (subtotal, promo codes `WELCOME10`/`TRIO15`, shipping totals), `security.ts` (sanitization, validation, rate limiting, honeypot, PII masking), `logger.ts` (PII-masked structured logging), and `analytics.ts` (consent-gated analytics).
- **Edge Backend (`supabase/functions/gemini-consultant/index.ts`):** Server-side Gemini integration with origin allowlisting, IP rate limiting, 15s timeout, image validation, and live Supabase `products` grounding.
