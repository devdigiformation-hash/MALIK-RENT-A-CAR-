"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Briefcase,
  CalendarOff,
  FileCheck2,
  Fuel,
  Gauge,
  MapPin,
  Settings2,
  ShieldCheck,
  Users,
} from "lucide-react";
import { formatKarachiDateTime, formatPKR } from "@/lib/config";
import type { FleetVehicleItem } from "@/lib/types";
import { VehicleBookingModal } from "./VehicleBookingModal";
import { VehicleCard } from "./VehicleCard";
import { VehicleImage } from "./VehicleImage";

interface BranchOption {
  id: string;
  name: string;
  city: string;
}

interface VehicleDetailClientProps {
  vehicle: FleetVehicleItem;
  blockedWindows: { startAt: string; endAt: string; kind: string }[];
  branches: BranchOption[];
  relatedVehicles?: FleetVehicleItem[];
}

export function VehicleDetailClient({
  vehicle,
  blockedWindows,
  branches,
  relatedVehicles = [],
}: VehicleDetailClientProps) {
  const [activeImg, setActiveImg] = useState(vehicle.primaryImage);
  const [modalVehicle, setModalVehicle] = useState<FleetVehicleItem | null>(null);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-28 pb-20 space-y-12">
      <div className="space-y-8">
        <Link
          href="/fleet"
          className="inline-flex items-center gap-2 text-xs font-semibold text-[#A1A8B5] hover:text-white"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Fleet Collection
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left Gallery & Details */}
          <div className="lg:col-span-7 space-y-5">
            <div className="relative rounded-3xl overflow-hidden border border-white/15 bg-[#0B0D12]">
              <VehicleImage
                src={activeImg}
                alt={`${vehicle.brand} ${vehicle.model} ${vehicle.variant}`}
                aspect="detail"
                priority
              />
              {vehicle.isDemo && (
                <span className="absolute top-4 left-4 px-3 py-1 rounded-full text-xs font-bold bg-black/75 text-amber-300 border border-amber-400/35">
                  DEMO VEHICLE RECORD
                </span>
              )}
            </div>

            {vehicle.gallery.length > 1 && (
              <div className="flex gap-3 overflow-x-auto pb-1">
                {vehicle.gallery.map((g) => (
                  <button
                    key={g.url}
                    type="button"
                    onClick={() => setActiveImg(g.url)}
                    className={`w-28 h-16 rounded-xl overflow-hidden border shrink-0 transition bg-[#0B0D12] ${
                      activeImg === g.url
                        ? "border-[#E50920]"
                        : "border-white/10 opacity-75 hover:opacity-100"
                    }`}
                  >
                    <VehicleImage
                      src={g.url}
                      alt={g.altText}
                      aspect="fill"
                      paddingClass="p-0.5"
                    />
                  </button>
                ))}
              </div>
            )}

            <div className="glass-card rounded-3xl p-6 space-y-4">
              <h2 className="text-lg font-bold text-white">Vehicle Overview</h2>
              <p className="text-sm text-[#A1A8B5] leading-relaxed">
                {vehicle.description}
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2">
                <div className="p-3 rounded-2xl bg-white/[0.03] border border-white/5 text-xs">
                  <span className="text-[#A1A8B5] block">Drivetrain</span>
                  <span className="text-white font-semibold">{vehicle.drivetrain}</span>
                </div>
                <div className="p-3 rounded-2xl bg-white/[0.03] border border-white/5 text-xs">
                  <span className="text-[#A1A8B5] block">Color</span>
                  <span className="text-white font-semibold">{vehicle.color}</span>
                </div>
                <div className="p-3 rounded-2xl bg-white/[0.03] border border-white/5 text-xs">
                  <span className="text-[#A1A8B5] block">Air Conditioning</span>
                  <span className="text-white font-semibold">
                    {vehicle.ac ? "Dual / Cabin AC" : "Standard"}
                  </span>
                </div>
                <div className="p-3 rounded-2xl bg-white/[0.03] border border-white/5 text-xs">
                  <span className="text-[#A1A8B5] block">Daily Mileage</span>
                  <span className="text-white font-semibold">
                    {vehicle.dailyMileageKm} km / day
                  </span>
                </div>
                <div className="p-3 rounded-2xl bg-white/[0.03] border border-white/5 text-xs">
                  <span className="text-[#A1A8B5] block">Extra Distance</span>
                  <span className="text-white font-semibold">
                    PKR {vehicle.extraKmPkr} / km
                  </span>
                </div>
                <div className="p-3 rounded-2xl bg-white/[0.03] border border-white/5 text-xs">
                  <span className="text-[#A1A8B5] block">Insurance Status</span>
                  <span className="text-amber-300 font-semibold">
                    {vehicle.insuranceVerified
                      ? "Verified Policy"
                      : "Pending Owner Verification"}
                  </span>
                </div>
              </div>
            </div>

            <div className="glass-card rounded-3xl p-6 space-y-3">
              <h2 className="text-sm font-bold text-white flex items-center gap-2">
                <FileCheck2 className="w-4 h-4 text-[#E50920]" /> Rental Terms & Eligibility (Draft)
              </h2>
              <ul className="text-xs text-[#A1A8B5] space-y-1.5 list-disc pl-4">
                <li>Minimum rental duration: {vehicle.minimumRentalDays} day(s) in Asia/Karachi local time.</li>
                <li>Fuel, M-Tag motorway tolls, and parking are borne by the renter unless specified.</li>
                <li>Self-drive bookings (where offered) require valid CNIC, driving license verification, and refundable security deposit.</li>
              </ul>
              <div className="flex flex-wrap gap-3 pt-1 text-xs">
                <Link href="/rental-policy" className="text-[#E50920] hover:underline font-medium">
                  Rental Policy →
                </Link>
                <Link href="/cancellation-policy" className="text-[#A1A8B5] hover:text-white">
                  Cancellation Policy →
                </Link>
              </div>
            </div>

            {blockedWindows.length > 0 && (
              <div className="glass-card rounded-3xl p-5 space-y-3 border-amber-400/20">
                <div className="flex items-center gap-2 text-sm font-semibold text-amber-300">
                  <CalendarOff className="w-4 h-4" />
                  <span>Upcoming Reserved / Maintenance Windows</span>
                </div>
                <div className="space-y-2 text-xs text-[#A1A8B5]">
                  {blockedWindows.map((w, i) => (
                    <div
                      key={i}
                      className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-xl bg-white/[0.03]"
                    >
                      <span>
                        {formatKarachiDateTime(w.startAt)} →{" "}
                        {formatKarachiDateTime(w.endAt)}
                      </span>
                      <span className="uppercase text-[10px] font-bold text-amber-300">
                        {w.kind}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right Sticky Rate & Booking Summary */}
          <div className="lg:col-span-5 space-y-5">
            <div className="glass-panel rounded-3xl p-6 space-y-5 sticky top-24">
              <div>
                <p className="text-xs font-semibold uppercase tracking-widest text-[#E50920]">
                  {vehicle.brand} • {vehicle.modelYear} • {vehicle.bodyType}
                </p>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-white mt-1">
                  {vehicle.brand} {vehicle.model} {vehicle.variant}
                </h1>
                <p className="text-xs text-[#A1A8B5] mt-1 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#E50920]" />
                  {vehicle.branchName}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2.5 text-xs text-white">
                <div className="p-3 rounded-2xl bg-white/5 flex items-center gap-2">
                  <Users className="w-4 h-4 text-[#E50920]" /> {vehicle.seats} Seats
                </div>
                <div className="p-3 rounded-2xl bg-white/5 flex items-center gap-2">
                  <Briefcase className="w-4 h-4 text-[#E50920]" /> {vehicle.bags} Bags
                </div>
                <div className="p-3 rounded-2xl bg-white/5 flex items-center gap-2">
                  <Settings2 className="w-4 h-4 text-[#E50920]" />{" "}
                  {vehicle.transmission}
                </div>
                <div className="p-3 rounded-2xl bg-white/5 flex items-center gap-2">
                  <Fuel className="w-4 h-4 text-[#E50920]" /> {vehicle.fuel}
                </div>
              </div>

              {/* Rate Tiers */}
              <div className="space-y-2 pt-2 border-t border-white/10">
                <p className="text-xs font-semibold text-[#A1A8B5] uppercase tracking-wider">
                  Sample Rate Plans ({vehicle.isVerifiedRate ? "Verified" : "DEMO"})
                </p>
                <div className="grid grid-cols-3 gap-2 text-center">
                  <div className="p-3 rounded-2xl bg-[#0B0D12] border border-white/10">
                    <span className="text-[11px] text-[#A1A8B5] block">Daily</span>
                    <span className="text-sm font-bold text-white">
                      {formatPKR(vehicle.dailyPkr)}
                    </span>
                  </div>
                  <div className="p-3 rounded-2xl bg-[#0B0D12] border border-white/10">
                    <span className="text-[11px] text-[#A1A8B5] block">Weekly</span>
                    <span className="text-sm font-bold text-white">
                      {formatPKR(vehicle.weeklyPkr)}
                    </span>
                  </div>
                  <div className="p-3 rounded-2xl bg-[#0B0D12] border border-white/10">
                    <span className="text-[11px] text-[#A1A8B5] block">Monthly</span>
                    <span className="text-sm font-bold text-white">
                      {formatPKR(vehicle.monthlyPkr)}
                    </span>
                  </div>
                </div>
              </div>

              <div className="space-y-2 text-xs text-[#A1A8B5] bg-white/[0.03] p-4 rounded-2xl border border-white/10">
                <div className="flex justify-between">
                  <span className="flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                    Driver Policy
                  </span>
                  <span className="text-white font-semibold capitalize">
                    {vehicle.driverPolicy.replace("_", " ")}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="flex items-center gap-1.5">
                    <Gauge className="w-3.5 h-3.5 text-sky-400" />
                    Security Deposit (Self-Drive)
                  </span>
                  <span className="text-white font-semibold">
                    {formatPKR(vehicle.securityDepositPkr)}
                  </span>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <button
                  type="button"
                  onClick={() => setModalVehicle(vehicle)}
                  className="flex-1 py-3.5 px-5 rounded-2xl bg-[#E50920] hover:bg-[#FF1E36] text-white font-semibold text-sm transition red-glow"
                >
                  {vehicle.dailyPkr === null ? "Request Quote" : "Book This Car"}
                </button>
                <Link
                  href={`/book/${vehicle.id}`}
                  className="py-3.5 px-5 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/15 text-white font-semibold text-sm text-center transition"
                >
                  Full-Page Checkout
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Related Vehicles */}
      {relatedVehicles.length > 0 && (
        <section className="space-y-5 pt-4 border-t border-white/10">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-[#E50920]">
              Similar Options
            </p>
            <h2 className="text-2xl font-extrabold text-white mt-1">
              Related Fleet Vehicles
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {relatedVehicles.map((rv, idx) => (
              <VehicleCard
                key={rv.id}
                index={idx}
                vehicle={rv}
                onBook={(veh) => setModalVehicle(veh)}
              />
            ))}
          </div>
        </section>
      )}

      {modalVehicle && (
        <VehicleBookingModal
          vehicle={modalVehicle}
          branches={branches}
          onClose={() => setModalVehicle(null)}
        />
      )}
    </div>
  );
}
