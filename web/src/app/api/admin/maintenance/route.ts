import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getSessionUser } from "@/lib/auth";
import { getDb, withImmediateTransaction } from "@/lib/db";
import { ensureSeeded, TENANT_ID } from "@/lib/seed";
import { STAFF_ROLES } from "@/lib/types";

export async function GET(request: Request) {
  const user = await getSessionUser(request);
  if (!user || !STAFF_ROLES.includes(user.role)) {
    return NextResponse.json({ error: "Staff access required" }, { status: 403 });
  }
  ensureSeeded();
  const db = getDb();
  const maintenance = db
    .prepare(
      `SELECT m.*, vm.brand, vm.model, vm.variant
       FROM maintenance m
       JOIN fleet_vehicles fv ON fv.id = m.vehicle_id
       JOIN vehicle_models vm ON vm.id = fv.model_id
       WHERE m.tenant_id = ?
       ORDER BY m.scheduled_start DESC`
    )
    .all(TENANT_ID);

  const blocks = db
    .prepare(
      `SELECT ab.*, vm.brand, vm.model
       FROM availability_blocks ab
       JOIN fleet_vehicles fv ON fv.id = ab.vehicle_id
       JOIN vehicle_models vm ON vm.id = fv.model_id
       WHERE ab.tenant_id = ?
       ORDER BY ab.start_at DESC`
    )
    .all(TENANT_ID);

  return NextResponse.json({ maintenance, blocks });
}

const createSchema = z.object({
  vehicleId: z.string().min(2),
  title: z.string().min(3),
  costPkr: z.number().int().nonnegative().default(0),
  scheduledStart: z.string().min(8),
  scheduledEnd: z.string().min(8),
  notes: z.string().optional(),
  blockAvailability: z.boolean().default(true),
});

export async function POST(request: Request) {
  const user = await getSessionUser(request);
  if (!user || !["owner", "manager"].includes(user.role)) {
    return NextResponse.json({ error: "Manager or Owner access required" }, { status: 403 });
  }
  ensureSeeded();
  const body = await request.json();
  const parsed = createSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid maintenance fields" }, { status: 400 });
  }
  const d = parsed.data;
  const id = `mnt-${crypto.randomUUID().slice(0, 8)}`;

  withImmediateTransaction((tx) => {
    tx.prepare(
      `INSERT INTO maintenance (id, tenant_id, vehicle_id, title, cost_pkr, scheduled_start, scheduled_end, status, notes)
       VALUES (?, ?, ?, ?, ?, ?, ?, 'scheduled', ?)`
    ).run(id, TENANT_ID, d.vehicleId, d.title, d.costPkr, d.scheduledStart, d.scheduledEnd, d.notes || null);

    if (d.blockAvailability) {
      tx.prepare(
        `INSERT INTO availability_blocks (id, tenant_id, vehicle_id, start_at, end_at, block_type, reason, created_by)
         VALUES (?, ?, ?, ?, ?, 'maintenance', ?, ?)`
      ).run(
        `blk-${crypto.randomUUID().slice(0, 8)}`,
        TENANT_ID,
        d.vehicleId,
        d.scheduledStart,
        d.scheduledEnd,
        d.title,
        user.id
      );
    }

    tx.prepare(
      `INSERT INTO audit_events (id, tenant_id, actor_user_id, action, entity_type, entity_id, metadata)
       VALUES (?, ?, ?, 'maintenance_scheduled', 'maintenance', ?, ?)`
    ).run(
      `aud-${crypto.randomUUID().slice(0, 8)}`,
      TENANT_ID,
      user.id,
      id,
      JSON.stringify({ vehicleId: d.vehicleId, title: d.title, costPkr: d.costPkr })
    );
  });

  return NextResponse.json({ id }, { status: 201 });
}
