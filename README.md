# Malik’s Rent A Car — Platform Delivery & Deployment Guide

> **Slogan:** Drive Your Way | Rent with Confidence  
> **Market:** Lahore & Intercity Pakistan (`Asia/Karachi`, `PKR`)  
> **Status:** Portfolio Demonstration Build — Requires Owner Verification Before Public Launch

## Repository Structure
- `web/` — Next.js 16 App Router + TypeScript + Tailwind CSS + GSAP ScrollTrigger website & REST API
- `web/public/sequences/video-01..03/` — Extracted 100-frame 1080p JPG sequences for all three scroll-scrubbed scenes
- `web/public/brand/maliks-logo.jpeg` — Approved original Malik’s Rent A Car artwork
- `db/migrations/` — PostgreSQL / Supabase SQL schema (`001_initial_schema.sql`, `002_rls_policies.sql`)
- `flutter_app/` — Flutter 3 / Material 3 staff operations companion app wired to the same REST API
- `docs/API_CONTRACT.md` & `docs/QA_CHECKLIST.md` — Shared API contract & acceptance test checklist

## Local Development (Zero-Config)
1. `cd web`
2. `npm install`
3. `npm run dev`
   - Local persistence uses Node's built-in `node:sqlite` (`web/data/maliks.sqlite`) and auto-seeds clearly labeled `DEMO` records.
4. Run automated tests & typecheck:
   - `npx vitest run`
   - `npm run build`

## Production Deployment (Vercel + Managed PostgreSQL)
1. Provision a persistent PostgreSQL database (Supabase or Neon) and apply `db/migrations/001_initial_schema.sql` and `db/migrations/002_rls_policies.sql`.
2. Deploy `web/` to Vercel (`Root Directory: web`).
3. Set Environment Variables from `.env.example`:
   - `DATABASE_URL`
   - `APP_SESSION_SECRET` (32+ random bytes)
   - `NEXT_PUBLIC_DEMO_MODE="false"` (only after owner verifies all items below)
   - `NEXT_PUBLIC_WHATSAPP_NUMBER_E164` & `NEXT_PUBLIC_WHATSAPP_VERIFIED="true"`

## Remaining Owner-Verification Items (Blocking Production Launch)
1. **WhatsApp Number:** Dictated `030164467464` (12 digits) must be confirmed as a valid 11-digit Pakistan mobile number (`923XXXXXXXXX` in E.164) before enabling `wa.me` links.
2. **Branch Address:** Confirm exact street address (currently `Phase 1, Bedian Road, Lahore, Punjab, Pakistan` marked as Demo placeholder).
3. **Email & Domain:** Confirm owned domain & mailbox (`contact@maliksrentacar.example` is a placeholder).
4. **Real Fleet, Rates & Policies:** Replace demo vehicles, PKR tariffs, insurance documents, and draft legal policies with verified company records.
5. **Android APK Build:** Compile `flutter_app/` on a machine with Flutter & Android SDK installed (`flutter build apk --release`).
