# ONZNATURAL — Security Architecture

## Authentication & Authorization
- **Customer Auth:** Handled exclusively by Supabase Auth (`SignIn.tsx`, `SignUp.tsx`, `ForgotPassword.tsx`, `Account.tsx`). `/account` listens to `onAuthStateChange` and redirects unauthenticated or signed-out visitors to `/login`.
- **Owner/Admin Auth (`/admin`):** Requires both a valid Supabase Auth session **and** a matching `user_id` row in `public.admin_users`. `public.is_admin()` enforces admin-only reads and writes at the database RLS layer.
- **Zero Client Secrets:** `GEMINI_API_KEY` is stored solely as a Supabase Edge Function secret and sent via the `x-goog-api-key` header (never in URLs or `VITE_*` client bundles).

## Database & Edge Protections
- **RLS & RPC Hardening (`20261213_security_hardening.sql`):**
  - `log_admin_action` verifies `public.is_admin()` server-side.
  - All `SECURITY DEFINER` functions pin `SET search_path = public`.
  - Guest writes to conversations, messages, and enquiries route through token-validated RPCs (`start_guest_conversation`, `append_guest_message`, `submit_guest_enquiry`).
- **Edge Function (`gemini-consultant`):** Origin allowlist CORS (`https://onznatural.com`, `https://www.onznatural.com`), 15-second upstream timeout, image MIME/size validation, and IP rate limiting.
- **HTTP Security Headers (`public/_headers`):** `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Strict-Transport-Security`, `Referrer-Policy`, `Permissions-Policy`, and `Content-Security-Policy`.
- **Client Input & Rate Limiting (`src/utils/security.ts`):** Input sanitization, password complexity checks, honeypot fields, and brute-force throttling on login/signup/password reset/contact forms.
