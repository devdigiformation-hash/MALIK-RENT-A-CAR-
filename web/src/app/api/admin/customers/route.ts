import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { ensureSeeded, TENANT_ID } from "@/lib/seed";

export async function GET(request: Request) {
  const user = await getSessionUser(request);
  if (!user || !["owner", "manager", "booking_agent", "accountant"].includes(user.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  ensureSeeded();
  const db = getDb();
  const customers = db
    .prepare(
      `SELECT c.*,
              (SELECT COUNT(*) FROM bookings b WHERE b.customer_id = c.id) AS booking_count
       FROM customers c
       WHERE c.tenant_id = ?
       ORDER BY c.created_at DESC`
    )
    .all(TENANT_ID);

  return NextResponse.json({ customers });
}
