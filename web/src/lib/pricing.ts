import type { DriverMode, PriceQuote, RentalPlan } from "./types";

export interface PricingInput {
  vehicleId: string;
  pickupAt: string;
  returnAt: string;
  rentalPlan?: RentalPlan;
  driverMode: DriverMode;
  deliveryRequired?: boolean;
  dailyPkr: number | null;
  weeklyPkr: number | null;
  monthlyPkr: number | null;
  driverDailyPkr: number;
  securityDepositPkr: number;
  available: boolean;
  conflictReason: string | null;
}

export function calculateRentalDays(pickupAt: string, returnAt: string): number {
  const start = new Date(pickupAt).getTime();
  const end = new Date(returnAt).getTime();
  if (!Number.isFinite(start) || !Number.isFinite(end) || end <= start) {
    throw new Error("Return date/time must be after pickup date/time.");
  }
  const diffHours = (end - start) / (1000 * 60 * 60);
  // Minimum 1 billing day; partial days beyond 2 hours grace count as next day
  const days = Math.max(1, Math.ceil((diffHours - 2) / 24));
  return Math.max(1, days);
}

export function resolveRentalPlan(
  days: number,
  requested?: RentalPlan
): RentalPlan {
  if (requested) return requested;
  if (days >= 30) return "monthly";
  if (days >= 7) return "weekly";
  return "daily";
}

export function computeServerPriceQuote(input: PricingInput): PriceQuote {
  const rentalDays = calculateRentalDays(input.pickupAt, input.returnAt);
  const rentalPlan = resolveRentalPlan(rentalDays, input.rentalPlan);

  if (input.dailyPkr === null || input.dailyPkr === undefined) {
    return {
      vehicleId: input.vehicleId,
      rentalPlan,
      driverMode: input.driverMode,
      rentalDays,
      billingUnits: rentalDays,
      unitLabel: "day(s)",
      baseRentalPkr: 0,
      driverFeePkr: 0,
      deliveryFeePkr: 0,
      taxPkr: 0,
      totalPkr: 0,
      depositPkr: 0,
      isQuoteOnly: true,
      available: input.available,
      conflictReason: input.conflictReason,
      lineItems: [
        {
          itemType: "base_rental",
          label: `Custom fleet quote requested (${rentalDays} day${rentalDays > 1 ? "s" : ""})`,
          quantity: rentalDays,
          unitPkr: 0,
          totalPkr: 0,
        },
      ],
    };
  }

  let baseRentalPkr = 0;
  let billingUnits = rentalDays;
  let unitLabel = "day(s)";
  let unitPkr = input.dailyPkr;

  if (rentalPlan === "monthly" && input.monthlyPkr && rentalDays >= 28) {
    const months = Math.floor(rentalDays / 30);
    const remDays = rentalDays % 30;
    const effectiveDaily = Math.round(input.monthlyPkr / 30);
    baseRentalPkr =
      months * input.monthlyPkr +
      remDays * (input.dailyPkr ? Math.min(input.dailyPkr, effectiveDaily) : effectiveDaily);
    billingUnits = rentalDays;
    unitLabel = "day(s) on monthly rate";
    unitPkr = Math.round(baseRentalPkr / rentalDays);
  } else if (rentalPlan === "weekly" && input.weeklyPkr && rentalDays >= 7) {
    const weeks = Math.floor(rentalDays / 7);
    const remDays = rentalDays % 7;
    baseRentalPkr = weeks * input.weeklyPkr + remDays * input.dailyPkr;
    billingUnits = rentalDays;
    unitLabel = "day(s) on weekly rate";
    unitPkr = Math.round(baseRentalPkr / rentalDays);
  } else {
    baseRentalPkr = rentalDays * input.dailyPkr;
  }

  const driverFeePkr =
    input.driverMode === "with_driver" ? rentalDays * (input.driverDailyPkr || 0) : 0;
  const deliveryFeePkr = input.deliveryRequired ? 2000 : 0;
  const taxPkr = 0; // Taxes shown only if business configures applicable rate
  const totalPkr = baseRentalPkr + driverFeePkr + deliveryFeePkr + taxPkr;
  const depositPkr =
    input.driverMode === "self_drive" ? input.securityDepositPkr : Math.round(input.securityDepositPkr * 0.4);

  const lineItems = [
    {
      itemType: "base_rental",
      label: `Vehicle Rental (${rentalDays} ${unitLabel})`,
      quantity: billingUnits,
      unitPkr,
      totalPkr: baseRentalPkr,
    },
  ];

  if (driverFeePkr > 0) {
    lineItems.push({
      itemType: "driver_fee",
      label: `Professional Chauffeur (${rentalDays} day${rentalDays > 1 ? "s" : ""})`,
      quantity: rentalDays,
      unitPkr: input.driverDailyPkr,
      totalPkr: driverFeePkr,
    });
  }

  if (deliveryFeePkr > 0) {
    lineItems.push({
      itemType: "delivery",
      label: "Lahore City Doorstep Delivery",
      quantity: 1,
      unitPkr: deliveryFeePkr,
      totalPkr: deliveryFeePkr,
    });
  }

  return {
    vehicleId: input.vehicleId,
    rentalPlan,
    driverMode: input.driverMode,
    rentalDays,
    billingUnits,
    unitLabel,
    baseRentalPkr,
    driverFeePkr,
    deliveryFeePkr,
    taxPkr,
    totalPkr,
    depositPkr,
    isQuoteOnly: false,
    available: input.available,
    conflictReason: input.conflictReason,
    lineItems,
  };
}
