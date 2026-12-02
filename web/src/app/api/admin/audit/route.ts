import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { ensureSeeded, TENANT_ID } from "@/lib/seed";

export async function GET(request: Request) {
  const user = await getSessionUser(request);
  if (!user || !["owner", "manager", "accountant"].includes(user.role)) {
    return NextResponse.json({ error: "Audit access restricted" }, { status: 403 });
  }
  ensureSeeded();
  const db = getDb();
  const events = db
    .prepare(
      `SELECT a.*, u.full_name AS actor_name, u.role_id AS actor_role
       FROM audit_events a
       LEFT JOIN users u ON u.id = a.actor_user_id
       WHERE a.tenant_id = ?
       ORDER BY a.created_at DESC
       LIMIT 100`
    )
    .all(TENANT_ID);

  return NextResponse.json({ events });
}
