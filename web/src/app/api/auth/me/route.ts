import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { ensureSeeded } from "@/lib/seed";

export async function GET(request: Request) {
  const user = await getSessionUser(request);
  if (user) {
    try {
      ensureSeeded();
      const row = getDb()
        .prepare("SELECT full_name FROM users WHERE id = ?")
        .get(user.id) as { full_name: string } | undefined;
      if (row?.full_name) {
        user.fullName = row.full_name;
      }
    } catch {
      // keep token fullName if DB read fails
    }
  }
  return NextResponse.json({ user, authenticated: Boolean(user) });
}
