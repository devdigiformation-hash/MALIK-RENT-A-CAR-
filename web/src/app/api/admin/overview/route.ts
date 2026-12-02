import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { getAdminOverview } from "@/lib/queries";
import { STAFF_ROLES } from "@/lib/types";

export async function GET(request: Request) {
  const user = await getSessionUser(request);
  if (!user || !STAFF_ROLES.includes(user.role)) {
    return NextResponse.json({ error: "Staff access required" }, { status: 403 });
  }
  return NextResponse.json(getAdminOverview());
}
