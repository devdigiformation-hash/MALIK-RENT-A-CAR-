import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { checkRateLimit } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { ensureSeeded, TENANT_ID } from "@/lib/seed";

const schema = z.object({
  email: z.string().email(),
});

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for") || "local";
  if (!checkRateLimit(`forgot:${ip}`, 5, 60_000)) {
    return NextResponse.json({ error: "Too many requests." }, { status: 429 });
  }
  try {
    ensureSeeded();
    const body = await request.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Valid email required." }, { status: 400 });
    }
    const db = getDb();
    db.prepare(
      `INSERT INTO audit_events (id, tenant_id, action, entity_type, entity_id, metadata)
       VALUES (?, ?, 'password_reset_requested', 'user', ?, ?)`
    ).run(
      `aud-${crypto.randomUUID().slice(0, 8)}`,
      TENANT_ID,
      parsed.data.email.toLowerCase(),
      JSON.stringify({ mode: "demo_manual_review" })
    );
    return NextResponse.json({
      ok: true,
      message:
        "If that account exists, a password reset request has been logged for branch verification (email delivery is not configured in demo mode).",
    });
  } catch {
    return NextResponse.json({ error: "Unable to submit request." }, { status: 500 });
  }
}
