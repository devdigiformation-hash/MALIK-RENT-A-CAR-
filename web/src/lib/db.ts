import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import type { DatabaseSync as NodeDatabaseSync } from "node:sqlite";

type SqliteModule = typeof import("node:sqlite");

function loadSqlite(): SqliteModule {
  const mod = process.getBuiltinModule("node:sqlite") as SqliteModule | undefined;
  if (!mod) {
    throw new Error("Node built-in node:sqlite module is unavailable in this runtime.");
  }
  return mod;
}

const globalForDb = globalThis as unknown as {
  __maliksDb?: NodeDatabaseSync;
  __maliksSeeded?: boolean;
};

export function getPersistenceMode(): "postgres_configured" | "vercel_tmp_demo_sqlite" | "local_sqlite" {
  if (process.env.DATABASE_URL) return "postgres_configured";
  if (process.env.VERCEL === "1" || Boolean(process.env.VERCEL_ENV)) {
    return "vercel_tmp_demo_sqlite";
  }
  return "local_sqlite";
}

export function getDbPath(): string {
  if (process.env.MALIKS_SQLITE_PATH) {
    return process.env.MALIKS_SQLITE_PATH;
  }
  if (process.env.VERCEL === "1" || Boolean(process.env.VERCEL_ENV)) {
    return path.join(os.tmpdir(), "maliks.sqlite");
  }
  return path.join(process.cwd(), "data", "maliks.sqlite");
}

