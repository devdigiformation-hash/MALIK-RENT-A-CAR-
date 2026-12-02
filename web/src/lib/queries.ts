import crypto from "node:crypto";
import type { DatabaseSync } from "node:sqlite";
import { getDb, withImmediateTransaction } from "./db";
import { computeServerPriceQuote } from "./pricing";
import { ensureSeeded, TENANT_ID } from "./seed";
import {
  ACTIVE_LOCKING_STATUSES,
  STAFF_ROLES,
  type AuthUser,
  type BookingStatus,
  type DriverMode,
  type FleetVehicleItem,
  type RentalPlan,
} from "./types";

export interface FleetFilters {
  q?: string;
  category?: string;
  city?: string;
  transmission?: string;
  fuel?: string;
  driverMode?: string;
  seats?: number;
  minPrice?: number;
  maxPrice?: number;
  pickupAt?: string;
  returnAt?: string;
  featuredOnly?: boolean;
  sort?: "featured" | "price_asc" | "price_desc" | "year_desc";
  includePrivateReg?: boolean;
}

export function checkVehicleAvailability(
  db: DatabaseSync,
  vehicleId: string,
  pickupAt: string,
  returnAt: string,
  excludeBookingId?: string
): { available: boolean; reason: string | null } {
  const veh = db
    .prepare("SELECT status FROM fleet_vehicles WHERE id = ? AND tenant_id = ?")
    .get(vehicleId, TENANT_ID) as { status: string } | undefined;

  if (!veh) {
    return { available: false, reason: "Vehicle not found." };
  }
  if (veh.status !== "active") {
    return { available: false, reason: `Vehicle is currently ${veh.status}.` };
  }

  const placeholders = ACTIVE_LOCKING_STATUSES.map(() => "?").join(",");
  const bookingConflict = db
    .prepare(
      `SELECT reference, pickup_at, return_at FROM bookings
       WHERE tenant_id = ?
         AND vehicle_id = ?
         AND status IN (${placeholders})
         AND (? IS NULL OR id != ?)
         AND datetime(pickup_at) < datetime(?)
         AND datetime(return_at) > datetime(?)
       LIMIT 1`
    )
    .get(
      TENANT_ID,
      vehicleId,
      ...ACTIVE_LOCKING_STATUSES,
      excludeBookingId ?? null,
      excludeBookingId ?? null,
      returnAt,
      pickupAt
    ) as { reference: string; pickup_at: string; return_at: string } | undefined;

  if (bookingConflict) {
    return {
      available: false,
      reason: "Already reserved during the selected dates.",
    };
  }

  const blockConflict = db
    .prepare(
      `SELECT block_type, reason FROM availability_blocks
       WHERE tenant_id = ?
         AND vehicle_id = ?
         AND datetime(start_at) < datetime(?)
         AND datetime(end_at) > datetime(?)
       LIMIT 1`
    )
    .get(TENANT_ID, vehicleId, returnAt, pickupAt) as
    | { block_type: string; reason: string | null }
    | undefined;

  if (blockConflict) {
    return {
      available: false,
      reason: blockConflict.reason || "Blocked for scheduled maintenance.",
    };
  }

  return { available: true, reason: null };
}

