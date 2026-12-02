# MALIK'S RENT A CAR — COMPLETE CINEMATIC WEBSITE + FLUTTER APP MASTER BUILD SPEC

**Version:** 1.0 | **Market:** Pakistan | **Implementation:** Google Antigravity | **Project type:** Working portfolio demonstration with production-ready architecture

## 0. Non-negotiable project brief
Build a complete, elegant, high-performance, **fully functional** rental-car platform for **Malik’s Rent A Car**, not a static mockup. Include (a) cinematic scroll-driven React website with exactly three supplied 10-second video sequences, (b) searchable Pakistan-relevant car catalog, real date-based booking workflow, (c) secure web admin, (d) matching Flutter Android APK with owner operations dashboard, and (e) one shared authenticated backend and database. Brand: black, vivid red, white, subtle silver; preserve the user's approved storefront and logo. Website styling should be premium UK-agency quality, with restrained morphic-glass surfaces, polished rounded controls, bento layouts, accessible typography, responsive motion. Business context must remain believable in Lahore, Pakistan.

**Implementation integrity:** Never claim sample bookings, payments, reviews, inventory or availability are real. Explicitly label demonstration records. Production requires actual business-verified fleet, rental rates, locations, contacts, policies and credentials.

## 1. Inputs and read-only audit first
- Inspect project directory and existing code/assets **read-only** before modifying anything. Do not overwrite unrelated projects or secrets.
- Request or locate the approved 1080×1080 Malik’s logo, the provided storefront image, and three exported 10-second video clips (or frame sequences). If absent, create explicit placeholders and report missing assets; never claim videos have been generated.
- Preserve exact reference business name **Malik’s Rent A Car**, slogan **Drive Your Way | Rent with Confidence**, and the storefront's black/red/white identity.
- The business address below is **fictional placeholder text** supplied for demo purposes, not a verified real branch: `Phase 1, Bedian Road, Lahore, Punjab, Pakistan`. Show “Demo location — confirm before launch” in sample mode. Do not invent coordinates or a live Google Maps listing.
- Contact email: **not verified**. Use a clearly marked placeholder such as `contact@maliksrentacar.example` until the owner provides an actual owned domain/email. Never silently invent a working mailbox.
- WhatsApp: user dictated `zero three zero سولہ double four six seven four six four`, which appears to yield `030164467464` (12 digits, inconsistent with an ordinary Pakistan mobile number). **Must ask the owner to verify the exact 11-digit Pakistan number before activating any wa.me link.** Implement a genuine floating WhatsApp button at bottom-right with a single central config `WHATSAPP_NUMBER_E164`; when valid, link to `https://wa.me/${WHATSAPP_NUMBER_E164}` with a prefilled inquiry. In demo mode show button but disable external navigation and indicate “WhatsApp number pending confirmation.” Do not use a guessed recipient. The user wants the DigiFormation WhatsApp contact temporarily, not a Malik’s number.

## 2. Tech stack
- React + TypeScript; Next.js App Router preferred if supported; Tailwind CSS latest stable compatible release; accessible component primitives; Motion/Framer Motion and GSAP ScrollTrigger only where appropriate; Lenis optional if it does not interfere with native accessibility/scroll control.
- Backend: choose a cohesive production-capable solution, e.g. PostgreSQL + secure API + managed auth + object storage + realtime subscriptions; Supabase is an acceptable implementation if provisioned, or equivalent. Do not fabricate keys or pretend services are connected.
- Flutter stable + Dart for Android APK, Material 3 with bespoke shared brand tokens; API integration to **the same backend**, never an isolated fake local dataset for production.
- Prefer server-side price/availability calculation, row-level tenant isolation, migrations, typed contracts, logging, backups and least-privilege auth.
- Deploy web to **Vercel**. Keep API and database hosted with suitable persistent managed services, not ephemeral Vercel file storage.

## 3. Design system and site-wide UX
- Colors: #0B0D12 / #14171E charcoal, #E50920 brand red, #F5F6F8 white, neutral silver. Refined contrast and restrained glass effects; avoid heavy blur obscuring readability.
- Unique custom logo lockup (provided 1080×1080 artwork); proper favicon, Android adaptive icon, Open Graph cover and header wordmark variants. Keep original logo intact, no redraw or typography distortion without approval.
- Slim floating header; logo top-left **only**, not duplicated on hero; nav links Fleet, How It Works, Services, About, Contact, My Bookings; Book a Car CTA; account menu. Mobile bottom-sheet menu.
- Real floating WhatsApp button anchored bottom-right with proper WhatsApp icon and working link **only after verification**; no unrelated WhatsApp numbers.
- Premium UI: crisp vehicle cards, accessible filters, gentle gradients, morphing-glass panels, polished buttons, rounded corners, hover/focus states, skeletons, loading/error/empty states, toast confirmations, calendar interactions and mobile-first layouts.
- Urdu/English-ready content architecture; default polished English; PKR formatting; Pakistan local dates/time zone `Asia/Karachi`.
- Respect reduced-motion; optimized LCP/CLS; alt text; keyboard focus; no fake social proof or fake Google ratings.

