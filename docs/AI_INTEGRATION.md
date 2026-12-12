# ONZNATURAL — AI Integration Guide

## Architecture
The Botanical AI Consultant (`src/pages/AIConsultant.tsx` and `src/components/AIAssistantWidget.tsx`) calls `src/services/geminiService.ts`, which invokes the server-side Supabase Edge Function `supabase/functions/gemini-consultant/index.ts`.

## Safety & Grounding Rules
- **No Client-Side API Keys:** Gemini credentials live only in Supabase Edge Function secrets (`GEMINI_API_KEY`), sent via the `x-goog-api-key` header.
- **Live Catalogue Grounding:** `gemini-consultant` queries `public.products` at runtime (falling back to the verified 17-product catalogue if unavailable) and instructs Gemini never to invent products, ingredients, prices, or medical claims.
- **Client-Side Product ID Validation:** `geminiService.ts` filters all returned `recommendedProductIds` against `VERIFIED_PRODUCTS`.
- **Resilient Fallback:** If the Edge Function times out (15s `AbortController`), is rate-limited, or is offline, `geminiService.ts` falls back to its deterministic multilingual (`en`, `hi`, `gu`) Ayurvedic engine.
- **Consent-First Storage:** AI chat messages are persisted to `conversations` / `messages` only when the visitor grants consent.
