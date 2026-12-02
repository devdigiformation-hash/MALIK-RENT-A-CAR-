# QA & Acceptance Checklist (Master Spec Section 11)

| # | Acceptance Criterion | Verification Method |
|---|---------------------|---------------------|
| 1 | Logo and black/red/white brand across desktop & mobile | Visual check; logo top-left only, not duplicated on hero |
| 2 | Three 10s scroll-scrubbed videos forward & reverse, no overlap/flicker, reduced-motion fallback | `ScrollSequenceScene` & `PinnedStorySection` with GSAP ScrollTrigger + `prefers-reduced-motion` |
| 3 | Fleet filters and details read from shared backend | `/api/fleet` & `/api/fleet/[slug]` backed by SQLite/PostgreSQL |
| 4 | Two users cannot reserve same car for overlapping confirmed periods | `withImmediateTransaction` + `checkVehicleAvailability` tested in `web/tests/core.test.ts` |
| 5 | Booking updates in admin reflect in customer status & Flutter API | Shared `/api/bookings/[reference]` endpoint |
| 6 | Role-based permissions & private customer isolation | Tested across `owner`, `manager`, `booking_agent`, `accountant`, `customer` |
| 7 | Server-side PKR pricing & truthful deposit/payment states | `computeServerPriceQuote` tested in `web/tests/core.test.ts` |
| 8 | Custom date-range CSV/XLSX/PDF reports (3/4/5+ months) | `/api/admin/reports` using `xlsx` & `jspdf` |
| 9 | WhatsApp disabled in demo mode until verified | `isValidWhatsAppE164` & `WhatsAppFloat` popover |
| 10 | Contact & corporate quote form persists to admin inbox | `/api/contact` -> `messages` table |
| 11 | TypeScript lint, tests, and Next.js production build | `npx vitest run` & `npm run build` |

## Demo Test Credentials (Portfolio Testing Only)
- **Owner:** `owner@maliksrentacar.example` / `MaliksOwner!2026`
- **Manager:** `manager@maliksrentacar.example` / `MaliksManager!2026`
- **Booking Agent:** `agent@maliksrentacar.example` / `MaliksAgent!2026`
- **Accountant (Read-Only):** `accounts@maliksrentacar.example` / `MaliksAccounts!2026`
- **Customer:** `customer@maliksrentacar.example` / `CustomerDemo!2026`
