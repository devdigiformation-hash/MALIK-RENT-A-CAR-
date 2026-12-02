import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getSessionUser } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { ensureSeeded, TENANT_ID } from "@/lib/seed";
import { STAFF_ROLES } from "@/lib/types";

export async function GET(request: Request) {
  const user = await getSessionUser(request);
  if (!user || !STAFF_ROLES.includes(user.role)) {
    return NextResponse.json({ error: "Staff access required" }, { status: 403 });
  }
  ensureSeeded();
  const db = getDb();
  const drivers = db
    .prepare("SELECT * FROM drivers WHERE tenant_id = ? ORDER BY full_name ASC")
    .all(TENANT_ID);
  return NextResponse.json({ drivers });
}

const createDriverSchema = z.object({
  fullName: z.string().min(2),
  phone: z.string().min(8),
  city: z.string().default("Lahore"),
  licenseCategory: z.string().default("LTV"),
});

export async function POST(request: Request) {
  const user = await getSessionUser(request);
  if (!user || !["owner", "manager"].includes(user.role)) {
    return NextResponse.json({ error: "Manager or Owner access required" }, { status: 403 });
  }
  ensureSeeded();
  const body = await request.json();
  const parsed = createDriverSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid driver fields" }, { status: 400 });
  }
  const db = getDb();
  const id = `drv-${crypto.randomUUID().slice(0, 8)}`;
  db.prepare(
    `INSERT INTO drivers (id, tenant_id, full_name, phone, city, license_category, status, is_demo)
     VALUES (?, ?, ?, ?, ?, ?, 'available', 1)`
  ).run(id, TENANT_ID, parsed.data.fullName, parsed.data.phone, parsed.data.city, parsed.data.licenseCategory);

  return NextResponse.json({ id, ...parsed.data, status: "available" }, { status: 201 });
}

export async function PATCH(request: Request) {
  const user = await getSessionUser(request);
  if (!user || !["owner", "manager", "booking_agent"].includes(user.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  ensureSeeded();
  const body = (await request.json()) as { id?: string; status?: string };
  if (!body.id || !["available", "assigned", "off_duty"].includes(body.status || "")) {
    return NextResponse.json({ error: "Valid id and status required" }, { status: 400 });
  }
  const db = getDb();
  db.prepare("UPDATE drivers SET status = ? WHERE id = ? AND tenant_id = ?").run(
    body.status!,
    body.id,
    TENANT_ID
  );
  return NextResponse.json({ ok: true });
}