function initSchema(db: NodeDatabaseSync) {
  db.exec(`
    PRAGMA foreign_keys = ON;
    PRAGMA journal_mode = WAL;

    CREATE TABLE IF NOT EXISTS tenants (
      id TEXT PRIMARY KEY,
      slug TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      slogan TEXT NOT NULL,
      timezone TEXT NOT NULL DEFAULT 'Asia/Karachi',
      currency TEXT NOT NULL DEFAULT 'PKR',
      whatsapp_number_e164 TEXT,
      whatsapp_verified INTEGER NOT NULL DEFAULT 0,
      contact_email TEXT,
      contact_email_verified INTEGER NOT NULL DEFAULT 0,
      is_demo INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS roles (
      id TEXT PRIMARY KEY,
      label TEXT NOT NULL,
      permissions TEXT NOT NULL DEFAULT '[]'
    );

    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      tenant_id TEXT NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
      role_id TEXT NOT NULL REFERENCES roles(id),
      full_name TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT,
      password_hash TEXT NOT NULL,
      is_active INTEGER NOT NULL DEFAULT 1,
      email_verified INTEGER NOT NULL DEFAULT 0,
      phone_verified INTEGER NOT NULL DEFAULT 0,
      last_login_at TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE (tenant_id, email)
    );

    CREATE TABLE IF NOT EXISTS branches (
      id TEXT PRIMARY KEY,
      tenant_id TEXT NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
      name TEXT NOT NULL,
      city TEXT NOT NULL,
      address_line TEXT NOT NULL,
      is_demo_address INTEGER NOT NULL DEFAULT 1,
      hours_text TEXT NOT NULL DEFAULT '09:00 – 22:00 PKT',
      is_active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS vehicle_models (
      id TEXT PRIMARY KEY,
      tenant_id TEXT NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
      slug TEXT NOT NULL,
      brand TEXT NOT NULL,
      model TEXT NOT NULL,
      variant TEXT NOT NULL,
      body_type TEXT NOT NULL,
      seats INTEGER NOT NULL,
      bags INTEGER NOT NULL,
      transmission TEXT NOT NULL,
      fuel TEXT NOT NULL,
      ac INTEGER NOT NULL DEFAULT 1,
      drivetrain TEXT NOT NULL DEFAULT 'FWD',
      description TEXT NOT NULL,
      is_featured INTEGER NOT NULL DEFAULT 0,
      is_demo INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE (tenant_id, slug)
    );

    CREATE TABLE IF NOT EXISTS fleet_vehicles (
      id TEXT PRIMARY KEY,
      tenant_id TEXT NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
      model_id TEXT NOT NULL REFERENCES vehicle_models(id) ON DELETE CASCADE,
      branch_id TEXT NOT NULL REFERENCES branches(id) ON DELETE RESTRICT,
      model_year INTEGER NOT NULL,
      color TEXT NOT NULL,
      registration_number TEXT NOT NULL,
      driver_policy TEXT NOT NULL CHECK (driver_policy IN ('with_driver', 'self_drive', 'both')),
      daily_mileage_km INTEGER NOT NULL DEFAULT 200,
      minimum_rental_days INTEGER NOT NULL DEFAULT 1,
      status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'maintenance', 'inactive')),
      insurance_verified INTEGER NOT NULL DEFAULT 0,
      is_demo INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS vehicle_images (
      id TEXT PRIMARY KEY,
      tenant_id TEXT NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
      model_id TEXT NOT NULL REFERENCES vehicle_models(id) ON DELETE CASCADE,
      url TEXT NOT NULL,
      alt_text TEXT NOT NULL,
      sort_order INTEGER NOT NULL DEFAULT 0,
      is_primary INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS rates (
      id TEXT PRIMARY KEY,
      tenant_id TEXT NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
      vehicle_id TEXT NOT NULL REFERENCES fleet_vehicles(id) ON DELETE CASCADE,
      daily_pkr INTEGER,
      weekly_pkr INTEGER,
      monthly_pkr INTEGER,
      driver_daily_pkr INTEGER NOT NULL DEFAULT 2500,
      security_deposit_pkr INTEGER NOT NULL DEFAULT 0,
      extra_km_pkr INTEGER NOT NULL DEFAULT 45,
      is_verified_rate INTEGER NOT NULL DEFAULT 0,
      effective_from TEXT NOT NULL DEFAULT (date('now')),
      effective_to TEXT
    );

    CREATE TABLE IF NOT EXISTS availability_blocks (
      id TEXT PRIMARY KEY,
      tenant_id TEXT NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
      vehicle_id TEXT NOT NULL REFERENCES fleet_vehicles(id) ON DELETE CASCADE,
      start_at TEXT NOT NULL,
      end_at TEXT NOT NULL,
      block_type TEXT NOT NULL CHECK (block_type IN ('maintenance', 'manual_block', 'booking_hold')),
      reason TEXT,
      created_by TEXT REFERENCES users(id),
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS customers (
      id TEXT PRIMARY KEY,
      tenant_id TEXT NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
      user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
      full_name TEXT NOT NULL,
      email TEXT,
      phone TEXT NOT NULL,
      city TEXT NOT NULL DEFAULT 'Lahore',
      cnic_last4 TEXT,
      license_verified INTEGER NOT NULL DEFAULT 0,
      notes TEXT,
      marketing_consent INTEGER NOT NULL DEFAULT 0,
      is_demo INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS drivers (
      id TEXT PRIMARY KEY,
      tenant_id TEXT NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
      user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
      full_name TEXT NOT NULL,
      phone TEXT NOT NULL,
      city TEXT NOT NULL DEFAULT 'Lahore',
      license_category TEXT NOT NULL DEFAULT 'LTV',
      status TEXT NOT NULL DEFAULT 'available' CHECK (status IN ('available', 'assigned', 'off_duty')),
      is_demo INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS bookings (
      id TEXT PRIMARY KEY,
      tenant_id TEXT NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
      reference TEXT NOT NULL UNIQUE,
      tracking_token TEXT NOT NULL UNIQUE,
      vehicle_id TEXT NOT NULL REFERENCES fleet_vehicles(id) ON DELETE RESTRICT,
      customer_id TEXT NOT NULL REFERENCES customers(id) ON DELETE RESTRICT,
      driver_id TEXT REFERENCES drivers(id) ON DELETE SET NULL,
      pickup_branch_id TEXT NOT NULL REFERENCES branches(id),
      return_branch_id TEXT NOT NULL REFERENCES branches(id),
      pickup_at TEXT NOT NULL,
      return_at TEXT NOT NULL,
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
      is_quote_only INTEGER NOT NULL DEFAULT 0,
      notes TEXT,
      is_demo INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS booking_line_items (
      id TEXT PRIMARY KEY,
      tenant_id TEXT NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
      booking_id TEXT NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
      item_type TEXT NOT NULL,
      label TEXT NOT NULL,
      quantity INTEGER NOT NULL DEFAULT 1,
      unit_pkr INTEGER NOT NULL DEFAULT 0,
      total_pkr INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS payments (
      id TEXT PRIMARY KEY,
      tenant_id TEXT NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
      booking_id TEXT NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
      amount_pkr INTEGER NOT NULL,
      method TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'failed')),
      provider_ref TEXT,
      verified_by TEXT REFERENCES users(id),
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS refunds (
      id TEXT PRIMARY KEY,
      tenant_id TEXT NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
      payment_id TEXT NOT NULL REFERENCES payments(id) ON DELETE CASCADE,
      amount_pkr INTEGER NOT NULL,
      reason TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'processed', 'rejected')),
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS deposits (
      id TEXT PRIMARY KEY,
      tenant_id TEXT NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
      booking_id TEXT NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
      amount_pkr INTEGER NOT NULL,
      status TEXT NOT NULL DEFAULT 'held' CHECK (status IN ('pending', 'held', 'released', 'deducted')),
      deduction_pkr INTEGER NOT NULL DEFAULT 0,
      notes TEXT,
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS vehicle_inspections (
      id TEXT PRIMARY KEY,
      tenant_id TEXT NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
      vehicle_id TEXT NOT NULL REFERENCES fleet_vehicles(id) ON DELETE CASCADE,
      booking_id TEXT REFERENCES bookings(id) ON DELETE SET NULL,
      inspector_id TEXT REFERENCES users(id),
      inspection_type TEXT NOT NULL CHECK (inspection_type IN ('pre_rental', 'return', 'routine')),
      odometer_km INTEGER NOT NULL,
      fuel_level_pct INTEGER NOT NULL,
      exterior_ok INTEGER NOT NULL DEFAULT 1,
      interior_ok INTEGER NOT NULL DEFAULT 1,
      notes TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS maintenance (
      id TEXT PRIMARY KEY,
      tenant_id TEXT NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
      vehicle_id TEXT NOT NULL REFERENCES fleet_vehicles(id) ON DELETE CASCADE,
      title TEXT NOT NULL,
      cost_pkr INTEGER NOT NULL DEFAULT 0,
      scheduled_start TEXT NOT NULL,
      scheduled_end TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'in_progress', 'completed')),
      notes TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS messages (
      id TEXT PRIMARY KEY,
      tenant_id TEXT NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
      customer_id TEXT REFERENCES customers(id) ON DELETE SET NULL,
      sender_name TEXT NOT NULL,
      sender_phone TEXT NOT NULL,
      sender_email TEXT,
      subject TEXT NOT NULL,
      body TEXT NOT NULL,
      channel TEXT NOT NULL DEFAULT 'web_form',
      status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'in_review', 'replied', 'archived')),
      staff_note TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS notifications (
      id TEXT PRIMARY KEY,
      tenant_id TEXT NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
      user_id TEXT REFERENCES users(id) ON DELETE CASCADE,
      title TEXT NOT NULL,
      body TEXT NOT NULL,
      category TEXT NOT NULL DEFAULT 'booking',
      is_read INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS audit_events (
      id TEXT PRIMARY KEY,
      tenant_id TEXT NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
      actor_user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
      action TEXT NOT NULL,
      entity_type TEXT NOT NULL,
      entity_id TEXT NOT NULL,
      metadata TEXT NOT NULL DEFAULT '{}',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS report_exports (
      id TEXT PRIMARY KEY,
      tenant_id TEXT NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
      requested_by TEXT REFERENCES users(id),
      format TEXT NOT NULL CHECK (format IN ('csv', 'xlsx', 'pdf')),
      date_from TEXT NOT NULL,
      date_to TEXT NOT NULL,
      filters TEXT NOT NULL DEFAULT '{}',
      row_count INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE INDEX IF NOT EXISTS idx_bookings_vehicle_dates ON bookings (tenant_id, vehicle_id, pickup_at, return_at);
    CREATE INDEX IF NOT EXISTS idx_bookings_status_dates ON bookings (tenant_id, status, pickup_at, return_at);
    CREATE INDEX IF NOT EXISTS idx_blocks_vehicle_dates ON availability_blocks (tenant_id, vehicle_id, start_at, end_at);
    CREATE INDEX IF NOT EXISTS idx_audit_created ON audit_events (tenant_id, created_at);
  `);
}

export function getDb(): NodeDatabaseSync {
  if (!globalForDb.__maliksDb) {
    const dbPath = getDbPath();
    fs.mkdirSync(path.dirname(dbPath), { recursive: true });
    const { DatabaseSync } = loadSqlite();
    const db = new DatabaseSync(dbPath);
    initSchema(db);
    globalForDb.__maliksDb = db;
  }
  return globalForDb.__maliksDb;
}

export function withImmediateTransaction<T>(fn: (db: NodeDatabaseSync) => T): T {
  const db = getDb();
  db.exec("BEGIN IMMEDIATE");
  try {
    const result = fn(db);
    db.exec("COMMIT");
    return result;
  } catch (err) {
    try {
      db.exec("ROLLBACK");
    } catch {
      // ignore rollback errors
    }
    throw err;
  }
}