## 4. Three scroll-driven videos — EXACT storyboard
All videos are **10 seconds, 16:9 landscape, highest native quality (1080p minimum; 4K if available), completely silent**, no music/dialogue/voiceover, no text overlays, no frame counters, no compression artifacts, no motion smear. Preserve the same Malik’s storefront, cars, black-shirt male representative and light-purple/blue-shirt male customer. All visible employees/workers male. Realistic Pakistani streets, office, vehicles, and right-hand-drive.

### VIDEO 01 — Hero / Fleet Overview (10s)
**Reference:** approved exterior storefront photo. **0–3s:** broad stable full storefront with sign “Malik’s Rent A Car,” services panel, and five parked vehicles. **3–7s:** smooth gentle dolly toward front row: white Toyota sedan, black Toyota sedan, white BMW sedan, black Toyota SUV, white Toyota pickup/SUV. **7–10s:** subtle lateral glide showing fleet and storefront together. No cars move. Preserve logo, building, car identities and parking positions. Single continuous camera movement. Website: full-bleed, full-viewport pinned hero with scroll-scrubbed image sequence and clean text overlay placed away from logo/vehicles. Avoid placing duplicate logo over hero.

### VIDEO 02 — Office Consultation / Booking Discussion (10s)
**Reference:** approved single office interior still (not a collage). **0–3s:** same representative in black shirt and male customer in light blue/lavender shirt sit across the wooden desk under Malik’s branded wall. **3–7s:** customer discusses Toyota Corolla rental; representative shows vehicle options on laptop. **7–10s:** customer examines dates/terms and nods; representative indicates booking selection. No key handover yet. Natural silent gestures, stable office furniture and faces. Website: zigzag pinned service story, beside readable “Choose your car and confirm your dates” text.

### VIDEO 03 — Car Selection, Key Handover & Departure (10s)
**Reference:** approved single outdoor key-handover still (not a collage). **0–3s:** representative accompanies same customer among parked cars and points to selected **white Toyota Corolla**. **3–6s:** representative passes the key to customer beside that same car. **6–10s:** customer opens **right-hand driver's door**, enters, closes door and drives that **same white Toyota Corolla** carefully out of the lot; rear three-quarter tracking exit. All other cars stay stationary; same storefront, people and clothing. Website: zigzag pinned “Collect your keys and drive” section.

### Video engineering
- Extract all supplied footage into consistently named, optimized JPG/WebP/AVIF frame sequences; target responsive image sizing, preload adjacent frames, and use `<canvas>` or optimized `<img>` sequence. Maintain all frames and smooth scrub **forward and reverse**.
- **Pin each scene centered in viewport** until its complete frame sequence has scrubbed; only then allow the next section. No overlap with sticky header, no sudden frame skipping, no blank flashes, no uncontrolled auto-play, no video sound. Set measured scroll distances based on sequence length; ensure mobile works. Use poster frame and accessible static fallback for reduced motion/low memory.
- First scene full-width/fullscreen hero. Other two alternate left/right with bento-style text blocks. No logo duplication in hero. Test Android Chrome, desktop Chrome, Safari if available, narrow viewport, low-bandwidth.