export function listFleet(filters: FleetFilters = {}): FleetVehicleItem[] {
  ensureSeeded();
  const db = getDb();

  const rows = db
    .prepare(
      `SELECT
        fv.id, fv.model_id, fv.branch_id, fv.model_year, fv.color,
        fv.registration_number, fv.driver_policy, fv.daily_mileage_km,
        fv.minimum_rental_days, fv.status, fv.insurance_verified, fv.is_demo,
        vm.slug, vm.brand, vm.model, vm.variant, vm.body_type, vm.seats,
        vm.bags, vm.transmission, vm.fuel, vm.ac, vm.drivetrain,
        vm.description, vm.is_featured,
        b.name AS branch_name, b.city,
        r.daily_pkr, r.weekly_pkr, r.monthly_pkr, r.driver_daily_pkr,
        r.security_deposit_pkr, r.extra_km_pkr, r.is_verified_rate
      FROM fleet_vehicles fv
      JOIN vehicle_models vm ON vm.id = fv.model_id
      JOIN branches b ON b.id = fv.branch_id
      LEFT JOIN rates r ON r.vehicle_id = fv.id
      WHERE fv.tenant_id = ? AND fv.status != 'inactive'`
    )
    .all(TENANT_ID) as Record<string, unknown>[];

  const images = db
    .prepare(
      `SELECT model_id, url, alt_text, is_primary, sort_order
       FROM vehicle_images WHERE tenant_id = ?
       ORDER BY sort_order ASC`
    )
    .all(TENANT_ID) as {
    model_id: string;
    url: string;
    alt_text: string;
    is_primary: number;
  }[];

  const imgMap = new Map<string, { url: string; altText: string; isPrimary: boolean }[]>();
  for (const im of images) {
    const arr = imgMap.get(im.model_id) || [];
    arr.push({ url: im.url, altText: im.alt_text, isPrimary: im.is_primary === 1 });
    imgMap.set(im.model_id, arr);
  }

  let items: FleetVehicleItem[] = rows.map((row) => {
    const modelId = String(row.model_id);
    const gallery = imgMap.get(modelId) || [];
    const primary = gallery.find((g) => g.isPrimary)?.url || gallery[0]?.url || "/fleet/toyota-corolla-altis.svg";

    let availableForDates = row.status === "active";
    let unavailableReason: string | null = row.status !== "active" ? `Status: ${row.status}` : null;

    if (filters.pickupAt && filters.returnAt) {
      const check = checkVehicleAvailability(
        db,
        String(row.id),
        filters.pickupAt,
        filters.returnAt
      );
      availableForDates = check.available;
      unavailableReason = check.reason;
    }

    const item: FleetVehicleItem = {
      id: String(row.id),
      modelId,
      slug: String(row.slug),
      brand: String(row.brand),
      model: String(row.model),
      variant: String(row.variant),
      modelYear: Number(row.model_year),
      bodyType: String(row.body_type),
      seats: Number(row.seats),
      bags: Number(row.bags),
      transmission: String(row.transmission),
      fuel: String(row.fuel),
      ac: Number(row.ac) === 1,
      drivetrain: String(row.drivetrain),
      color: String(row.color),
      description: String(row.description),
      branchId: String(row.branch_id),
      branchName: String(row.branch_name),
      city: String(row.city),
      driverPolicy: row.driver_policy as FleetVehicleItem["driverPolicy"],
      dailyMileageKm: Number(row.daily_mileage_km),
      minimumRentalDays: Number(row.minimum_rental_days),
      status: row.status as FleetVehicleItem["status"],
      insuranceVerified: Number(row.insurance_verified) === 1,
      isFeatured: Number(row.is_featured) === 1,
      isDemo: Number(row.is_demo) === 1,
      primaryImage: primary,
      gallery: gallery.map(({ url, altText }) => ({ url, altText })),
      dailyPkr: row.daily_pkr !== null && row.daily_pkr !== undefined ? Number(row.daily_pkr) : null,
      weeklyPkr: row.weekly_pkr !== null && row.weekly_pkr !== undefined ? Number(row.weekly_pkr) : null,
      monthlyPkr: row.monthly_pkr !== null && row.monthly_pkr !== undefined ? Number(row.monthly_pkr) : null,
      driverDailyPkr: Number(row.driver_daily_pkr ?? 2500),
      securityDepositPkr: Number(row.security_deposit_pkr ?? 0),
      extraKmPkr: Number(row.extra_km_pkr ?? 45),
      isVerifiedRate: Number(row.is_verified_rate) === 1,
      availableForDates,
      unavailableReason,
    };
    if (filters.includePrivateReg) {
      item.registrationNumber = String(row.registration_number);
    }
    return item;
  });

  if (filters.q) {
    const needle = filters.q.trim().toLowerCase();
    items = items.filter((v) =>
      `${v.brand} ${v.model} ${v.variant} ${v.bodyType} ${v.city}`
        .toLowerCase()
        .includes(needle)
    );
  }
  if (filters.category && filters.category !== "All") {
    const cat = filters.category.toLowerCase();
    if (cat === "with driver") {
      items = items.filter((v) => v.driverPolicy === "with_driver" || v.driverPolicy === "both");
    } else if (cat === "self-drive") {
      items = items.filter((v) => v.driverPolicy === "self_drive" || v.driverPolicy === "both");
    } else {
      items = items.filter((v) => v.bodyType.toLowerCase() === cat);
    }
  }
  if (filters.city && filters.city !== "All") {
    items = items.filter((v) => v.city.toLowerCase() === filters.city!.toLowerCase());
  }
  if (filters.transmission && filters.transmission !== "All") {
    items = items.filter(
      (v) => v.transmission.toLowerCase() === filters.transmission!.toLowerCase()
    );
  }
  if (filters.fuel && filters.fuel !== "All") {
    items = items.filter((v) => v.fuel.toLowerCase() === filters.fuel!.toLowerCase());
  }
  if (filters.driverMode && filters.driverMode !== "All") {
    items = items.filter(
      (v) => v.driverPolicy === "both" || v.driverPolicy === filters.driverMode
    );
  }
  if (filters.seats) {
    items = items.filter((v) => v.seats >= filters.seats!);
  }
  if (filters.minPrice !== undefined) {
    items = items.filter((v) => v.dailyPkr !== null && v.dailyPkr >= filters.minPrice!);
  }
  if (filters.maxPrice !== undefined) {
    items = items.filter((v) => v.dailyPkr !== null && v.dailyPkr <= filters.maxPrice!);
  }
  if (filters.featuredOnly) {
    items = items.filter((v) => v.isFeatured);
  }

  switch (filters.sort) {
    case "price_asc":
      items.sort((a, b) => (a.dailyPkr ?? 999999) - (b.dailyPkr ?? 999999));
      break;
    case "price_desc":
      items.sort((a, b) => (b.dailyPkr ?? -1) - (a.dailyPkr ?? -1));
      break;
    case "year_desc":
      items.sort((a, b) => b.modelYear - a.modelYear);
      break;
    default:
      items.sort((a, b) => Number(b.isFeatured) - Number(a.isFeatured));
      break;
  }

  return items;
}

