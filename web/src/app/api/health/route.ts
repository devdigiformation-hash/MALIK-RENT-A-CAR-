import { NextResponse } from "next/server";
import { SITE_CONFIG } from "@/lib/config";
import { getDb, getPersistenceMode } from "@/lib/db";
import { ensureSeeded } from "@/lib/seed";

export async function GET() {
  try {
    ensureSeeded();
    const db = getDb();
    const row = db.prepare("SELECT COUNT(*) as cnt FROM fleet_vehicles").get() as { cnt: number };
    return NextResponse.json({
      ok: true,
      service: "maliks-rent-a-car-api",
      timezone: SITE_CONFIG.timezone,
      demoMode: SITE_CONFIG.demoMode,
      persistenceMode: getPersistenceMode(),
      whatsappVerified: SITE_CONFIG.WHATSAPP_VERIFIED,
      contactEmailVerified: SITE_CONFIG.contactEmailVerified,
      fleetCount: row.cnt,
    });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : "Database unavailable" },
      { status: 500 }
    );
  }
}
