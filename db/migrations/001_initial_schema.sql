-- Malik's Rent A Car — Production PostgreSQL Schema (001_initial_schema.sql)
-- Compatible with PostgreSQL 15+ / Supabase

CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "btree_gist";

-- 1. Tenants
CREATE TABLE IF NOT EXISTS tenants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  slogan TEXT NOT NULL DEFAULT 'Drive Your Way | Rent with Confidence',
  timezone TEXT NOT NULL DEFAULT 'Asia/Karachi',
  currency TEXT NOT NULL DEFAULT 'PKR',
  whatsapp_number_e164 TEXT,
  whatsapp_verified BOOLEAN NOT NULL DEFAULT FALSE,
  contact_email TEXT,
  contact_email_verified BOOLEAN NOT NULL DEFAULT FALSE,
  is_demo BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Roles
CREATE TABLE IF NOT EXISTS roles (
  id TEXT PRIMARY KEY, -- owner, manager, booking_agent, driver, accountant, customer
  label TEXT NOT NULL,
  permissions JSONB NOT NULL DEFAULT '[]'::jsonb
);

-- 3. Users
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  role_id TEXT NOT NULL REFERENCES roles(id),
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  password_hash TEXT NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  email_verified BOOLEAN NOT NULL DEFAULT FALSE,
  phone_verified BOOLEAN NOT NULL DEFAULT FALSE,
  last_login_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (tenant_id, email)
);

-- 4. Branches
CREATE TABLE IF NOT EXISTS branches (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  city TEXT NOT NULL,
  address_line TEXT NOT NULL,
  is_demo_address BOOLEAN NOT NULL DEFAULT TRUE,
  hours_text TEXT NOT NULL DEFAULT '09:00 – 22:00 PKT',
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. Vehicle Models
CREATE TABLE IF NOT EXISTS vehicle_models (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  slug TEXT NOT NULL,
  brand TEXT NOT NULL,
  model TEXT NOT NULL,
  variant TEXT NOT NULL,
  body_type TEXT NOT NULL, -- Economy, Hatchback, Sedan, Premium Sedan, SUV/4x4, 7-Seater/Family, Luxury
  seats INTEGER NOT NULL CHECK (seats > 0),
  bags INTEGER NOT NULL CHECK (bags >= 0),
  transmission TEXT NOT NULL, -- Automatic, Manual
  fuel TEXT NOT NULL, -- Petrol, Hybrid, Diesel
  ac BOOLEAN NOT NULL DEFAULT TRUE,
  drivetrain TEXT NOT NULL DEFAULT 'FWD',
  description TEXT NOT NULL,
  is_featured BOOLEAN NOT NULL DEFAULT FALSE,
  is_demo BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (tenant_id, slug)
);

-- 6. Fleet Vehicles
CREATE TABLE IF NOT EXISTS fleet_vehicles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  model_id UUID NOT NULL REFERENCES vehicle_models(id) ON DELETE CASCADE,
  branch_id UUID NOT NULL REFERENCES branches(id) ON DELETE RESTRICT,
  model_year INTEGER NOT NULL,
  color TEXT NOT NULL,
  registration_number TEXT NOT NULL, -- Private admin only
  driver_policy TEXT NOT NULL CHECK (driver_policy IN ('with_driver', 'self_drive', 'both')),
  daily_mileage_km INTEGER NOT NULL DEFAULT 200,
  minimum_rental_days INTEGER NOT NULL DEFAULT 1,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'maintenance', 'inactive')),
  insurance_verified BOOLEAN NOT NULL DEFAULT FALSE,
  is_demo BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. Vehicle Images
CREATE TABLE IF NOT EXISTS vehicle_images (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  model_id UUID NOT NULL REFERENCES vehicle_models(id) ON DELETE CASCADE,
  url TEXT NOT NULL,
  alt_text TEXT NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_primary BOOLEAN NOT NULL DEFAULT FALSE
);

-- 8. Rates
CREATE TABLE IF NOT EXISTS rates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  vehicle_id UUID NOT NULL REFERENCES fleet_vehicles(id) ON DELETE CASCADE,
  daily_pkr INTEGER, -- NULL means Request Quote
  weekly_pkr INTEGER,
  monthly_pkr INTEGER,
  driver_daily_pkr INTEGER DEFAULT 2500,
  security_deposit_pkr INTEGER DEFAULT 0,
  extra_km_pkr INTEGER DEFAULT 45,
  is_verified_rate BOOLEAN NOT NULL DEFAULT FALSE,
  effective_from DATE NOT NULL DEFAULT CURRENT_DATE,
  effective_to DATE
);

