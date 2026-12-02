import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getSessionUser } from "@/lib/auth";
import { withImmediateTransaction } from "@/lib/db";
import { getVehicleBySlugOrId } from "@/lib/queries";
import { ensureSeeded, TENANT_ID } from "@/lib/seed";
import { STAFF_ROLES } from "@/lib/types";

export async function GET(
  request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  ensureSeeded();
  const { slug } = await context.params;
  const user = await getSessionUser(request);
  const isStaff = user ? STAFF_ROLES.includes(user.role) : false;

  const data = getVehicleBySlugOrId(slug, isStaff);
  if (!data) {
    return NextResponse.json({ error: "Vehicle not found" }, { status: 404 });
  }
  return NextResponse.json(data);
}

const patchSchema = z.object({
  brand: z.string().min(2).optional(),
  model: z.string().min(1).optional(),
  variant: z.string().min(1).optional(),
  modelYear: z.number().int().min(2005).max(2028).optional(),
  bodyType: z.string().min(2).optional(),
  seats: z.number().int().min(2).max(15).optional(),
  bags: z.number().int().min(0).max(12).optional(),
  transmission: z.enum(["Automatic", "Manual"]).optional(),
  fuel: z.enum(["Petrol", "Diesel", "Hybrid", "Electric"]).optional(),
  color: z.string().min(2).optional(),
  registrationNumber: z.string().min(3).optional(),
  branchId: z.string().min(2).optional(),
  dailyMileageKm: z.number().int().min(50).max(2000).optional(),
  description: z.string().min(5).optional(),
  isFeatured: z.boolean().optional(),
  imageUrl: z.string().min(1).optional(),
  status: z.enum(["active", "maintenance", "inactive"]).optional(),
  dailyPkr: z.number().int().nonnegative().nullable().optional(),
  weeklyPkr: z.number().int().nonnegative().nullable().optional(),
  monthlyPkr: z.number().int().nonnegative().nullable().optional(),
  driverDailyPkr: z.number().int().nonnegative().optional(),
  securityDepositPkr: z.number().int().nonnegative().optional(),
  driverPolicy: z.enum(["with_driver", "self_drive", "both"]).optional(),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const user = await getSessionUser(request);
  if (!user || !["owner", "manager"].includes(user.role)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  }

  try {
    ensureSeeded();
    const { slug } = await context.params;
    const existing = getVehicleBySlugOrId(slug, true);
    if (!existing) {
      return NextResponse.json({ error: "Vehicle not found" }, { status: 404 });
    }

    const body = await request.json();
    const parsed = patchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid update payload", issues: parsed.error.issues },
        { status: 400 }
      );
    }

    const d = parsed.data;
    withImmediateTransaction((tx) => {
      if (
        d.brand ||
        d.model ||
        d.variant ||
        d.bodyType ||
        d.seats !== undefined ||
        d.bags !== undefined ||
        d.transmission ||
        d.fuel ||
        d.description ||
        d.isFeatured !== undefined
      ) {
        tx.prepare(
          `UPDATE vehicle_models
           SET brand = COALESCE(?, brand),
               model = COALESCE(?, model),
               variant = COALESCE(?, variant),
               body_type = COALESCE(?, body_type),
               seats = COALESCE(?, seats),
               bags = COALESCE(?, bags),
               transmission = COALESCE(?, transmission),
               fuel = COALESCE(?, fuel),
               description = COALESCE(?, description),
               is_featured = COALESCE(?, is_featured)
           WHERE id = ? AND tenant_id = ?`
        ).run(
          d.brand ?? null,
          d.model ?? null,
          d.variant ?? null,
          d.bodyType ?? null,
          d.seats ?? null,
          d.bags ?? null,
          d.transmission ?? null,
          d.fuel ?? null,
          d.description ?? null,
          d.isFeatured !== undefined ? (d.isFeatured ? 1 : 0) : null,
          existing.vehicle.modelId,
          TENANT_ID
        );
      }

      if (
        d.status ||
        d.driverPolicy ||
        d.modelYear !== undefined ||
        d.color ||
        d.registrationNumber ||
        d.branchId ||
        d.dailyMileageKm !== undefined
      ) {
        tx.prepare(
          `UPDATE fleet_vehicles
           SET status = COALESCE(?, status),
               driver_policy = COALESCE(?, driver_policy),
               model_year = COALESCE(?, model_year),
               color = COALESCE(?, color),
               registration_number = COALESCE(?, registration_number),
               branch_id = COALESCE(?, branch_id),
               daily_mileage_km = COALESCE(?, daily_mileage_km),
               updated_at = datetime('now')
           WHERE id = ? AND tenant_id = ?`
        ).run(
          d.status ?? null,
          d.driverPolicy ?? null,
          d.modelYear ?? null,
          d.color ?? null,
          d.registrationNumber ?? null,
          d.branchId ?? null,
          d.dailyMileageKm ?? null,
          existing.vehicle.id,
          TENANT_ID
        );
      }

      if (
        d.imageUrl &&
        (d.imageUrl.startsWith("/") ||
          d.imageUrl.startsWith("https://") ||
          d.imageUrl.startsWith("data:image/"))
      ) {
        const hasPrimary = tx
          .prepare(
            "SELECT id FROM vehicle_images WHERE model_id = ? AND is_primary = 1 LIMIT 1"
          )
          .get(existing.vehicle.modelId) as { id: string } | undefined;

        if (hasPrimary) {
          tx.prepare(
            "UPDATE vehicle_images SET url = ? WHERE id = ? AND tenant_id = ?"
          ).run(d.imageUrl, hasPrimary.id, TENANT_ID);
        } else {
          tx.prepare(
            `INSERT INTO vehicle_images (id, tenant_id, model_id, url, alt_text, sort_order, is_primary)
             VALUES (?, ?, ?, ?, ?, 0, 1)`
          ).run(
            `img-${crypto.randomUUID().slice(0, 8)}`,
            TENANT_ID,
            existing.vehicle.modelId,
            d.imageUrl,
            `${d.brand || existing.vehicle.brand} ${d.model || existing.vehicle.model}`
          );
        }
      }

      if (
        d.dailyPkr !== undefined ||
        d.weeklyPkr !== undefined ||
        d.monthlyPkr !== undefined ||
        d.driverDailyPkr !== undefined ||
        d.securityDepositPkr !== undefined
      ) {
        tx.prepare(
          `UPDATE rates
           SET daily_pkr = ?,
               weekly_pkr = ?,
               monthly_pkr = ?,
               driver_daily_pkr = COALESCE(?, driver_daily_pkr),
               security_deposit_pkr = COALESCE(?, security_deposit_pkr)
           WHERE vehicle_id = ? AND tenant_id = ?`
        ).run(
          d.dailyPkr !== undefined ? d.dailyPkr : existing.vehicle.dailyPkr,
          d.weeklyPkr !== undefined ? d.weeklyPkr : existing.vehicle.weeklyPkr,
          d.monthlyPkr !== undefined ? d.monthlyPkr : existing.vehicle.monthlyPkr,
          d.driverDailyPkr ?? null,
          d.securityDepositPkr ?? null,
          existing.vehicle.id,
          TENANT_ID
        );
      }

      tx.prepare(
        `INSERT INTO audit_events (id, tenant_id, actor_user_id, action, entity_type, entity_id, metadata)
         VALUES (?, ?, ?, 'vehicle_updated', 'fleet_vehicle', ?, ?)`
      ).run(
        `aud-${crypto.randomUUID().slice(0, 8)}`,
        TENANT_ID,
        user.id,
        existing.vehicle.id,
        JSON.stringify({
          ...d,
          imageUrl: d.imageUrl ? "[updated]" : undefined,
        })
      );
    });

    const updated = getVehicleBySlugOrId(existing.vehicle.id, true);
    return NextResponse.json({ vehicle: updated?.vehicle });
  } catch {
    return NextResponse.json({ error: "Update failed" }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const user = await getSessionUser(request);
  if (!user || !["owner", "manager"].includes(user.role)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  }

  try {
    ensureSeeded();
    const { slug } = await context.params;
    const existing = getVehicleBySlugOrId(slug, true);
    if (!existing) {
      return NextResponse.json({ error: "Vehicle not found" }, { status: 404 });
    }

    const mode = withImmediateTransaction((tx) => {
      const bookingCount = tx
        .prepare("SELECT COUNT(*) as cnt FROM bookings WHERE vehicle_id = ?")
        .get(existing.vehicle.id) as { cnt: number };

      if (bookingCount && bookingCount.cnt > 0) {
        tx.prepare(
          "UPDATE fleet_vehicles SET status = 'inactive', updated_at = datetime('now') WHERE id = ? AND tenant_id = ?"
        ).run(existing.vehicle.id, TENANT_ID);
        tx.prepare(
          `INSERT INTO audit_events (id, tenant_id, actor_user_id, action, entity_type, entity_id, metadata)
           VALUES (?, ?, ?, 'vehicle_archived', 'fleet_vehicle', ?, ?)`
        ).run(
          `aud-${crypto.randomUUID().slice(0, 8)}`,
          TENANT_ID,
          user.id,
          existing.vehicle.id,
          JSON.stringify({ reason: "Has booking history — archived to inactive" })
        );
        return "archived";
      }

      tx.prepare("DELETE FROM fleet_vehicles WHERE id = ? AND tenant_id = ?").run(
        existing.vehicle.id,
        TENANT_ID
      );
      tx.prepare(
        `INSERT INTO audit_events (id, tenant_id, actor_user_id, action, entity_type, entity_id, metadata)
         VALUES (?, ?, ?, 'vehicle_deleted', 'fleet_vehicle', ?, ?)`
      ).run(
        `aud-${crypto.randomUUID().slice(0, 8)}`,
        TENANT_ID,
        user.id,
        existing.vehicle.id,
        JSON.stringify({ brand: existing.vehicle.brand, model: existing.vehicle.model })
      );
      return "deleted";
    });

    return NextResponse.json({ ok: true, mode });
  } catch {
    return NextResponse.json({ error: "Delete failed" }, { status: 500 });
  }
}