## 5. Full website information architecture
1. `/` Home: cinematic hero, fleet discovery, booking search bar, category chips, featured real/demonstration vehicles, video 02 and 03 service storytelling, transparent process, CTA, policies summary, contact.
2. `/fleet` Full Car Collection: searchable, filterable, sortable catalog, pagination/infinite-load, grid/list view; true availability by date/city.
3. `/fleet/[slug]` Car Detail: image gallery, brand/model/variant/year, seating, luggage, transmission, fuel, AC, drivetrain, mileage policy, driver option, location, verified rental rate, deposit, included/excluded fees, insurance coverage if confirmed, cancellation and rental terms, booking CTA.
4. `/book/[vehicleId]` Secure multistep booking with date/time/location, options, customer identity, price quote, terms and submission.
5. `/booking/[reference]` Booking status and timeline accessible only to authorized user or secure token holder.
6. `/my-bookings` Authenticated history, invoices/receipts, cancel/request change according to policy.
7. `/services` Daily/weekly/monthly rental, with-driver, self-drive (only if actually offered), corporate, tours, airport transfer (only if offered).
8. `/how-it-works` Search → Select → Availability → Details → Confirm → Handover → Return.
9. `/about` Real company overview, fleet standards, service areas; do not invent years of experience, awards or team counts.
10. `/contact` Validated enquiry form, verified phone/email only, demo address disclaimer, WhatsApp once confirmed.
11. `/faq` Rental terms, eligibility, license, deposit, fuel, mileage, late returns, damage, cancellation (all editable and subject to real policy).
12. `/terms`, `/privacy`, `/rental-policy`, `/cancellation-policy` reviewed placeholders requiring business/legal approval.
13. `/admin` Secure owner/manager dashboard; protected subroutes for vehicles, bookings, customers, drivers, pricing, maintenance, messages, reports, settings and audit logs.
14. `/auth/login`, `/auth/register`, `/auth/forgot-password` with rate limits, verified email/phone as supported.
15. Polished 404, error and offline states.

## 6. Vehicle catalog — Pakistani market, no fake fleet
- Seed a **clearly labelled sample catalog** featuring locally familiar examples such as Suzuki Alto, Suzuki Cultus, Suzuki Swift, Toyota Yaris, Toyota Corolla, Honda City, Honda Civic, Hyundai Elantra, Kia Stonic, Kia Sportage, Hyundai Tucson, Toyota Fortuner, Toyota Hilux Revo and Toyota Land Cruiser where appropriate. Model/trim/year must be verified before public listing; do not imply all are owned/available.
- Categories: Economy, Hatchback, Sedan, Premium Sedan, SUV/4×4, 7-Seater/Family, Luxury, With Driver, Self-Drive. Categories can overlap; driver choice should primarily be a **filter**, not an inconsistent car body class.
- Filters: location, pickup/return date and time, daily/weekly/monthly, price range, make, model, body type, seats, transmission, fuel, AC, luggage, driver/self-drive, availability, year, mileage allowance.
- Vehicle record fields: id, tenant_id, brand, model, variant, model_year, registration (private admin), public photos, seating, bags, transmission, fuel, color, location, rate plan, minimum rental, deposit, driver policy, daily mileage allowance, status, blackout/maintenance periods, insurance and documents where appropriate.
- Price and availability must originate from actual backend records. If unknown, display “Request quote,” not invented PKR amounts.

## 7. Vehicle selection popup and booking flow
- Each vehicle card: View Details and **Book This Car**. Do **not** use shopping cart for single-vehicle rentals. For corporate multi-car requests, provide a separate “Request Fleet Quote” flow.
- Desktop opens premium large accessible modal/drawer; mobile opens full-height bottom sheet/page. Show photos, exact variant, specs, live availability, editable pickup/return city/date/time, with-driver/self-drive eligibility, add-ons (if offered), mileage, deposit, clear breakdown, rental terms.
- Step 1 search availability → Step 2 car details → Step 3 select options → Step 4 customer details → Step 5 backend quote and verification → Step 6 secure booking request/confirmed reservation according to actual policy → Step 7 receipt/reference and tracking.
- Server-side availability: overlap exclusion across confirmed and held bookings, maintenance and blocked dates; atomic reservation/transaction to prevent double bookings; short-lived holds with expiry if payment workflow requires them. Return helpful alternatives when unavailable.
- Server-calculated price, rental days/hours and timezone; line items include base rental, driver, delivery, deposit, tax if applicable and any actual charges. Never claim payment success until provider webhook confirms. Support inquiry-only or pay-later mode until a real payment gateway is connected.
- Booking statuses: draft, requested, awaiting_review, awaiting_payment, confirmed, ready_for_pickup, active, returned, completed, cancelled, no_show. Maintain timestamps, staff actions and audit trail.
- Driver license, CNIC and sensitive identity documents: collect only when genuinely necessary, use private storage, access control, retention/deletion policies and explicit privacy disclosures. Do not expose IDs publicly.
- Notifications through genuinely connected channels; otherwise show clear pending/manual workflow.

## 8. Admin web dashboard and Flutter Android companion
**Both use the same secure backend and same real records.** Flutter app follows black/red/white brand but uses touch-friendly native mobile layouts; deliver signed/release APK instructions and an installable test APK when environment allows.