-- 9. Availability Blocks (blackouts, holds, maintenance)
CREATE TABLE IF NOT EXISTS availability_blocks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  vehicle_id UUID NOT NULL REFERENCES fleet_vehicles(id) ON DELETE CASCADE,
  start_at TIMESTAMPTZ NOT NULL,
  end_at TIMESTAMPTZ NOT NULL,
  block_type TEXT NOT NULL CHECK (block_type IN ('maintenance', 'manual_block', 'booking_hold')),
  reason TEXT,
  created_by UUID REFERENCES users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CHECK (end_at > start_at)
);

-- 10. Customers
CREATE TABLE IF NOT EXISTS customers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  full_name TEXT NOT NULL,
  email TEXT,
  phone TEXT NOT NULL,
  city TEXT NOT NULL DEFAULT 'Lahore',
  cnic_last4 TEXT, -- Encrypted/private docs stored separately; only masked/non-public metadata here
  license_verified BOOLEAN NOT NULL DEFAULT FALSE,
  notes TEXT,
  marketing_consent BOOLEAN NOT NULL DEFAULT FALSE,
  is_demo BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 11. Drivers
CREATE TABLE IF NOT EXISTS drivers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  full_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  city TEXT NOT NULL DEFAULT 'Lahore',
  license_category TEXT NOT NULL DEFAULT 'LTV',
  status TEXT NOT NULL DEFAULT 'available' CHECK (status IN ('available', 'assigned', 'off_duty')),
  is_demo BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 12. Bookings
CREATE TABLE IF NOT EXISTS bookings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  reference TEXT NOT NULL UNIQUE,
  tracking_token TEXT NOT NULL UNIQUE,
  vehicle_id UUID NOT NULL REFERENCES fleet_vehicles(id) ON DELETE RESTRICT,
  customer_id UUID NOT NULL REFERENCES customers(id) ON DELETE RESTRICT,
  driver_id UUID REFERENCES drivers(id) ON DELETE SET NULL,
  pickup_branch_id UUID NOT NULL REFERENCES branches(id),
  return_branch_id UUID NOT NULL REFERENCES branches(id),
  pickup_at TIMESTAMPTZ NOT NULL,
  return_at TIMESTAMPTZ NOT NULL,
  driver_mode TEXT NOT NULL CHECK (driver_mode IN ('with_driver', 'self_drive')),
  rental_plan TEXT NOT NULL DEFAULT 'daily' CHECK (rental_plan IN ('daily', 'weekly', 'monthly')),
  status TEXT NOT NULL DEFAULT 'requested' CHECK (
    status IN (
      'draft', 'requested', 'awaiting_review', 'awaiting_payment',
      'confirmed', 'ready_for_pickup', 'active', 'returned',
      'completed', 'cancelled', 'no_show'
    )
  ),
  subtotal_pkr INTEGER NOT NULL DEFAULT 0,
  driver_fee_pkr INTEGER NOT NULL DEFAULT 0,
  delivery_fee_pkr INTEGER NOT NULL DEFAULT 0,
  tax_pkr INTEGER NOT NULL DEFAULT 0,
  total_pkr INTEGER NOT NULL DEFAULT 0,
  deposit_pkr INTEGER NOT NULL DEFAULT 0,
  is_quote_only BOOLEAN NOT NULL DEFAULT FALSE,
  notes TEXT,
  is_demo BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CHECK (return_at > pickup_at)
);

-- Prevent double-booking on active reservation states via PostgreSQL GiST exclusion constraint
ALTER TABLE bookings
  DROP CONSTRAINT IF EXISTS bookings_no_overlap_excl;
ALTER TABLE bookings
  ADD CONSTRAINT bookings_no_overlap_excl
  EXCLUDE USING gist (
    vehicle_id WITH =,
    tstzrange(pickup_at, return_at, '[)') WITH &&
  )
  WHERE (status IN ('awaiting_payment', 'confirmed', 'ready_for_pickup', 'active'));

