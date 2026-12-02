import crypto from "node:crypto";
import { cookies } from "next/headers";
import type { AuthUser, UserRole } from "./types";

const COOKIE_NAME = "maliks_session";

function getSecret(): string {
  return (
    process.env.APP_SESSION_SECRET ||
    "maliks-dev-only-session-secret-change-in-production"
  );
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  return `scrypt:${salt}:${hash}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const parts = stored.split(":");
  if (parts.length !== 3 || parts[0] !== "scrypt") return false;
  const [, salt, originalHash] = parts;
  const derived = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(originalHash, "hex");
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

interface TokenPayload {
  sub: string;
  tid: string;
  role: UserRole;
  name: string;
  email: string;
  phone: string | null;
  exp: number;
}

export function signAuthToken(user: AuthUser, ttlSeconds = 60 * 60 * 24 * 7): string {
  const payload: TokenPayload = {
    sub: user.id,
    tid: user.tenantId,
    role: user.role,
    name: user.fullName,
    email: user.email,
    phone: user.phone,
    exp: Math.floor(Date.now() / 1000) + ttlSeconds,
  };
  const encoded = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const sig = crypto
    .createHmac("sha256", getSecret())
    .update(encoded)
    .digest("base64url");
  return `${encoded}.${sig}`;
}

export function verifyAuthToken(token: string): AuthUser | null {
  try {
    const [encoded, sig] = token.split(".");
    if (!encoded || !sig) return null;
    const expectedSig = crypto
      .createHmac("sha256", getSecret())
      .update(encoded)
      .digest("base64url");
    const a = Buffer.from(sig);
    const b = Buffer.from(expectedSig);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
    const parsed = JSON.parse(
      Buffer.from(encoded, "base64url").toString("utf8")
    ) as TokenPayload;
    if (!parsed.exp || parsed.exp < Math.floor(Date.now() / 1000)) return null;
    return {
      id: parsed.sub,
      tenantId: parsed.tid,
      role: parsed.role,
      fullName: parsed.name,
      email: parsed.email,
      phone: parsed.phone,
    };
  } catch {
    return null;
  }
}

export async function getSessionUser(request?: Request): Promise<AuthUser | null> {
  if (request) {
    const authHeader = request.headers.get("authorization");
    if (authHeader?.startsWith("Bearer ")) {
      const token = authHeader.slice(7).trim();
      const verified = verifyAuthToken(token);
      if (verified) return verified;
    }
  }
  const cookieStore = await cookies();
  const cookieVal = cookieStore.get(COOKIE_NAME)?.value;
  if (!cookieVal) return null;
  return verifyAuthToken(cookieVal);
}

export function getSessionCookieName(): string {
  return COOKIE_NAME;
}

// Lightweight in-memory sliding-window rate limiter for auth/contact routes
const rateBuckets = new Map<string, number[]>();

export function checkRateLimit(key: string, maxRequests = 12, windowMs = 60_000): boolean {
  const now = Date.now();
  const existing = (rateBuckets.get(key) || []).filter((t) => now - t < windowMs);
  if (existing.length >= maxRequests) {
    rateBuckets.set(key, existing);
    return false;
  }
  existing.push(now);
  rateBuckets.set(key, existing);
  return true;
}
