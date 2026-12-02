import os from "node:os";
import path from "node:path";
import fs from "node:fs";
import { beforeAll, afterAll, describe, expect, it } from "vitest";

// Point tests to an isolated temporary SQLite database
const tmpDb = path.join(os.tmpdir(), `maliks-test-${Date.now()}.sqlite`);
process.env.MALIKS_SQLITE_PATH = tmpDb;

import { hashPassword, verifyPassword, signAuthToken, verifyAuthToken } from "../src/lib/auth";
import { isValidWhatsAppE164 } from "../src/lib/config";
import { computeServerPriceQuote } from "../src/lib/pricing";
import {
  createBookingAtomic,
  getBookingByReference,
  getReportData,
  listFleet,
  updateBookingAction,
} from "../src/lib/queries";
import { ensureSeeded, TENANT_ID } from "../src/lib/seed";
import type { AuthUser } from "../src/lib/types";

describe("Malik's Rent A Car Core Domain & API Logic", () => {
  beforeAll(() => {
    ensureSeeded();
  });

  afterAll(() => {
    try {
      if (fs.existsSync(tmpDb)) fs.unlinkSync(tmpDb);
    } catch {
      // ignore cleanup lock
    }
  });

  it("validates Pakistan WhatsApp E.164 format and rejects 12-digit local input", () => {
    expect(isValidWhatsAppE164("923016446746")).toBe(true);
    // Raw dictated 030164467464 has 12 local digits and must not validate
    expect(isValidWhatsAppE164("030164467464")).toBe(false);
    expect(isValidWhatsAppE164("")).toBe(false);
  });

  it("hashes passwords and verifies signed auth tokens securely", () => {
    const hash = hashPassword("MaliksTest!2026");
    expect(verifyPassword("MaliksTest!2026", hash)).toBe(true);
    expect(verifyPassword("WrongPass", hash)).toBe(false);

    const user: AuthUser = {
      id: "usr-test",
      tenantId: TENANT_ID,
      role: "customer",
      fullName: "Test User",
      email: "test@maliksrentacar.example",
      phone: "+923000000000",
    };
    const token = signAuthToken(user);
    const decoded = verifyAuthToken(token);
    expect(decoded?.id).toBe("usr-test");
    expect(verifyAuthToken(`${token}tamper`)).toBeNull();
  });

  it("computes server-side PKR quotes accurately including chauffeur, weekly plan, and quote-only", () => {
    const dailyQuote = computeServerPriceQuote({
      vehicleId: "veh-1",
      pickupAt: "2026-12-20T10:00:00+05:00",
      returnAt: "2026-12-23T10:00:00+05:00",
      driverMode: "with_driver",
      deliveryRequired: true,
      dailyPkr: 8500,
      weeklyPkr: 54000,
      monthlyPkr: 195000,
      driverDailyPkr: 2500,
      securityDepositPkr: 25000,
      available: true,
      conflictReason: null,
    });
    expect(dailyQuote.rentalDays).toBe(3);
    expect(dailyQuote.baseRentalPkr).toBe(25500);
    expect(dailyQuote.driverFeePkr).toBe(7500);
    expect(dailyQuote.deliveryFeePkr).toBe(2000);
    expect(dailyQuote.totalPkr).toBe(35000);
    expect(dailyQuote.isQuoteOnly).toBe(false);

    const quoteOnly = computeServerPriceQuote({
      vehicleId: "veh-bmw",
      pickupAt: "2026-12-20T10:00:00+05:00",
      returnAt: "2026-12-22T10:00:00+05:00",
      driverMode: "with_driver",
      dailyPkr: null,
      weeklyPkr: null,
      monthlyPkr: null,
      driverDailyPkr: 4500,
      securityDepositPkr: 75000,
      available: true,
      conflictReason: null,
    });
    expect(quoteOnly.isQuoteOnly).toBe(true);
    expect(quoteOnly.totalPkr).toBe(0);
  });

  it("prevents overlapping confirmed reservations on the same vehicle atomically", () => {
    const fleet = listFleet({});
    expect(fleet.length).toBe(9);

    const first = createBookingAtomic({
      vehicleId: "veh-yaris-ativ-1",
      pickupBranchId: "br-lahore-bedian",
      returnBranchId: "br-lahore-bedian",
      pickupAt: "2027-01-10T10:00:00+05:00",
      returnAt: "2027-01-13T10:00:00+05:00",
      driverMode: "self_drive",
      customerName: "User One",
      customerPhone: "03001112233",
      confirmImmediately: true,
    });
    expect(first.status).toBe("confirmed");

    // Overlapping window must throw
    expect(() =>
      createBookingAtomic({
        vehicleId: "veh-yaris-ativ-1",
        pickupBranchId: "br-lahore-bedian",
        returnBranchId: "br-lahore-bedian",
        pickupAt: "2027-01-11T12:00:00+05:00",
        returnAt: "2027-01-14T10:00:00+05:00",
        driverMode: "self_drive",
        customerName: "User Two",
        customerPhone: "03009998877",
        confirmImmediately: true,
      })
    ).toThrow(/already reserved/i);

    // Non-overlapping window succeeds
    const later = createBookingAtomic({
      vehicleId: "veh-yaris-ativ-1",
      pickupBranchId: "br-lahore-bedian",
      returnBranchId: "br-lahore-bedian",
      pickupAt: "2027-01-15T10:00:00+05:00",
      returnAt: "2027-01-17T10:00:00+05:00",
      driverMode: "self_drive",
      customerName: "User Three",
      customerPhone: "03005556677",
      confirmImmediately: true,
    });
    expect(later.status).toBe("confirmed");
  });

  it("enforces booking authorization & accountant read-only restrictions and computes multi-month reports", () => {
    const unauthorized = getBookingByReference("MRK-DEMO-1001", null, "wrong-token");
    expect(unauthorized).toBe("FORBIDDEN");

    const accountant: AuthUser = {
      id: "usr-accountant-1",
      tenantId: TENANT_ID,
      role: "accountant",
      fullName: "Demo Accountant",
      email: "accounts@maliksrentacar.example",
      phone: null,
    };
    expect(() =>
      updateBookingAction("MRK-DEMO-1001", accountant, { status: "cancelled" })
    ).toThrow("FORBIDDEN");

    // 4-month custom range report (Sep-Dec 2026)
    const report = getReportData("2026-09-01", "2026-12-31");
    expect(report.totalBookings).toBeGreaterThanOrEqual(4);
    expect(report.realizedRevenuePkr).toBeGreaterThan(0);
  });

  it("ensures only photographed vehicles are active with unique real photos on disk", () => {
    const fleet = listFleet({});
    expect(fleet.length).toBe(9);

    const pubRoot = path.join(process.cwd(), "public");
    const uniqueImgs = new Set<string>();
    for (const v of fleet) {
      expect(v.primaryImage).toMatch(/^\/fleet\/.*\.jpg$/);
      uniqueImgs.add(v.primaryImage);
      const diskPath = path.join(pubRoot, v.primaryImage.replace(/^\//, ""));
      expect(fs.existsSync(diskPath)).toBe(true);
    }
    expect(uniqueImgs.size).toBe(9);

    const lc = fleet.find((v) => v.slug === "toyota-land-cruiser");
    expect(lc?.isFeatured).toBe(true);
    expect(lc?.primaryImage).toBe("/fleet/toyota-land-cruiser.jpg");

    const vigo = fleet.find((v) => v.slug === "toyota-hilux-vigo");
    expect(vigo?.isFeatured).toBe(true);
    expect(vigo?.primaryImage).toBe("/fleet/toyota-hilux-vigo.jpg");

    const audi = fleet.find((v) => v.slug === "audi-a6");
    expect(audi?.isFeatured).toBe(true);
    expect(audi?.primaryImage).toBe("/fleet/audi-a6.jpg");

    const merc = fleet.find((v) => v.slug === "mercedes-e-class");
    expect(merc?.isFeatured).toBe(true);
    expect(merc?.modelYear).toBe(2017);
    expect(merc?.primaryImage).toBe("/fleet/mercedes-e-class.jpg");

    const bmw = fleet.find((v) => v.slug === "bmw-4-series");
    expect(bmw?.isFeatured).toBe(true);
    expect(bmw?.primaryImage).toBe("/fleet/bmw-4-series.jpg");
  });
});
