import { NextResponse } from "next/server";
import { z } from "zod";
import { checkRateLimit, getSessionUser } from "@/lib/auth";
import { createBookingAtomic, listBookingsForViewer } from "@/lib/queries";
import { ensureSeeded } from "@/lib/seed";
import { STAFF_ROLES } from "@/lib/types";

export async function GET(request: Request) {
  ensureSeeded();
  const user = await getSessionUser(request);
  if (!user) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }
  const bookings = listBookingsForViewer(user);
  return NextResponse.json({ bookings });
}

const createBookingSchema = z.object({
  vehicleId: z.string().min(2),
  pickupBranchId: z.string().min(2),
  returnBranchId: z.string().min(2),
  pickupAt: z.string().min(8),
  returnAt: z.string().min(8),
  driverMode: z.enum(["with_driver", "self_drive"]),
  rentalPlan: z.enum(["daily", "weekly", "monthly"]).optional(),
  deliveryRequired: z.boolean().optional(),
  customerName: z.string().min(2).max(120),
  customerPhone: z.string().min(8).max(24),
  customerEmail: z.string().email().optional().or(z.literal("")),
  customerCity: z.string().max(60).optional(),
  cnicLast4: z.string().max(4).optional(),
  notes: z.string().max(1000).optional(),
  confirmImmediately: z.boolean().optional(),
});

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for") || "local";
  if (!checkRateLimit(`booking:${ip}`, 15, 60_000)) {
    return NextResponse.json(
      { error: "Too many booking submissions. Please wait a moment." },
      { status: 429 }
    );
  }

  try {
    ensureSeeded();
    const user = await getSessionUser(request);
    const body = await request.json();
    const parsed = createBookingSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please complete all required booking fields.", issues: parsed.error.issues },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const isStaff = user ? STAFF_ROLES.includes(user.role) : false;

    const result = createBookingAtomic({
      vehicleId: d.vehicleId,
      pickupBranchId: d.pickupBranchId,
      returnBranchId: d.returnBranchId,
      pickupAt: d.pickupAt,
      returnAt: d.returnAt,
      driverMode: d.driverMode,
      rentalPlan: d.rentalPlan,
      deliveryRequired: d.deliveryRequired,
      customerName: d.customerName,
      customerPhone: d.customerPhone,
      customerEmail: d.customerEmail || undefined,
      customerCity: d.customerCity,
      cnicLast4: d.cnicLast4,
      notes: d.notes,
      actorUser: user,
      // Only staff can force instant confirmation; public submissions become 'requested' or 'awaiting_review'
      confirmImmediately: isStaff ? Boolean(d.confirmImmediately) : false,
    });

    return NextResponse.json(result, { status: 201 });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Booking creation failed";
    const status = msg.toLowerCase().includes("already reserved") || msg.toLowerCase().includes("unavailable") ? 409 : 400;
    return NextResponse.json({ error: msg }, { status });
  }
}