Modules:
- Overview: new bookings, upcoming pickups/returns, active rentals, available vehicles, revenue actually recorded, overdue tasks, alerts.
- Fleet CRUD: vehicles, photo uploads, locations, maintenance, documents, inspection checklists, block dates, status.
- Bookings: approve/reject, assignment, check-in/out, return inspection, damages, deposit tracking, change history.
- Customers: verified contact records, booking history, notes, consent-aware messaging.
- Drivers: roster, availability, assignment, trip details where with-driver service is offered.
- Pricing: daily/weekly/monthly plans, season/holiday rules, driver fees, mileage rules, discounts with permission checks.
- Messages: customer inquiries, internal notes, WhatsApp deep links or compliant official API if separately configured; no pretending two-way messaging exists without provider integration.
- Reports: daily, monthly, quarterly, annual, **custom arbitrary start/end dates** (including 3, 4 or 5 months), by car/category/location; booking volume, utilization, realized revenue, cancellation, outstanding balances, maintenance, exports to CSV/XLSX/PDF.
- Permissions: owner, manager, booking agent, driver, read-only accountant; audit logs, session management and secure password reset.
- App notifications via actual configured push provider; otherwise use in-app alerts without false push claims.
- Optional QR onboarding/pairing only after authenticated secure verification; QR is **not** a replacement for login.

## 9. Data model and security
Define migrations and relations for tenants, users, roles, branches, vehicle_models, fleet_vehicles, vehicle_images, rates, availability_blocks, bookings, booking_line_items, customers, drivers, payments, refunds, deposits, vehicle_inspections, maintenance, messages, notifications, audit_events and report_exports. Use stable IDs, foreign keys, indexed date queries, tenant isolation, unique booking reference, safe deletion strategy and transaction-level concurrency protection. Enforce row-level access controls server-side. Encrypt secrets, secure storage, input validation, CSRF protections where applicable, rate limiting, webhook signature verification, backups and privacy retention.

## 10. Content and credibility
- Display real cars commonly encountered in Pakistan, not impossible exotic fleets or generic stock car claims.
- Keep people and office visually consistent with the supplied reference; all depicted staff male as requested.
- No fabricated testimonials, certifications, branch addresses, Google Maps pins, prices, “available now” labels or completed bookings. Sample dataset must carry a visible DEMO label.
- No interest-bearing financing, gambling, alcohol, or prohibited service marketing.
- Vehicle photos: use owned/licensed media or placeholders with attribution as needed; do not scrape unlicensed assets.

## 11. Testing and acceptance criteria
1. Logo and site match approved black/red/white brand across desktop and mobile.
2. Three 10s videos are positioned correctly; scroll scrubbing covers every frame in both directions; no overlap, flicker or jank; reduced-motion fallback.
3. Fleet filters and vehicle details read from shared backend; no invented availability.
4. Two users cannot reserve the same car for overlapping confirmed periods.
5. Changing booking status in web admin updates Flutter app and customer status promptly (realtime or documented refresh).
6. All roles have enforced permissions; users cannot read another customer's private data.
7. Price is computed on server; deposit and payment states are truthful.
8. PDF/CSV/XLSX reports use actual filtered records; custom date ranges work.
9. WhatsApp opens correct verified recipient after configuration; until then safe demo disabled state.
10. Contact form sends to configured real destination or clearly indicates demo mode.
11. Build succeeds, TypeScript lint/tests pass, Android APK launches and can authenticate in configured test environment.
12. No fake backend, inert buttons, misleading sample stats, unverified phone/email or made-up addresses presented as real.

## 12. Build phases and deliverables
**Phase A:** read-only audit, asset inventory, requirements and UI sitemap. **Phase B:** theme tokens, logo integration, responsive pages and video frame extraction. **Phase C:** backend schema/auth/seed demo data and fleet API. **Phase D:** real booking calendar, pricing, checkout/request workflow, status history. **Phase E:** secure web admin. **Phase F:** Flutter app using same API/auth. **Phase G:** tests, accessibility, performance, Vercel deployment configuration and Android APK build. **Phase H:** evidence-based final audit and handover.

Deliver complete source tree, environment variable example (no secrets), migrations, demo seed script, API contract, three media asset slots, deployment README, Flutter project, APK if buildable, QA checklist, test credentials provided securely, and a clear list of remaining owner-verification items. If any integration is not actually configured, label it incomplete instead of asserting production readiness.

## 13. Instructions for Google Antigravity agent
Implement this specification incrementally and verify each phase. Inspect before modifying. Reuse verified components without altering unrelated source projects. Preserve logo, exact car identity and actors across media. Do not silently replace requirements with placeholders. Ask only for genuinely blocking information (verified WhatsApp number, actual domain/email, real fleet, rates, rental policies, backend keys and video assets); proceed with visibly labelled demo data otherwise. End with actual file paths, test results, deployed URLs only if deployed, and Android APK location only if it exists.
