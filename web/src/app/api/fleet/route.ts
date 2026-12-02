import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getSessionUser } from "@/lib/auth";
import { withImmediateTransaction } from "@/lib/db";
import { getVehicleBySlugOrId, listBranches, listFleet } from "@/lib/queries";
import { ensureSeeded, TENANT_ID } from "@/lib/seed";
import { STAFF_ROLES } from "@/lib/types";

export async function GET(request: Request) {
  ensureSeeded();
  const user = await getSessionUser(request);
  const isStaff = user ? STAFF_ROLES.includes(user.role) : false;

  const { searchParams } = new URL(request.url);
  const items = listFleet({
    q: searchParams.get("q") || undefined,
    category: searchParams.get("category") || undefined,
    city: searchParams.get("city") || undefined,
    transmission: searchParams.get("transmission") || undefined,
    fuel: searchParams.get("fuel") || undefined,
    driverMode: searchParams.get("driverMode") || undefined,
    seats: searchParams.get("seats") ? Number(searchParams.get("seats")) : undefined,
    minPrice: searchParams.get("minPrice") ? Number(searchParams.get("minPrice")) : undefined,
    maxPrice: searchParams.get("maxPrice") ? Number(searchParams.get("maxPrice")) : undefined,
    pickupAt: searchParams.get("pickupAt") || undefined,
    returnAt: searchParams.get("returnAt") || undefined,
    featuredOnly: searchParams.get("featured") === "true",
    sort: (searchParams.get("sort") as "featured" | "price_asc" | "price_desc" | "year_desc") || "featured",
    includePrivateReg: isStaff,
  });

  const branches = listBranches();
  return NextResponse.json({ vehicles: items, branches });
}

const createVehicleSchema = z.object({
  brand: z.string().min(2),
  model: z.string().min(1),
  variant: z.string().min(1),
  modelYear: z.number().int().min(2005).max(2028),
  bodyType: z.string().min(2),
  seats: z.number().int().min(2).max(15),
  bags: z.number().int().min(0).max(12),
  transmission: z.enum(["Automatic", "Manual"]),
  fuel: z.enum(["Petrol", "Diesel", "Hybrid", "Electric"]),
  drivetrain: z.string().default("FWD"),
  color: z.string().min(2),
  registrationNumber: z.string().min(3),
  branchId: z.string().min(2),
  driverPolicy: z.enum(["with_driver", "self_drive", "both"]),
  dailyPkr: z.number().int().nonnegative().nullable(),
  weeklyPkr: z.number().int().nonnegative().nullable().optional(),
  monthlyPkr: z.number().int().nonnegative().nullable().optional(),
  driverDailyPkr: z.number().int().nonnegative().default(2500),
  securityDepositPkr: z.number().int().nonnegative().default(25000),
  description: z.string().min(10),
  imageUrl: z.string().min(1).optional(),
  isFeatured: z.boolean().optional(),
});

export async function POST(request: Request) {
  const user = await getSessionUser(request);
  if (!user || !["owner", "manager"].includes(user.role)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  }

  try {
    ensureSeeded();
    const body = await request.json();
    const parsed = createVehicleSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid vehicle data", issues: parsed.error.issues }, { status: 400 });
    }

    const d = parsed.data;
    const slugBase = `${d.brand}-${d.model}-${d.variant}`
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
    const slug = `${slugBase}-${crypto.randomBytes(2).toString("hex")}`;
    const modelId = `mdl-${crypto.randomUUID().slice(0, 8)}`;
    const vehicleId = `veh-${crypto.randomUUID().slice(0, 8)}`;

    withImmediateTransaction((tx) => {
      tx.prepare(
        `INSERT INTO vehicle_models (id, tenant_id, slug, brand, model, variant, body_type, seats, bags, transmission, fuel, ac, drivetrain, description, is_featured, is_demo)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?, ?, 1)`
      ).run(
        modelId,
        TENANT_ID,
        slug,
        d.brand,
        d.model,
        d.variant,
        d.bodyType,
        d.seats,
        d.bags,
        d.transmission,
        d.fuel,
        d.drivetrain,
        d.description,
        d.isFeatured ? 1 : 0
      );

      tx.prepare(
        `INSERT INTO fleet_vehicles (id, tenant_id, model_id, branch_id, model_year, color, registration_number, driver_policy, daily_mileage_km, status, is_demo)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, 200, 'active', 1)`
      ).run(
        vehicleId,
        TENANT_ID,
        modelId,
        d.branchId,
        d.modelYear,
        d.color,
        d.registrationNumber,
        d.driverPolicy
      );

      const safeImg =
        d.imageUrl &&
        (d.imageUrl.startsWith("/") ||
          d.imageUrl.startsWith("https://") ||
          d.imageUrl.startsWith("data:image/"))
          ? d.imageUrl
          : "/fleet/fallback-vehicle.svg";

      tx.prepare(
        `INSERT INTO vehicle_images (id, tenant_id, model_id, url, alt_text, sort_order, is_primary)
         VALUES (?, ?, ?, ?, ?, 0, 1)`
      ).run(`img-${modelId}`, TENANT_ID, modelId, safeImg, `${d.brand} ${d.model} ${d.variant}`);

      tx.prepare(
        `INSERT INTO rates (id, tenant_id, vehicle_id, daily_pkr, weekly_pkr, monthly_pkr, driver_daily_pkr, security_deposit_pkr, extra_km_pkr)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, 45)`
      ).run(
        `rate-${vehicleId}`,
        TENANT_ID,
        vehicleId,
        d.dailyPkr,
        d.weeklyPkr ?? null,
        d.monthlyPkr ?? null,
        d.driverDailyPkr,
        d.securityDepositPkr
      );

      tx.prepare(
        `INSERT INTO audit_events (id, tenant_id, actor_user_id, action, entity_type, entity_id, metadata)
         VALUES (?, ?, ?, 'vehicle_created', 'fleet_vehicle', ?, ?)`
      ).run(
        `aud-${crypto.randomUUID().slice(0, 8)}`,
        TENANT_ID,
        user.id,
        vehicleId,
        JSON.stringify({ brand: d.brand, model: d.model, dailyPkr: d.dailyPkr })
      );
    });

    const created = getVehicleBySlugOrId(vehicleId, true);
    return NextResponse.json({ vehicle: created?.vehicle }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to add vehicle" },
      { status: 500 }
    );
  }
}
