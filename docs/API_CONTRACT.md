# Malik's Rent A Car — Shared REST API Contract (Web + Flutter Android)

Base URL: `/api` (e.g. `https://your-domain.vercel.app/api` or `http://10.0.2.2:3000/api` in Android emulator)
Timezone: `Asia/Karachi` (`+05:00`) | Currency: `PKR`

## Authentication
- Web uses `HttpOnly`, `SameSite=Lax` signed session cookie (`maliks_session`).
- Flutter / mobile clients pass `Authorization: Bearer <token>` returned from `POST /api/auth/login`.
- Roles: `owner`, `manager`, `booking_agent`, `driver`, `accountant`, `customer`.

### Endpoints
- `GET /api/health` — Backend & DB readiness + business verification status flags.
- `POST /api/auth/login` — Email + password login; returns user profile + bearer token + sets cookie.
- `POST /api/auth/register` — Customer registration (rate-limited).
- `POST /api/auth/logout` — Clears session cookie.
- `POST /api/auth/forgot-password` — Records reset request (demo/manual queue unless SMTP configured).
- `GET /api/auth/me` — Current authenticated user.

### Fleet & Availability
- `GET /api/fleet` — Searchable/filterable catalog (`q`, `category`, `city`, `transmission`, `fuel`, `driverMode`, `seats`, `minPrice`, `maxPrice`, `pickupAt`, `returnAt`, `sort`). Computes real date-range availability against `bookings` + `availability_blocks`.
- `GET /api/fleet/[slug]` — Vehicle detail, specs, rate plans, deposit, mileage policy, upcoming blocked windows.
- `POST /api/fleet` — Admin (`owner`/`manager`) create vehicle + rate.
- `PATCH /api/fleet/[id]` — Admin update vehicle status, rates, or specs.

### Quotes & Bookings
- `POST /api/bookings/quote` — Server-side calculation of rental days, base rate (daily/weekly/monthly), driver fee, deposit, and overlap availability check.
- `POST /api/bookings` — Atomic transactional booking creation (`BEGIN IMMEDIATE` / Postgres exclusion lock) preventing overlapping reservations on active states (`awaiting_payment`, `confirmed`, `ready_for_pickup`, `active`).
- `GET /api/bookings` — Customer sees only their own bookings; staff roles see tenant bookings with filters.
- `GET /api/bookings/[reference]?token=...` — Accessible to authorized user or matching `tracking_token`.
- `PATCH /api/bookings/[reference]` — Staff status transitions (`confirmed`, `ready_for_pickup`, `active`, `returned`, `completed`, `cancelled`, `no_show`), driver assignment, payment/deposit verification, or customer cancellation request.

### Contact & Fleet Quote
- `POST /api/contact` — Validated enquiry or multi-car corporate fleet quote submission.
- `GET /api/admin/messages` / `PATCH /api/admin/messages/[id]` — Staff inbox & notes.

### Admin Operations, Drivers, Maintenance, Reports & Audit
- `GET /api/admin/overview` — KPI metrics from actual DB rows (pending, active, available, recorded revenue, overdue, alerts).
- `GET /api/admin/drivers` / `POST /api/admin/drivers` / `PATCH /api/admin/drivers/[id]`
- `GET /api/admin/maintenance` / `POST /api/admin/maintenance` / `POST /api/admin/availability-blocks`
- `GET /api/admin/customers` — Staff-only customer directory.
- `GET /api/admin/audit` — Immutable audit log of staff/booking/rate/security actions.
- `GET /api/admin/reports?from=YYYY-MM-DD&to=YYYY-MM-DD&format=json|csv|xlsx|pdf` — Custom date-range reports (supports 3, 4, 5+ month arbitrary spans) with real CSV, XLSX, and PDF exports.
