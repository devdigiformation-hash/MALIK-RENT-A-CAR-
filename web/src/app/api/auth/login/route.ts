import { NextResponse } from "next/server";
import { z } from "zod";
import {
  checkRateLimit,
  getSessionCookieName,
  signAuthToken,
  verifyPassword,
} from "@/lib/auth";
import { getDb } from "@/lib/db";
import { ensureSeeded, TENANT_ID } from "@/lib/seed";
import type { UserRole } from "@/lib/types";

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for") || "local";
  if (!checkRateLimit(`login:${ip}`, 15, 60_000)) {
    return NextResponse.json(
      { error: "Too many login attempts. Please wait a minute." },
      { status: 429 }
    );
  }

  try {
    ensureSeeded();
    const body = await request.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid email or password format." }, { status: 400 });
    }

    const db = getDb();
    const user = db
      .prepare(
        `SELECT id, tenant_id, role_id, full_name, email, phone, password_hash, is_active
         FROM users WHERE tenant_id = ? AND lower(email) = lower(?)`
      )
      .get(TENANT_ID, parsed.data.email.trim()) as
      | {
          id: string;
          tenant_id: string;
          role_id: UserRole;
          full_name: string;
          email: string;
          phone: string | null;
          password_hash: string;
          is_active: number;
        }
      | undefined;

    if (!user || !user.is_active || !verifyPassword(parsed.data.password, user.password_hash)) {
      return NextResponse.json({ error: "Invalid credentials." }, { status: 401 });
    }

    db.prepare("UPDATE users SET last_login_at = datetime('now') WHERE id = ?").run(user.id);

    const authUser = {
      id: user.id,
      tenantId: user.tenant_id,
      role: user.role_id,
      fullName: user.full_name,
      email: user.email,
      phone: user.phone,
    };

    const token = signAuthToken(authUser);
    const res = NextResponse.json({ user: authUser, token });
    res.cookies.set(getSessionCookieName(), token, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      secure: process.env.NODE_ENV === "production",
      maxAge: 60 * 60 * 24 * 7,
    });
    return res;
  } catch {
    return NextResponse.json({ error: "Login failed." }, { status: 500 });
  }
}
