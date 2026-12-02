"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  Calendar,
  Car,
  CheckCircle2,
  Clock,
  MapPin,
  Printer,
  Shield,
  UserCheck,
} from "lucide-react";
import { formatKarachiDateTime, formatPKR } from "@/lib/config";
import { VehicleImage } from "./VehicleImage";

interface BookingReceiptClientProps {
  data: {
    booking: Record<string, unknown>;
    lineItems: Record<string, unknown>[];
    payment: Record<string, unknown> | null;
    deposit: Record<string, unknown> | null;
    audit: Record<string, unknown>[];
  };
  canCancel: boolean;
}

const STATUS_BADGE: Record<string, string> = {
  requested: "bg-amber-500/15 text-amber-300 border-amber-400/30",
  awaiting_review: "bg-amber-500/15 text-amber-300 border-amber-400/30",
  awaiting_payment: "bg-sky-500/15 text-sky-300 border-sky-400/30",
  confirmed: "bg-emerald-500/15 text-emerald-300 border-emerald-400/30",
  ready_for_pickup: "bg-emerald-500/15 text-emerald-300 border-emerald-400/30",
  active: "bg-sky-500/20 text-sky-200 border-sky-400/40",
  returned: "bg-purple-500/15 text-purple-300 border-purple-400/30",
  completed: "bg-emerald-600/20 text-emerald-200 border-emerald-400/40",
  cancelled: "bg-red-500/15 text-red-300 border-red-400/30",
  no_show: "bg-red-500/15 text-red-300 border-red-400/30",
};

