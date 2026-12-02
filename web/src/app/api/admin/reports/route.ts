import crypto from "node:crypto";
import { NextResponse } from "next/server";
import * as XLSX from "xlsx";
import { jsPDF } from "jspdf";
import { getSessionUser } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { getReportData } from "@/lib/queries";
import { ensureSeeded, TENANT_ID } from "@/lib/seed";

function escapeCsv(val: unknown): string {
  const s = String(val ?? "");
  if (s.includes(",") || s.includes('"') || s.includes("\n")) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export async function GET(request: Request) {
  const user = await getSessionUser(request);
  if (!user || !["owner", "manager", "accountant"].includes(user.role)) {
    return NextResponse.json({ error: "Report access restricted" }, { status: 403 });
  }

  ensureSeeded();
  const { searchParams } = new URL(request.url);
  const from = searchParams.get("from") || "2026-08-01";
  const to = searchParams.get("to") || "2026-12-31";
  const city = searchParams.get("city") || undefined;
  const category = searchParams.get("category") || undefined;
  const format = (searchParams.get("format") || "json").toLowerCase();

  const report = getReportData(from, to, city, category);

  if (format === "csv" || format === "xlsx" || format === "pdf") {
    const db = getDb();
    db.prepare(
      `INSERT INTO report_exports (id, tenant_id, requested_by, format, date_from, date_to, filters, row_count)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      `exp-${crypto.randomUUID().slice(0, 8)}`,
      TENANT_ID,
      user.id,
      format,
      from,
      to,
      JSON.stringify({ city: city || null, category: category || null }),
      report.rows.length
    );
  }

  if (format === "csv") {
    const headers = [
      "Reference",
      "Status",
      "Vehicle",
      "Category",
      "City",
      "Customer",
      "Pickup",
      "Return",
      "Driver Mode",
      "Total PKR",
      "Deposit PKR",
      "Payment Status",
    ];
    const lines = [headers.join(",")];
    for (const r of report.rows) {
      lines.push(
        [
          r.reference,
          r.status,
          `${r.brand} ${r.model} ${r.variant}`,
          r.body_type,
          r.city,
          r.customer_name,
          r.pickup_at,
          r.return_at,
          r.driver_mode,
          r.total_pkr,
          r.deposit_pkr,
          r.payment_status,
        ]
          .map(escapeCsv)
          .join(",")
      );
    }
    return new NextResponse(lines.join("\n"), {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="maliks-report-${from}-to-${to}.csv"`,
      },
    });
  }

  if (format === "xlsx") {
    const sheetRows = report.rows.map((r) => ({
      Reference: r.reference,
      Status: r.status,
      Vehicle: `${r.brand} ${r.model} ${r.variant}`,
      Category: r.body_type,
      City: r.city,
      Customer: r.customer_name,
      Pickup: r.pickup_at,
      Return: r.return_at,
      DriverMode: r.driver_mode,
      TotalPKR: Number(r.total_pkr || 0),
      DepositPKR: Number(r.deposit_pkr || 0),
      PaymentStatus: r.payment_status,
    }));
    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.json_to_sheet(sheetRows);
    XLSX.utils.book_append_sheet(wb, ws, "Bookings");
    const summaryWs = XLSX.utils.json_to_sheet([
      {
        From: report.fromDate,
        To: report.toDate,
        TotalBookings: report.totalBookings,
        Cancelled: report.cancelledCount,
        RealizedRevenuePKR: report.realizedRevenuePkr,
        PendingPipelinePKR: report.pendingPipelinePkr,
        MaintenanceCostPKR: report.maintenanceCostPkr,
      },
    ]);
    XLSX.utils.book_append_sheet(wb, summaryWs, "Summary");
    const buf = XLSX.write(wb, { type: "buffer", bookType: "xlsx" }) as Buffer;
    return new NextResponse(new Uint8Array(buf), {
      headers: {
        "Content-Type":
          "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "Content-Disposition": `attachment; filename="maliks-report-${from}-to-${to}.xlsx"`,
      },
    });
  }

  if (format === "pdf") {
    const doc = new jsPDF();
    doc.setFontSize(16);
    doc.text("Malik's Rent A Car — Operations & Revenue Report (DEMO)", 14, 18);
    doc.setFontSize(10);
    doc.text(`Range: ${from} to ${to} | City: ${city || "All"} | Category: ${category || "All"}`, 14, 26);
    doc.text(
      `Total Bookings: ${report.totalBookings} | Realized Revenue: PKR ${report.realizedRevenuePkr.toLocaleString()} | Pending: PKR ${report.pendingPipelinePkr.toLocaleString()} | Maintenance: PKR ${report.maintenanceCostPkr.toLocaleString()}`,
      14,
      33
    );
    let y = 44;
    doc.setFontSize(9);
    for (const r of report.rows.slice(0, 35)) {
      if (y > 275) {
        doc.addPage();
        y = 18;
      }
      doc.text(
        `${r.reference} | ${r.status} | ${r.brand} ${r.model} | ${r.city} | PKR ${Number(r.total_pkr || 0).toLocaleString()} | ${r.payment_status}`,
        14,
        y
      );
      y += 7;
    }
    const pdfArrayBuffer = doc.output("arraybuffer");
    return new NextResponse(new Uint8Array(pdfArrayBuffer), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="maliks-report-${from}-to-${to}.pdf"`,
      },
    });
  }

  return NextResponse.json(report);
}