export function getVehicleBySlugOrId(slugOrId: string, includePrivateReg = false) {
  const all = listFleet({ includePrivateReg });
  const vehicle = all.find((v) => v.slug === slugOrId || v.id === slugOrId) || null;
  if (!vehicle) return null;

  const db = getDb();
  const placeholders = ACTIVE_LOCKING_STATUSES.map(() => "?").join(",");
  const bookedWindows = db
    .prepare(
      `SELECT pickup_at AS startAt, return_at AS endAt, 'reserved' AS kind
       FROM bookings
       WHERE tenant_id = ? AND vehicle_id = ? AND status IN (${placeholders})
         AND datetime(return_at) >= datetime('now')`
    )
    .all(TENANT_ID, vehicle.id, ...ACTIVE_LOCKING_STATUSES) as {
    startAt: string;
    endAt: string;
    kind: string;
  }[];

  const blocks = db
    .prepare(
      `SELECT start_at AS startAt, end_at AS endAt, block_type AS kind
       FROM availability_blocks
       WHERE tenant_id = ? AND vehicle_id = ? AND datetime(end_at) >= datetime('now')`
    )
    .all(TENANT_ID, vehicle.id) as { startAt: string; endAt: string; kind: string }[];

  return {
    vehicle,
    blockedWindows: [...bookedWindows, ...blocks].map((w) => ({
      startAt: String(w.startAt),
      endAt: String(w.endAt),
      kind: String(w.kind),
    })),
  };
}

export function listBranches() {
  ensureSeeded();
  const db = getDb();
  const rows = db
    .prepare(
      "SELECT id, name, city, address_line, is_demo_address, hours_text FROM branches WHERE tenant_id = ? AND is_active = 1"
    )
    .all(TENANT_ID) as Record<string, unknown>[];

  return rows.map((r) => ({
    id: String(r.id),
    name: String(r.name),
    city: String(r.city),
    address_line: String(r.address_line),
    is_demo_address: Number(r.is_demo_address),
    hours_text: String(r.hours_text),
  }));
}

