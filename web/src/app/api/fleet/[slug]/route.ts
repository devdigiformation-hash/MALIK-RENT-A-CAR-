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
      return NextResponse.json({ error: "Invalid update payload" }, { status: 400 });
    }

    const d = parsed.data;
    withImmediateTransaction((tx) => {
      if (d.status || d.driverPolicy) {
        tx.prepare(
          `UPDATE fleet_vehicles
           SET status = COALESCE(?, status),
               driver_policy = COALESCE(?, driver_policy),
               updated_at = datetime('now')
           WHERE id = ? AND tenant_id = ?`
        ).run(d.status ?? null, d.driverPolicy ?? null, existing.vehicle.id, TENANT_ID);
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
        JSON.stringify(d)
      );
    });

    const updated = getVehicleBySlugOrId(existing.vehicle.id, true);
    return NextResponse.json({ vehicle: updated?.vehicle });
  } catch {
    return NextResponse.json({ error: "Update failed" }, { status: 500 });
  }
}
