"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  Loader2,
  MapPin,
  Shield,
  X,
} from "lucide-react";
import { formatPKR } from "@/lib/config";
import type { DriverMode, FleetVehicleItem, PriceQuote } from "@/lib/types";
import { VehicleImage } from "./VehicleImage";

interface BranchOption {
  id: string;
  name: string;
  city: string;
}

interface VehicleBookingModalProps {
  vehicle: FleetVehicleItem | null;
  branches: BranchOption[];
  initialPickupAt?: string;
  initialReturnAt?: string;
  onClose: () => void;
}

function defaultDateOffset(daysAhead: number, hour = 10): string {
  const d = new Date(Date.now() + daysAhead * 86_400_000);
  d.setHours(hour, 0, 0, 0);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:00`;
}

export function VehicleBookingModal({
  vehicle,
  branches,
  initialPickupAt,
  initialReturnAt,
  onClose,
}: VehicleBookingModalProps) {
  const router = useRouter();
  const [pickupAt, setPickupAt] = useState(
    initialPickupAt || defaultDateOffset(2, 10)
  );
  const [returnAt, setReturnAt] = useState(
    initialReturnAt || defaultDateOffset(4, 10)
  );
  const [pickupBranchId, setPickupBranchId] = useState(
    vehicle?.branchId || branches[0]?.id || "br-lahore-bedian"
  );
  const [returnBranchId, setReturnBranchId] = useState(
    vehicle?.branchId || branches[0]?.id || "br-lahore-bedian"
  );
  const [driverMode, setDriverMode] = useState<DriverMode>(
    vehicle?.driverPolicy === "self_drive" ? "self_drive" : "with_driver"
  );
  const [deliveryRequired, setDeliveryRequired] = useState(false);

  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [cnicLast4, setCnicLast4] = useState("");
  const [notes, setNotes] = useState("");
  const [acceptTerms, setAcceptTerms] = useState(true);

  const [quote, setQuote] = useState<PriceQuote | null>(null);
  const [quoting, setQuoting] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!vehicle) return;
    setPickupBranchId(vehicle.branchId);
    setReturnBranchId(vehicle.branchId);
    setDriverMode(
      vehicle.driverPolicy === "self_drive" ? "self_drive" : "with_driver"
    );
  }, [vehicle]);

  useEffect(() => {
    if (!vehicle) return;
    let active = true;
    setQuoting(true);
    setError(null);

    fetch("/api/bookings/quote", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        vehicleId: vehicle.id,
        pickupAt: `${pickupAt}:00+05:00`,
        returnAt: `${returnAt}:00+05:00`,
        driverMode,
        deliveryRequired,
      }),
    })
      .then(async (r) => {
        const data = await r.json();
        if (!r.ok) throw new Error(data.error || "Unable to compute quote");
        return data;
      })
      .then((d) => {
        if (active) setQuote(d.quote);
      })
      .catch((err) => {
        if (active) {
          setQuote(null);
          setError(err instanceof Error ? err.message : "Quote error");
        }
      })
      .finally(() => {
        if (active) setQuoting(false);
      });

    return () => {
      active = false;
    };
  }, [vehicle, pickupAt, returnAt, driverMode, deliveryRequired]);

  if (!vehicle) return null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!vehicle) return;
    if (!acceptTerms) {
      setError("Please review and accept the demo rental terms.");
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          vehicleId: vehicle.id,
          pickupBranchId,
          returnBranchId,
          pickupAt: `${pickupAt}:00+05:00`,
          returnAt: `${returnAt}:00+05:00`,
          driverMode,
          deliveryRequired,
          customerName,
          customerPhone,
          customerEmail,
          cnicLast4: cnicLast4 || undefined,
          notes,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Booking submission failed.");
      }
      onClose();
      router.push(
        `/booking/${data.reference}?token=${encodeURIComponent(data.trackingToken)}`
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to submit booking.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-black/80 backdrop-blur-sm p-0 md:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={`Book ${vehicle.brand} ${vehicle.model}`}
    >
      <div className="w-full md:max-w-4xl max-h-[92vh] overflow-y-auto bg-[#12151C] border border-white/15 rounded-t-3xl md:rounded-3xl shadow-2xl">
        {/* Header */}
        <div className="sticky top-0 z-10 bg-[#12151C]/95 backdrop-blur-md border-b border-white/10 px-5 sm:px-7 py-4 flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/15 text-amber-300 border border-amber-400/30 uppercase">
                Demo Reservation
              </span>
              <span className="text-xs text-[#A1A8B5]">Asia/Karachi (PKT)</span>
            </div>
            <h2 className="text-lg sm:text-xl font-bold text-white mt-0.5">
              {vehicle.brand} {vehicle.model} {vehicle.variant} ({vehicle.modelYear})
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-white"
            aria-label="Close booking dialog"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          className="p-5 sm:p-7 grid grid-cols-1 lg:grid-cols-12 gap-6"
        >
          {/* Left Form */}
          <div className="lg:col-span-7 space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="block space-y-1.5 text-xs">
                <span className="text-[#A1A8B5] font-medium flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-[#E50920]" /> Pickup Date & Time
                </span>
                <input
                  type="datetime-local"
                  value={pickupAt}
                  onChange={(e) => setPickupAt(e.target.value)}
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B0D12] border border-white/15 text-white text-sm focus:border-[#E50920] focus:outline-none"
                />
              </label>

              <label className="block space-y-1.5 text-xs">
                <span className="text-[#A1A8B5] font-medium flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-[#E50920]" /> Return Date & Time
                </span>
                <input
                  type="datetime-local"
                  value={returnAt}
                  onChange={(e) => setReturnAt(e.target.value)}
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B0D12] border border-white/15 text-white text-sm focus:border-[#E50920] focus:outline-none"
                />
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="block space-y-1.5 text-xs">
                <span className="text-[#A1A8B5] font-medium flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#E50920]" /> Pickup Branch
                </span>
                <select
                  value={pickupBranchId}
                  onChange={(e) => setPickupBranchId(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B0D12] border border-white/15 text-white text-sm focus:border-[#E50920] focus:outline-none"
                >
                  {branches.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block space-y-1.5 text-xs">
                <span className="text-[#A1A8B5] font-medium flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#E50920]" /> Return Branch
                </span>
                <select
                  value={returnBranchId}
                  onChange={(e) => setReturnBranchId(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B0D12] border border-white/15 text-white text-sm focus:border-[#E50920] focus:outline-none"
                >
                  {branches.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            {/* Driver Option */}
            <div className="space-y-2">
              <span className="text-xs text-[#A1A8B5] font-medium block">
                Driver Preference
              </span>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  disabled={vehicle.driverPolicy === "self_drive"}
                  onClick={() => setDriverMode("with_driver")}
                  className={`p-3 rounded-2xl border text-left transition ${
                    driverMode === "with_driver"
                      ? "border-[#E50920] bg-[#E50920]/15 text-white"
                      : "border-white/10 bg-white/[0.03] text-[#A1A8B5]"
                  } disabled:opacity-40`}
                >
                  <p className="text-sm font-semibold">With Chauffeur</p>
                  <p className="text-[11px] opacity-80">
                    +{formatPKR(vehicle.driverDailyPkr)}/day
                  </p>
                </button>
                <button
                  type="button"
                  disabled={vehicle.driverPolicy === "with_driver"}
                  onClick={() => setDriverMode("self_drive")}
                  className={`p-3 rounded-2xl border text-left transition ${
                    driverMode === "self_drive"
                      ? "border-[#E50920] bg-[#E50920]/15 text-white"
                      : "border-white/10 bg-white/[0.03] text-[#A1A8B5]"
                  } disabled:opacity-40`}
                >
                  <p className="text-sm font-semibold">Self-Drive</p>
                  <p className="text-[11px] opacity-80">
                    {vehicle.driverPolicy === "with_driver"
                      ? "Chauffeur only for this model"
                      : "CNIC & valid license check"}
                  </p>
                </button>
              </div>
            </div>

            <label className="flex items-center gap-2.5 text-xs text-white/90 cursor-pointer">
              <input
                type="checkbox"
                checked={deliveryRequired}
                onChange={(e) => setDeliveryRequired(e.target.checked)}
                className="accent-[#E50920] w-4 h-4"
              />
              <span>Add Lahore City Doorstep Delivery (+PKR 2,000 demo fee)</span>
            </label>

            {/* Customer Details */}
            <div className="pt-3 border-t border-white/10 space-y-3">
              <p className="text-sm font-semibold text-white">Customer Information</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  placeholder="Full Name *"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="px-3.5 py-2.5 rounded-xl bg-[#0B0D12] border border-white/15 text-white text-sm focus:border-[#E50920] focus:outline-none"
                />
                <input
                  type="tel"
                  required
                  placeholder="Mobile / WhatsApp (e.g. 03XX-XXXXXXX) *"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  className="px-3.5 py-2.5 rounded-xl bg-[#0B0D12] border border-white/15 text-white text-sm focus:border-[#E50920] focus:outline-none"
                />
                <input
                  type="email"
                  placeholder="Email (optional)"
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  className="px-3.5 py-2.5 rounded-xl bg-[#0B0D12] border border-white/15 text-white text-sm focus:border-[#E50920] focus:outline-none"
                />
                <input
                  type="text"
                  maxLength={4}
                  placeholder="CNIC Last 4 digits (optional)"
                  value={cnicLast4}
                  onChange={(e) => setCnicLast4(e.target.value.replace(/\D/g, ""))}
                  className="px-3.5 py-2.5 rounded-xl bg-[#0B0D12] border border-white/15 text-white text-sm focus:border-[#E50920] focus:outline-none"
                />
              </div>
              <textarea
                rows={2}
                placeholder="Itinerary notes, flight number, or pickup instructions..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B0D12] border border-white/15 text-white text-sm focus:border-[#E50920] focus:outline-none"
              />
            </div>

            <label className="flex items-start gap-2.5 text-xs text-[#A1A8B5] cursor-pointer">
              <input
                type="checkbox"
                checked={acceptTerms}
                onChange={(e) => setAcceptTerms(e.target.checked)}
                className="accent-[#E50920] w-4 h-4 mt-0.5"
              />
              <span>
                I understand this is a demonstration booking workflow; payment is Pay-on-Pickup / Request-Review and requires branch confirmation.
              </span>
            </label>
          </div>

          {/* Right Quote Summary */}
          <div className="lg:col-span-5">
            <div className="glass-card rounded-2xl p-5 space-y-4 sticky top-20">
              <div className="flex items-center gap-3">
                <VehicleImage
                  src={vehicle.primaryImage}
                  alt={`${vehicle.brand} ${vehicle.model}`}
                  aspect="thumb"
                  className="w-24 h-16 rounded-xl border border-white/10 shrink-0"
                />
                <div>
                  <p className="text-sm font-bold text-white">
                    {vehicle.brand} {vehicle.model}
                  </p>
                  <p className="text-xs text-[#A1A8B5]">
                    {vehicle.dailyMileageKm} km/day allowance • Extra PKR{" "}
                    {vehicle.extraKmPkr}/km
                  </p>
                </div>
              </div>

              {quoting ? (
                <div className="py-8 flex items-center justify-center gap-2 text-xs text-[#A1A8B5]">
                  <Loader2 className="w-4 h-4 animate-spin text-[#E50920]" />
                  Calculating live availability & server quote...
                </div>
              ) : quote ? (
                <div className="space-y-3">
                  <div
                    className={`px-3 py-2 rounded-xl text-xs font-medium flex items-center gap-2 ${
                      quote.available
                        ? "bg-emerald-500/15 text-emerald-300 border border-emerald-500/30"
                        : "bg-red-500/15 text-red-300 border border-red-500/30"
                    }`}
                  >
                    {quote.available ? (
                      <>
                        <CheckCircle2 className="w-4 h-4 shrink-0" />
                        <span>Available for {quote.rentalDays} day(s)</span>
                      </>
                    ) : (
                      <>
                        <AlertCircle className="w-4 h-4 shrink-0" />
                        <span>{quote.conflictReason || "Dates unavailable"}</span>
                      </>
                    )}
                  </div>

                  <div className="space-y-2 pt-2 border-t border-white/10 text-xs">
                    {quote.lineItems.map((item, idx) => (
                      <div key={idx} className="flex justify-between gap-2">
                        <span className="text-[#A1A8B5]">{item.label}</span>
                        <span className="text-white font-semibold">
                          {quote.isQuoteOnly ? "Quote" : formatPKR(item.totalPkr)}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="pt-3 border-t border-white/10 flex items-baseline justify-between">
                    <span className="text-sm font-semibold text-white">
                      {quote.isQuoteOnly ? "Estimated Total" : "Total Rental"}
                    </span>
                    <span className="text-xl font-extrabold text-white">
                      {quote.isQuoteOnly ? "Request quote" : formatPKR(quote.totalPkr)}
                    </span>
                  </div>

                  {!quote.isQuoteOnly && (
                    <div className="flex items-center justify-between text-xs text-[#A1A8B5] bg-white/[0.03] px-3 py-2 rounded-xl">
                      <span className="flex items-center gap-1.5">
                        <Shield className="w-3.5 h-3.5 text-[#E50920]" />
                        Refundable Deposit
                      </span>
                      <span className="text-white font-semibold">
                        {formatPKR(quote.depositPkr)}
                      </span>
                    </div>
                  )}
                </div>
              ) : null}

              {error && (
                <div className="p-3 rounded-xl bg-red-500/15 border border-red-500/30 text-xs text-red-200 flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting || quoting || (quote !== null && !quote.available)}
                className="w-full py-3.5 px-5 rounded-2xl bg-[#E50920] hover:bg-[#FF1E36] disabled:opacity-45 text-white font-semibold text-sm transition red-glow flex items-center justify-center gap-2"
              >
                {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                {quote?.isQuoteOnly
                  ? "Submit Quote Request"
                  : "Submit Booking Request"}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
