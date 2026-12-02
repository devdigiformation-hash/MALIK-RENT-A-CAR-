import { NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/lib/db";
import { computeServerPriceQuote } from "@/lib/pricing";
import { checkVehicleAvailability, getVehicleBySlugOrId } from "@/lib/queries";
import { ensureSeeded } from "@/lib/seed";

const quoteSchema = z.object({
  vehicleId: z.string().min(2),
  pickupAt: z.string().min(8),
  returnAt: z.string().min(8),
  driverMode: z.enum(["with_driver", "self_drive"]),
  rentalPlan: z.enum(["daily", "weekly", "monthly"]).optional(),
  deliveryRequired: z.boolean().optional(),
});

export async function POST(request: Request) {
  try {
    ensureSeeded();
    const body = await request.json();
    const parsed = quoteSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid quote parameters" }, { status: 400 });
    }
    const d = parsed.data;
    const found = getVehicleBySlugOrId(d.vehicleId);
    if (!found) {
      return NextResponse.json({ error: "Vehicle not found" }, { status: 404 });
    }
    const v = found.vehicle;

    if (v.driverPolicy === "with_driver" && d.driverMode === "self_drive") {
      return NextResponse.json(
        { error: "This vehicle is offered with chauffeur only." },
        { status: 400 }
      );
    }

    const db = getDb();
    const avail = checkVehicleAvailability(db, v.id, d.pickupAt, d.returnAt);

    const quote = computeServerPriceQuote({
      vehicleId: v.id,
      pickupAt: d.pickupAt,
      returnAt: d.returnAt,
      rentalPlan: d.rentalPlan,
      driverMode: d.driverMode,
      deliveryRequired: d.deliveryRequired,
      dailyPkr: v.dailyPkr,
      weeklyPkr: v.weeklyPkr,
      monthlyPkr: v.monthlyPkr,
      driverDailyPkr: v.driverDailyPkr,
      securityDepositPkr: v.securityDepositPkr,
      available: avail.available,
      conflictReason: avail.reason,
    });

    return NextResponse.json({ quote });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to compute quote" },
      { status: 400 }
    );
  }
}
