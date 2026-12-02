import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import {
  checkRateLimit,
  getSessionCookieName,
  hashPassword,
  signAuthToken,
} from "@/lib/auth";
import { withImmediateTransaction } from "@/lib/db";
import { ensureSeeded, TENANT_ID } from "@/lib/seed";

const registerSchema = z.object({
  fullName: z.string().min(2).max(100),
  email: z.string().email(),
  phone: z.string().min(8).max(20),
  password: z.string().min(8).max(100),
  city: z.string().min(2).max(60).optional(),
});

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for") || "local";
  if (!checkRateLimit(`register:${ip}`, 8, 60_000)) {
    return NextResponse.json(
      { error: "Too many registration attempts. Please try again shortly." },
      { status: 429 }
    );
  }

  try {
    ensureSeeded();
    const body = await request.json();
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please check your name, email, phone, and password (min 8 chars)." },
        { status: 400 }
      );
    }

    const result = withImmediateTransaction((tx) => {
      const exists = tx
        .prepare("SELECT id FROM users WHERE tenant_id = ? AND lower(email) = lower(?)")
        .get(TENANT_ID, parsed.data.email.trim());
      if (exists) {
        throw new Error("EMAIL_EXISTS");
      }

      const userId = `usr-${crypto.randomUUID().slice(0, 10)}`;
      tx.prepare(
        `INSERT INTO users (id, tenant_id, role_id, full_name, email, phone, password_hash)
         VALUES (?, ?, 'customer', ?, ?, ?, ?)`
      ).run(
        userId,
        TENANT_ID,
        parsed.data.fullName.trim(),
        parsed.data.email.trim().toLowerCase(),
        parsed.data.phone.trim(),
        hashPassword(parsed.data.password)
      );

      tx.prepare(
        `INSERT INTO customers (id, tenant_id, user_id, full_name, email, phone, city, is_demo)
         VALUES (?, ?, ?, ?, ?, ?, ?, 1)`
      ).run(
        `cust-${crypto.randomUUID().slice(0, 8)}`,
        TENANT_ID,
        userId,
        parsed.data.fullName.trim(),
        parsed.data.email.trim().toLowerCase(),
        parsed.data.phone.trim(),
        parsed.data.city || "Lahore"
      );

      return {
        id: userId,
        tenantId: TENANT_ID,
        role: "customer" as const,
        fullName: parsed.data.fullName.trim(),
        email: parsed.data.email.trim().toLowerCase(),
        phone: parsed.data.phone.trim(),
      };
    });

    const token = signAuthToken(result);
    const res = NextResponse.json({ user: result, token }, { status: 201 });
    res.cookies.set(getSessionCookieName(), token, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      secure: process.env.NODE_ENV === "production",
      maxAge: 60 * 60 * 24 * 7,
    });
    return res;
  } catch (err) {
    if (err instanceof Error && err.message === "EMAIL_EXISTS") {
      return NextResponse.json(
        { error: "An account with this email already exists." },
        { status: 409 }
      );
    }
    return NextResponse.json({ error: "Registration failed." }, { status: 500 });
  }
}
