# ONZNATURAL — Store Owner Guide

## 1. Accessing the Owner Dashboard (`/admin`)
1. Visit `https://onznatural.com/admin`.
2. Sign in with your verified Supabase Auth email and password.
3. Only accounts listed in Supabase `public.admin_users` are allowed in. Regular customers cannot access `/admin`.

## 2. Managing Products
1. Open the **Catalogue** tab.
2. Click **Edit** on any product to update selling price, MRP, stock count, or availability (`In Stock`, `Low Stock`, `Out of Stock`, `Discontinued`), or click **Add Product** to create a new item.
3. Changes save to Supabase `products` and update the storefront, wishlist, and AI consultant.

## 3. Viewing Customer Enquiries & WhatsApp Orders
1. Open the **Orders & Leads** tab.
2. New enquiries appear with a `new` status badge.
3. Click the WhatsApp action to follow up with the customer, then update the status to `Contacted` or `Resolved`.

## 4. Viewing AI Consultations
1. Open the **AI Chats** tab.
2. Only conversations where the visitor granted consent are stored. You can search, filter by status/date, inspect recommended product IDs, and export CSVs.

## 5. Privacy & Erasure Requests
1. Open the **Privacy** tab to review DPDP deletion requests and consent records.
2. Click **Process Erasure** after verifying a request to purge personal records cleanly.