export function BookingReceiptClient({
  data,
  canCancel,
}: BookingReceiptClientProps) {
  const b = data.booking;
  const [status, setStatus] = useState(String(b.status));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleCancel() {
    if (!confirm("Are you sure you want to cancel this booking request?")) return;
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(`/api/bookings/${b.reference}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "cancelled" }),
      });
      const out = await res.json();
      if (!res.ok) throw new Error(out.error || "Unable to cancel booking");
      setStatus("cancelled");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Cancel failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-28 pb-20 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-500/15 text-amber-300 border border-amber-400/30">
              DEMO RESERVATION RECORD
            </span>
            <span
              className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase border ${
                STATUS_BADGE[status] || "bg-white/10 text-white border-white/20"
              }`}
            >
              {status.replace(/_/g, " ")}
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white mt-2 font-mono">
            {String(b.reference)}
          </h1>
          <p className="text-xs text-[#A1A8B5] mt-1">
            Created: {formatKarachiDateTime(String(b.created_at))} (Asia/Karachi)
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => window.print()}
            className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-xs font-semibold text-white inline-flex items-center gap-1.5"
          >
            <Printer className="w-3.5 h-3.5" /> Print Receipt
          </button>
          {canCancel &&
            ["requested", "awaiting_review", "awaiting_payment", "confirmed"].includes(
              status
            ) && (
              <button
                type="button"
                disabled={busy}
                onClick={handleCancel}
                className="px-4 py-2 rounded-xl bg-red-500/15 hover:bg-red-500/25 border border-red-500/30 text-xs font-semibold text-red-300"
              >
                {busy ? "Cancelling..." : "Cancel Booking"}
              </button>
            )}
        </div>
      </div>

      {error && (
        <div className="p-3 rounded-2xl bg-red-500/15 border border-red-500/30 text-xs text-red-200 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4" /> {error}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="glass-card rounded-3xl p-5 space-y-3">
          <h2 className="text-sm font-bold text-white flex items-center gap-2">
            <Car className="w-4 h-4 text-[#E50920]" /> Vehicle & Itinerary
          </h2>
          <div className="flex items-center gap-3.5">
            {Boolean(b.vehicle_image) && (
              <VehicleImage
                src={String(b.vehicle_image)}
                alt={`${String(b.brand)} ${String(b.model)}`}
                aspect="thumb"
                className="w-28 h-18 rounded-2xl border border-white/15 shrink-0"
              />
            )}
            <div>
              <p className="text-base font-bold text-white">
                {String(b.brand)} {String(b.model)} {String(b.variant)}
              </p>
              <p className="text-xs text-[#A1A8B5]">{String(b.color)}</p>
            </div>
          </div>
          <div className="space-y-2 text-xs text-[#A1A8B5]">
            <p className="flex items-center gap-2">
              <Calendar className="w-3.5 h-3.5 text-[#E50920]" />
              Pickup: <strong className="text-white">{formatKarachiDateTime(String(b.pickup_at))}</strong>
            </p>
            <p className="flex items-center gap-2">
              <Calendar className="w-3.5 h-3.5 text-[#E50920]" />
              Return: <strong className="text-white">{formatKarachiDateTime(String(b.return_at))}</strong>
            </p>
            <p className="flex items-center gap-2">
              <MapPin className="w-3.5 h-3.5 text-[#E50920]" />
              Branch: <strong className="text-white">{String(b.pickup_branch_name)}</strong>
            </p>
            <p className="flex items-center gap-2">
              <UserCheck className="w-3.5 h-3.5 text-emerald-400" />
              Mode: <strong className="text-white capitalize">{String(b.driver_mode).replace("_", " ")}</strong>
              {b.driver_name ? ` — Driver: ${String(b.driver_name)}` : ""}
            </p>
          </div>
        </div>

        <div className="glass-card rounded-3xl p-5 space-y-3">
          <h2 className="text-sm font-bold text-white flex items-center gap-2">
            <Shield className="w-4 h-4 text-[#E50920]" /> Charges & Payment Status
          </h2>
          <div className="space-y-2 text-xs">
            {data.lineItems.map((li, i) => (
              <div key={i} className="flex justify-between text-[#A1A8B5]">
                <span>{String(li.label)}</span>
                <span className="text-white font-semibold">
                  {Number(b.is_quote_only) === 1
                    ? "Quote pending"
                    : formatPKR(Number(li.total_pkr))}
                </span>
              </div>
            ))}
            <div className="pt-2 border-t border-white/10 flex justify-between text-sm font-bold text-white">
              <span>Total</span>
              <span>
                {Number(b.is_quote_only) === 1
                  ? "Request quote"
                  : formatPKR(Number(b.total_pkr))}
              </span>
            </div>
            <div className="flex justify-between text-xs text-[#A1A8B5]">
              <span>Security Deposit</span>
              <span className="text-white">
                {formatPKR(Number(b.deposit_pkr))} ({String(data.deposit?.status || "pending")})
              </span>
            </div>
            <div className="flex justify-between text-xs text-[#A1A8B5]">
              <span>Payment Mode</span>
              <span className="text-amber-300 font-semibold">
                Pay on Pickup ({String(data.payment?.status || "pending")})
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Audit Timeline */}
      <div className="glass-card rounded-3xl p-5 space-y-3">
        <h2 className="text-sm font-bold text-white flex items-center gap-2">
          <Clock className="w-4 h-4 text-[#E50920]" /> Status & Activity Timeline
        </h2>
        {data.audit.length === 0 ? (
          <p className="text-xs text-[#A1A8B5]">Reservation logged and awaiting branch review.</p>
        ) : (
          <div className="space-y-2">
            {data.audit.map((ev, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between text-xs px-3 py-2 rounded-xl bg-white/[0.03]"
              >
                <span className="flex items-center gap-2 text-white">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="capitalize font-medium">
                    {String(ev.action).replace(/_/g, " ")}
                  </span>
                </span>
                <span className="text-[#A1A8B5]">
                  {formatKarachiDateTime(String(ev.created_at))}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="flex items-center justify-between text-xs text-[#A1A8B5]">
        <Link href="/fleet" className="text-[#E50920] font-semibold hover:underline">
          ← Browse More Vehicles
        </Link>
        <Link href="/my-bookings" className="hover:text-white">
          Go to My Bookings →
        </Link>
      </div>
    </div>
  );
}