export interface CreateBookingInput {
  vehicleId: string;
  pickupBranchId: string;
  returnBranchId: string;
  pickupAt: string;
  returnAt: string;
  driverMode: DriverMode;
  rentalPlan?: RentalPlan;
  deliveryRequired?: boolean;
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  customerCity?: string;
  cnicLast4?: string;
  notes?: string;
  actorUser?: AuthUser | null;
  confirmImmediately?: boolean; // Staff or instant-confirmed test mode
}

export function createBookingAtomic(input: CreateBookingInput) {
  ensureSeeded();

  return withImmediateTransaction((tx) => {
    const row = tx
      .prepare(
        `SELECT fv.id, fv.driver_policy, fv.status,
                vm.brand, vm.model, vm.variant,
                r.daily_pkr, r.weekly_pkr, r.monthly_pkr, r.driver_daily_pkr, r.security_deposit_pkr
         FROM fleet_vehicles fv
         JOIN vehicle_models vm ON vm.id = fv.model_id
         LEFT JOIN rates r ON r.vehicle_id = fv.id
         WHERE fv.id = ? AND fv.tenant_id = ?`
      )
      .get(input.vehicleId, TENANT_ID) as Record<string, unknown> | undefined;

    if (!row) {
      throw new Error("Selected vehicle does not exist.");
    }

    const driverPolicy = String(row.driver_policy);
    if (driverPolicy === "with_driver" && input.driverMode === "self_drive") {
      throw new Error("This vehicle is available with chauffeur only.");
    }
    if (driverPolicy === "self_drive" && input.driverMode === "with_driver") {
      throw new Error("This vehicle is configured for self-drive only.");
    }

    const avail = checkVehicleAvailability(
      tx,
      input.vehicleId,
      input.pickupAt,
      input.returnAt
    );
    if (!avail.available) {
      throw new Error(avail.reason || "Vehicle is unavailable for the selected dates.");
    }

    const quote = computeServerPriceQuote({
      vehicleId: input.vehicleId,
      pickupAt: input.pickupAt,
      returnAt: input.returnAt,
      rentalPlan: input.rentalPlan,
      driverMode: input.driverMode,
      deliveryRequired: input.deliveryRequired,
      dailyPkr: row.daily_pkr !== null ? Number(row.daily_pkr) : null,
      weeklyPkr: row.weekly_pkr !== null ? Number(row.weekly_pkr) : null,
      monthlyPkr: row.monthly_pkr !== null ? Number(row.monthly_pkr) : null,
      driverDailyPkr: Number(row.driver_daily_pkr ?? 2500),
      securityDepositPkr: Number(row.security_deposit_pkr ?? 0),
      available: true,
      conflictReason: null,
    });

    // Link or create customer
    let customerId: string | null = null;
    if (input.actorUser) {
      const existingCust = tx
        .prepare("SELECT id FROM customers WHERE tenant_id = ? AND user_id = ? LIMIT 1")
        .get(TENANT_ID, input.actorUser.id) as { id: string } | undefined;
      if (existingCust) customerId = existingCust.id;
    }

    if (!customerId) {
      customerId = `cust-${crypto.randomUUID().slice(0, 8)}`;
      tx.prepare(
        `INSERT INTO customers (id, tenant_id, user_id, full_name, email, phone, city, cnic_last4, license_verified, is_demo)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0, 1)`
      ).run(
        customerId,
        TENANT_ID,
        input.actorUser?.id ?? null,
        input.customerName,
        input.customerEmail || null,
        input.customerPhone,
        input.customerCity || "Lahore",
        input.cnicLast4 || null
      );
    }

    const bookingId = `bkg-${crypto.randomUUID().slice(0, 10)}`;
    const randomCode = crypto.randomBytes(3).toString("hex").toUpperCase();
    const reference = `MRK-${randomCode}`;
    const trackingToken = crypto.randomBytes(12).toString("hex");

    const status: BookingStatus = quote.isQuoteOnly
      ? "awaiting_review"
      : input.confirmImmediately
        ? "confirmed"
        : "requested";

    tx.prepare(
      `INSERT INTO bookings (
        id, tenant_id, reference, tracking_token, vehicle_id, customer_id,
        pickup_branch_id, return_branch_id, pickup_at, return_at,
        driver_mode, rental_plan, status,
        subtotal_pkr, driver_fee_pkr, delivery_fee_pkr, tax_pkr, total_pkr, deposit_pkr,
        is_quote_only, notes, is_demo
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)`
    ).run(
      bookingId,
      TENANT_ID,
      reference,
      trackingToken,
      input.vehicleId,
      customerId,
      input.pickupBranchId,
      input.returnBranchId,
      input.pickupAt,
      input.returnAt,
      input.driverMode,
      quote.rentalPlan,
      status,
      quote.baseRentalPkr,
      quote.driverFeePkr,
      quote.deliveryFeePkr,
      quote.taxPkr,
      quote.totalPkr,
      quote.depositPkr,
      quote.isQuoteOnly ? 1 : 0,
      input.notes || null
    );

    const insertItem = tx.prepare(
      `INSERT INTO booking_line_items (id, tenant_id, booking_id, item_type, label, quantity, unit_pkr, total_pkr)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    );
    for (const item of quote.lineItems) {
      insertItem.run(
        `bli-${crypto.randomUUID().slice(0, 8)}`,
        TENANT_ID,
        bookingId,
        item.itemType,
        item.label,
        item.quantity,
        item.unitPkr,
        item.totalPkr
      );
    }

    tx.prepare(
      `INSERT INTO payments (id, tenant_id, booking_id, amount_pkr, method, status)
       VALUES (?, ?, ?, ?, 'pay_on_pickup', 'pending')`
    ).run(`pay-${crypto.randomUUID().slice(0, 8)}`, TENANT_ID, bookingId, quote.totalPkr);

    tx.prepare(
      `INSERT INTO deposits (id, tenant_id, booking_id, amount_pkr, status)
       VALUES (?, ?, ?, ?, 'pending')`
    ).run(`dep-${crypto.randomUUID().slice(0, 8)}`, TENANT_ID, bookingId, quote.depositPkr);

    tx.prepare(
      `INSERT INTO notifications (id, tenant_id, user_id, title, body, category)
       VALUES (?, ?, 'usr-owner-1', ?, ?, 'booking')`
    ).run(
      `ntf-${crypto.randomUUID().slice(0, 8)}`,
      TENANT_ID,
      `New ${quote.isQuoteOnly ? "quote request" : "booking"} ${reference}`,
      `${row.brand} ${row.model} for ${input.customerName}`,
    );

    tx.prepare(
      `INSERT INTO audit_events (id, tenant_id, actor_user_id, action, entity_type, entity_id, metadata)
       VALUES (?, ?, ?, 'booking_created', 'booking', ?, ?)`
    ).run(
      `aud-${crypto.randomUUID().slice(0, 8)}`,
      TENANT_ID,
      input.actorUser?.id ?? null,
      bookingId,
      JSON.stringify({ reference, status, totalPkr: quote.totalPkr })
    );

    return {
      id: bookingId,
      reference,
      trackingToken,
      status,
      quote,
    };
  });
}

export function listBookingsForViewer(viewer: AuthUser): Record<string, unknown>[] {
  ensureSeeded();
  const db = getDb();
  const isStaff = STAFF_ROLES.includes(viewer.role);

  const sql = `
    SELECT b.*,
           vm.brand, vm.model, vm.variant, vm.slug AS vehicle_slug,
           fv.color, fv.registration_number,
           c.full_name AS customer_name, c.phone AS customer_phone, c.email AS customer_email,
           pb.name AS pickup_branch_name, rb.name AS return_branch_name,
           d.full_name AS driver_name,
           (SELECT url FROM vehicle_images vi WHERE vi.model_id = vm.id AND vi.is_primary = 1 LIMIT 1) AS vehicle_image
    FROM bookings b
    JOIN fleet_vehicles fv ON fv.id = b.vehicle_id
    JOIN vehicle_models vm ON vm.id = fv.model_id
    JOIN customers c ON c.id = b.customer_id
    JOIN branches pb ON pb.id = b.pickup_branch_id
    JOIN branches rb ON rb.id = b.return_branch_id
    LEFT JOIN drivers d ON d.id = b.driver_id
    WHERE b.tenant_id = ?
      ${isStaff ? "" : "AND c.user_id = ?"}
    ORDER BY b.created_at DESC
  `;

  const rows = (
    isStaff
      ? db.prepare(sql).all(TENANT_ID)
      : db.prepare(sql).all(TENANT_ID, viewer.id)
  ) as Record<string, unknown>[];

  return rows.map((r) => ({
    ...r,
    registration_number: isStaff ? r.registration_number : undefined,
  }));
}

export function getBookingByReference(
  reference: string,
  viewer: AuthUser | null,
  token?: string | null
) {
  ensureSeeded();
  const db = getDb();
  const row = db
    .prepare(
      `SELECT b.*,
              vm.brand, vm.model, vm.variant, vm.slug AS vehicle_slug, vm.seats, vm.transmission, vm.fuel,
              fv.color, fv.registration_number,
              c.user_id AS customer_user_id, c.full_name AS customer_name, c.phone AS customer_phone, c.email AS customer_email,
              pb.name AS pickup_branch_name, pb.address_line AS pickup_branch_address,
              rb.name AS return_branch_name,
              d.full_name AS driver_name, d.phone AS driver_phone,
              (SELECT url FROM vehicle_images vi WHERE vi.model_id = vm.id AND vi.is_primary = 1 LIMIT 1) AS vehicle_image
       FROM bookings b
       JOIN fleet_vehicles fv ON fv.id = b.vehicle_id
       JOIN vehicle_models vm ON vm.id = fv.model_id
       JOIN customers c ON c.id = b.customer_id
       JOIN branches pb ON pb.id = b.pickup_branch_id
       JOIN branches rb ON rb.id = b.return_branch_id
       LEFT JOIN drivers d ON d.id = b.driver_id
       WHERE b.tenant_id = ? AND b.reference = ?`
    )
    .get(TENANT_ID, reference) as Record<string, unknown> | undefined;

  if (!row) return null;

  const isStaff = viewer ? STAFF_ROLES.includes(viewer.role) : false;
  const isOwnerCustomer = viewer && row.customer_user_id === viewer.id;
  const hasValidToken = Boolean(token && token === row.tracking_token);

  if (!isStaff && !isOwnerCustomer && !hasValidToken) {
    return "FORBIDDEN" as const;
  }

  const lineItems = (
    db
      .prepare("SELECT * FROM booking_line_items WHERE booking_id = ?")
      .all(String(row.id)) as Record<string, unknown>[]
  ).map((r) => ({ ...r }));

  const paymentRow = db
    .prepare("SELECT id, amount_pkr, method, status, provider_ref, created_at FROM payments WHERE booking_id = ?")
    .get(String(row.id)) as Record<string, unknown> | undefined;

  const depositRow = db
    .prepare("SELECT id, amount_pkr, status, deduction_pkr, notes FROM deposits WHERE booking_id = ?")
    .get(String(row.id)) as Record<string, unknown> | undefined;

  const audit = (
    db
      .prepare(
        `SELECT action, metadata, created_at FROM audit_events
         WHERE tenant_id = ? AND entity_type = 'booking' AND entity_id = ?
         ORDER BY created_at DESC`
      )
      .all(TENANT_ID, String(row.id)) as Record<string, unknown>[]
  ).map((r) => ({ ...r }));

  return {
    booking: {
      ...row,
      registration_number: isStaff ? row.registration_number : undefined,
      tracking_token: isStaff || hasValidToken ? row.tracking_token : undefined,
    },
    lineItems,
    payment: paymentRow ? { ...paymentRow } : null,
    deposit: depositRow ? { ...depositRow } : null,
    audit,
  };
}

export function updateBookingAction(
  reference: string,
  actor: AuthUser,
  updates: {
    status?: BookingStatus;
    driverId?: string | null;
    paymentStatus?: "pending" | "confirmed" | "failed";
    depositStatus?: "pending" | "held" | "released" | "deducted";
    notes?: string;
  }
) {
  ensureSeeded();
  const isStaff = STAFF_ROLES.includes(actor.role);

  return withImmediateTransaction((tx) => {
    const existing = tx
      .prepare(
        `SELECT b.*, c.user_id AS customer_user_id
         FROM bookings b
         JOIN customers c ON c.id = b.customer_id
         WHERE b.tenant_id = ? AND b.reference = ?`
      )
      .get(TENANT_ID, reference) as Record<string, unknown> | undefined;

    if (!existing) throw new Error("Booking not found.");

    if (!isStaff) {
      if (existing.customer_user_id !== actor.id) {
        throw new Error("FORBIDDEN");
      }
      if (updates.status !== "cancelled") {
        throw new Error("FORBIDDEN");
      }
      const currentStatus = String(existing.status);
      if (!["draft", "requested", "awaiting_review", "awaiting_payment", "confirmed"].includes(currentStatus)) {
        throw new Error("Cannot cancel an active or completed rental directly. Contact branch support.");
      }
    } else if (actor.role === "accountant") {
      throw new Error("FORBIDDEN");
    }

    if (
      updates.status &&
      ACTIVE_LOCKING_STATUSES.includes(updates.status) &&
      !ACTIVE_LOCKING_STATUSES.includes(existing.status as BookingStatus)
    ) {
      const avail = checkVehicleAvailability(
        tx,
        String(existing.vehicle_id),
        String(existing.pickup_at),
        String(existing.return_at),
        String(existing.id)
      );
      if (!avail.available) {
        throw new Error(avail.reason || "Cannot confirm: overlapping booking exists.");
      }
    }

    const nextStatus = updates.status ?? String(existing.status);
    const nextDriverId =
      updates.driverId !== undefined ? updates.driverId : (existing.driver_id as string | null);

    tx.prepare(
      `UPDATE bookings
       SET status = ?, driver_id = ?, notes = COALESCE(?, notes), updated_at = datetime('now')
       WHERE id = ?`
    ).run(nextStatus, nextDriverId, updates.notes ?? null, String(existing.id));

    if (updates.paymentStatus && isStaff) {
      tx.prepare(
        "UPDATE payments SET status = ?, verified_by = ? WHERE booking_id = ?"
      ).run(updates.paymentStatus, actor.id, String(existing.id));
    }

    if (updates.depositStatus && isStaff) {
      tx.prepare(
        "UPDATE deposits SET status = ?, updated_at = datetime('now') WHERE booking_id = ?"
      ).run(updates.depositStatus, String(existing.id));
    }

    tx.prepare(
      `INSERT INTO audit_events (id, tenant_id, actor_user_id, action, entity_type, entity_id, metadata)
       VALUES (?, ?, ?, 'booking_updated', 'booking', ?, ?)`
    ).run(
      `aud-${crypto.randomUUID().slice(0, 8)}`,
      TENANT_ID,
      actor.id,
      String(existing.id),
      JSON.stringify({ reference, from: existing.status, to: nextStatus, driverId: nextDriverId })
    );

    return { reference, status: nextStatus, driverId: nextDriverId };
  });
}

export function getAdminOverview() {
  ensureSeeded();
  const db = getDb();

  const counts = db
    .prepare(
      `SELECT
        COUNT(*) AS totalBookings,
        SUM(CASE WHEN status IN ('requested', 'awaiting_review', 'awaiting_payment') THEN 1 ELSE 0 END) AS pendingReview,
        SUM(CASE WHEN status IN ('confirmed', 'ready_for_pickup') THEN 1 ELSE 0 END) AS upcomingPickups,
        SUM(CASE WHEN status = 'active' THEN 1 ELSE 0 END) AS activeRentals,
        SUM(CASE WHEN status = 'completed' THEN total_pkr ELSE 0 END) AS completedValuePkr
      FROM bookings WHERE tenant_id = ?`
    )
    .get(TENANT_ID) as Record<string, number>;

  const fleetCounts = db
    .prepare(
      `SELECT
        COUNT(*) AS totalVehicles,
        SUM(CASE WHEN status = 'active' THEN 1 ELSE 0 END) AS activeVehicles,
        SUM(CASE WHEN status = 'maintenance' THEN 1 ELSE 0 END) AS inMaintenance
      FROM fleet_vehicles WHERE tenant_id = ?`
    )
    .get(TENANT_ID) as Record<string, number>;

  const recordedRevenue = db
    .prepare(
      `SELECT COALESCE(SUM(amount_pkr), 0) AS confirmedRevenuePkr
       FROM payments WHERE tenant_id = ? AND status = 'confirmed'`
    )
    .get(TENANT_ID) as { confirmedRevenuePkr: number };

  const unreadMessages = db
    .prepare(
      "SELECT COUNT(*) AS cnt FROM messages WHERE tenant_id = ? AND status = 'new'"
    )
    .get(TENANT_ID) as { cnt: number };

  const notifications = (
    db
      .prepare(
        "SELECT * FROM notifications WHERE tenant_id = ? ORDER BY created_at DESC LIMIT 10"
      )
      .all(TENANT_ID) as Record<string, unknown>[]
  ).map((n) => ({ ...n }));

  return {
    totalBookings: counts.totalBookings || 0,
    pendingReview: counts.pendingReview || 0,
    upcomingPickups: counts.upcomingPickups || 0,
    activeRentals: counts.activeRentals || 0,
    recordedRevenuePkr: recordedRevenue.confirmedRevenuePkr || 0,
    totalVehicles: fleetCounts.totalVehicles || 0,
    activeVehicles: fleetCounts.activeVehicles || 0,
    inMaintenance: fleetCounts.inMaintenance || 0,
    unreadMessages: unreadMessages.cnt || 0,
    notifications,
  };
}

export function getReportData(fromDate: string, toDate: string, city?: string, category?: string) {
  ensureSeeded();
  const db = getDb();

  const rows = db
    .prepare(
      `SELECT b.reference, b.status, b.pickup_at, b.return_at, b.driver_mode, b.rental_plan,
              b.subtotal_pkr, b.driver_fee_pkr, b.delivery_fee_pkr, b.total_pkr, b.deposit_pkr,
              vm.brand, vm.model, vm.variant, vm.body_type,
              br.city, c.full_name AS customer_name,
              COALESCE(p.status, 'pending') AS payment_status
       FROM bookings b
       JOIN fleet_vehicles fv ON fv.id = b.vehicle_id
       JOIN vehicle_models vm ON vm.id = fv.model_id
       JOIN branches br ON br.id = b.pickup_branch_id
       JOIN customers c ON c.id = b.customer_id
       LEFT JOIN payments p ON p.booking_id = b.id
       WHERE b.tenant_id = ?
         AND date(b.pickup_at) >= date(?)
         AND date(b.pickup_at) <= date(?)
         AND (? IS NULL OR br.city = ?)
         AND (? IS NULL OR vm.body_type = ?)
       ORDER BY b.pickup_at DESC`
    )
    .all(
      TENANT_ID,
      fromDate,
      toDate,
      city || null,
      city || null,
      category || null,
      category || null
    ) as Record<string, unknown>[];

  const maintenanceRow = db
    .prepare(
      `SELECT COALESCE(SUM(cost_pkr), 0) AS totalMaintenancePkr
       FROM maintenance
       WHERE tenant_id = ? AND date(scheduled_start) >= date(?) AND date(scheduled_start) <= date(?)`
    )
    .get(TENANT_ID, fromDate, toDate) as { totalMaintenancePkr: number };

  let realizedRevenuePkr = 0;
  let pendingPipelinePkr = 0;
  let cancelledCount = 0;

  for (const r of rows) {
    const total = Number(r.total_pkr || 0);
    if (r.status === "cancelled" || r.status === "no_show") {
      cancelledCount += 1;
    } else if (r.payment_status === "confirmed") {
      realizedRevenuePkr += total;
    } else {
      pendingPipelinePkr += total;
    }
  }

  return {
    fromDate,
    toDate,
    totalBookings: rows.length,
    cancelledCount,
    realizedRevenuePkr,
    pendingPipelinePkr,
    maintenanceCostPkr: maintenanceRow.totalMaintenancePkr || 0,
    rows: rows.map((r) => ({ ...r })),
  };
}
