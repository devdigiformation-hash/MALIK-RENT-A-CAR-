import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { checkRateLimit } from "@/lib/auth";
import { SITE_CONFIG } from "@/lib/config";
import { getDb } from "@/lib/db";
import { ensureSeeded, TENANT_ID } from "@/lib/seed";

const contactSchema = z.object({
  senderName: z.string().min(2).max(100),
  senderPhone: z.string().min(8).max(24),
  senderEmail: z.string().email().optional().or(z.literal("")),
  subject: z.string().min(3).max(150),
  body: z.string().min(10).max(2000),
  channel: z.enum(["web_form", "fleet_quote"]).default("web_form"),
});

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for") || "local";
  if (!checkRateLimit(`contact:${ip}`, 8, 60_000)) {
    return NextResponse.json({ error: "Too many inquiries. Please wait a minute." }, { status: 429 });
  }

  try {
    ensureSeeded();
    const payload = await request.json();
    const parsed = contactSchema.safeParse(payload);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please enter valid contact details and message." },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const db = getDb();
    const msgId = `msg-${crypto.randomUUID().slice(0, 8)}`;

    db.prepare(
      `INSERT INTO messages (id, tenant_id, sender_name, sender_phone, sender_email, subject, body, channel, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'new')`
    ).run(
      msgId,
      TENANT_ID,
      d.senderName.trim(),
      d.senderPhone.trim(),
      d.senderEmail ? d.senderEmail.trim() : null,
      d.subject.trim(),
      d.body.trim(),
      d.channel
    );

    db.prepare(
      `INSERT INTO notifications (id, tenant_id, user_id, title, body, category)
       VALUES (?, ?, 'usr-owner-1', ?, ?, 'message')`
    ).run(
      `ntf-${crypto.randomUUID().slice(0, 8)}`,
      TENANT_ID,
      `New ${d.channel === "fleet_quote" ? "fleet quote" : "inquiry"}: ${d.subject}`,
      `${d.senderName} (${d.senderPhone})`
    );

    return NextResponse.json(
      {
        ok: true,
        id: msgId,
        demoMode: SITE_CONFIG.demoMode,
        emailDispatched: SITE_CONFIG.contactEmailVerified,
        message: SITE_CONFIG.contactEmailVerified
          ? "Inquiry received and forwarded to Malik’s Rent A Car."
          : "Inquiry saved in the admin inbox (DEMO MODE — external email/SMS dispatch is disabled until verified mailbox is configured).",
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json({ error: "Unable to save inquiry" }, { status: 500 });
  }
}
