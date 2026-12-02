import { NextResponse } from "next/server";
import { z } from "zod";
import { getSessionUser } from "@/lib/auth";
import { getBookingByReference, updateBookingAction } from "@/lib/queries";
import { ensureSeeded } from "@/lib/seed";

export async function GET(
  request: Request,
  context: { params: Promise<{ reference: string }> }
) {
  ensureSeeded();
  const { reference } = await context.params;
  const user = await getSessionUser(request);
  const { searchParams } = new URL(request.url);
  const token = searchParams.get("token");

  const result = getBookingByReference(reference, user, token);
  if (result === null) {
    return NextResponse.json({ error: "Booking not found" }, { status: 404 });
  }
  if (result === "FORBIDDEN") {
    return NextResponse.json(
      { error: "Authorized login or valid tracking token required." },
      { status: 403 }
    );
  }
  return NextResponse.json(result);
}

const patchSchema = z.object({
  status: z
    .enum([
      "draft",
      "requested",
      "awaiting_review",
      "awaiting_payment",
      "confirmed",
      "ready_for_pickup",
      "active",
      "returned",
      "completed",
      "cancelled",
      "no_show",
    ])
    .optional(),
  driverId: z.string().nullable().optional(),
  paymentStatus: z.enum(["pending", "confirmed", "failed"]).optional(),
  depositStatus: z.enum(["pending", "held", "released", "deducted"]).optional(),
  notes: z.string().max(1000).optional(),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ reference: string }> }
) {
  ensureSeeded();
  const user = await getSessionUser(request);
  if (!user) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }
  const { reference } = await context.params;
  try {
    const body = await request.json();
    const parsed = patchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid update payload" }, { status: 400 });
    }
    const updated = updateBookingAction(reference, user, parsed.data);
    return NextResponse.json(updated);
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Failed to update booking";
    if (msg === "FORBIDDEN") {
      return NextResponse.json({ error: "Forbidden for your role" }, { status: 403 });
    }
    if (msg.toLowerCase().includes("overlap") || msg.toLowerCase().includes("already reserved")) {
      return NextResponse.json({ error: msg }, { status: 409 });
    }
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}
