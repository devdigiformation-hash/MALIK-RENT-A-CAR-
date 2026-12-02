import { NextResponse } from "next/server";
import { getSessionCookieName, getSessionUser } from "@/lib/auth";

export async function POST() {
  const res = NextResponse.json({ ok: true });
  res.cookies.delete(getSessionCookieName());
  return res;
}

export async function GET(request: Request) {
  const user = await getSessionUser(request);
  return NextResponse.json({ user });
}