-- 13. Booking Line Items
CREATE TABLE IF NOT EXISTS booking_line_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  booking_id UUID NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
  item_type TEXT NOT NULL, -- base_rental, driver_fee, delivery, addon, tax, discount
  label TEXT NOT NULL,
  quantity INTEGER NOT NULL DEFAULT 1,
  unit_pkr INTEGER NOT NULL DEFAULT 0,
  total_pkr INTEGER NOT NULL DEFAULT 0
);

-- 14. Payments
CREATE TABLE IF NOT EXISTS payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  booking_id UUID NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
  amount_pkr INTEGER NOT NULL,
  method TEXT NOT NULL, -- pay_on_pickup, bank_transfer, card_gateway
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'failed')),
  provider_ref TEXT,
  verified_by UUID REFERENCES users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 15. Refunds
CREATE TABLE IF NOT EXISTS refunds (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  payment_id UUID NOT NULL REFERENCES payments(id) ON DELETE CASCADE,
  amount_pkr INTEGER NOT NULL,
  reason TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'processed', 'rejected')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 16. Deposits
CREATE TABLE IF NOT EXISTS deposits (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  booking_id UUID NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
  amount_pkr INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'held' CHECK (status IN ('pending', 'held', 'released', 'deducted')),
  deduction_pkr INTEGER NOT NULL DEFAULT 0,
  notes TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 17. Vehicle Inspections
CREATE TABLE IF NOT EXISTS vehicle_inspections (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  vehicle_id UUID NOT NULL REFERENCES fleet_vehicles(id) ON DELETE CASCADE,
  booking_id UUID REFERENCES bookings(id) ON DELETE SET NULL,
  inspector_id UUID REFERENCES users(id),
  inspection_type TEXT NOT NULL CHECK (inspection_type IN ('pre_rental', 'return', 'routine')),
  odometer_km INTEGER NOT NULL,
  fuel_level_pct INTEGER NOT NULL CHECK (fuel_level_pct BETWEEN 0 AND 100),
  exterior_ok BOOLEAN NOT NULL DEFAULT TRUE,
  interior_ok BOOLEAN NOT NULL DEFAULT TRUE,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 18. Maintenance
CREATE TABLE IF NOT EXISTS maintenance (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  vehicle_id UUID NOT NULL REFERENCES fleet_vehicles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  cost_pkr INTEGER NOT NULL DEFAULT 0,
  scheduled_start TIMESTAMPTZ NOT NULL,
  scheduled_end TIMESTAMPTZ NOT NULL,
  status TEXT NOT NULL DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'in_progress', 'completed')),
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 19. Messages (Contact & Fleet Quote inquiries)
CREATE TABLE IF NOT EXISTS messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  customer_id UUID REFERENCES customers(id) ON DELETE SET NULL,
  sender_name TEXT NOT NULL,
  sender_phone TEXT NOT NULL,
  sender_email TEXT,
  subject TEXT NOT NULL,
  body TEXT NOT NULL,
  channel TEXT NOT NULL DEFAULT 'web_form',
  status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'in_review', 'replied', 'archived')),
  staff_note TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 20. Notifications
CREATE TABLE IF NOT EXISTS notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'booking',
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 21. Audit Events
CREATE TABLE IF NOT EXISTS audit_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  actor_user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id TEXT NOT NULL,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 22. Report Exports
CREATE TABLE IF NOT EXISTS report_exports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  requested_by UUID REFERENCES users(id),
  format TEXT NOT NULL CHECK (format IN ('csv', 'xlsx', 'pdf')),
  date_from DATE NOT NULL,
  date_to DATE NOT NULL,
  filters JSONB NOT NULL DEFAULT '{}'::jsonb,
  row_count INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes for fast date-range availability & reporting
CREATE INDEX IF NOT EXISTS idx_bookings_vehicle_dates ON bookings (tenant_id, vehicle_id, pickup_at, return_at);
CREATE INDEX IF NOT EXISTS idx_bookings_status_dates ON bookings (tenant_id, status, pickup_at, return_at);
CREATE INDEX IF NOT EXISTS idx_availability_blocks_dates ON availability_blocks (tenant_id, vehicle_id, start_at, end_at);
CREATE INDEX IF NOT EXISTS idx_audit_events_created ON audit_events (tenant_id, created_at DESC);
