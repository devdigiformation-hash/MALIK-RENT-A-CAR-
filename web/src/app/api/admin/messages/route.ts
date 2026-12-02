import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { ensureSeeded, TENANT_ID } from "@/lib/seed";

export async function GET(request: Request) {
  const user = await getSessionUser(request);
  if (!user || !["owner", "manager", "booking_agent"].includes(user.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  ensureSeeded();
  const db = getDb();
  const messages = db
    .prepare("SELECT * FROM messages WHERE tenant_id = ? ORDER BY created_at DESC")
    .all(TENANT_ID);
  return NextResponse.json({ messages });
}

export async function PATCH(request: Request) {
  const user = await getSessionUser(request);
  if (!user || !["owner", "manager", "booking_agent"].includes(user.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  ensureSeeded();
  const body = (await request.json()) as { id?: string; status?: string; staffNote?: string };
  if (!body.id || !["new", "in_review", "replied", "archived"].includes(body.status || "")) {
    return NextResponse.json({ error: "Valid id and status required" }, { status: 400 });
  }
  const db = getDb();
  db.prepare(
    "UPDATE messages SET status = ?, staff_note = COALESCE(?, staff_note) WHERE id = ? AND tenant_id = ?"
  ).run(body.status!, body.staffNote ?? null, body.id, TENANT_ID);
  return NextResponse.json({ ok: true });
}
