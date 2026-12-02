"use client";

import React from "react";
import Link from "next/link";
import {
  Briefcase,
  Fuel,
  Gauge,
  MapPin,
  Settings2,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import { formatPKR } from "@/lib/config";
import type { FleetVehicleItem } from "@/lib/types";
import { GlassCard } from "./GlassCard";

interface VehicleCardProps {
  vehicle: FleetVehicleItem;
  onBook: (vehicle: FleetVehicleItem) => void;
  viewMode?: "grid" | "list";
  index?: number;
}

export function VehicleCard({
  vehicle,
  onBook,
  viewMode = "grid",
  index = 0,
}: VehicleCardProps) {
  const driverLabel =
    vehicle.driverPolicy === "both"
      ? "Chauffeur or Self-Drive"
      : vehicle.driverPolicy === "with_driver"
        ? "With Chauffeur Only"
        : "Self-Drive";

  return (
    <GlassCard
      asArticle
      index={index}
      className={`group rounded-3xl flex ${
        viewMode === "list" ? "flex-col md:flex-row" : "flex-col"
      }`}
    >
      <div
        className={`flex flex-1 ${
          viewMode === "list" ? "flex-col md:flex-row" : "flex-col"
        }`}
      >
        {/* Real Vehicle Photo with Solo Spotlight Vignette & Glass Overlay */}
        <div
          className={`relative bg-[#0E1118] overflow-hidden ${
            viewMode === "list"
              ? "md:w-84 shrink-0 aspect-video md:aspect-auto"
              : "aspect-[16/10]"
          }`}
        >
          <img
            src={vehicle.primaryImage}
            alt={`${vehicle.brand} ${vehicle.model} ${vehicle.variant}`}
            className="w-full h-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.06]"
            loading="lazy"
          />
          {/* Spotlight radial & bottom edge vignette focusing on target vehicle */}
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_48%,rgba(11,13,18,0.86)_100%)]" />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#0D1119] via-[#0D1119]/60 to-transparent" />

          <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
            {vehicle.isDemo && (
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-black/70 text-amber-300 border border-amber-400/40 backdrop-blur-md">
                Demo
              </span>
            )}
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-black/65 text-white/95 border border-white/15 backdrop-blur-md">
              {vehicle.bodyType}
            </span>
          </div>

          {/* Floating Glass Price Pill on Photo */}
          <div className="absolute bottom-3 right-3 px-3.5 py-1.5 rounded-2xl glass-panel text-right transition-transform duration-300 group-hover:-translate-y-0.5">
            {vehicle.dailyPkr !== null ? (
              <div className="flex items-baseline gap-1">
                <span className="text-sm font-extrabold text-white">
                  {formatPKR(vehicle.dailyPkr)}
                </span>
                <span className="text-[10px] text-[#A1A8B5]">/day</span>
              </div>
            ) : (
              <span className="text-xs font-bold text-amber-300 inline-flex items-center gap-1">
                <Sparkles className="w-3 h-3" /> Request quote
              </span>
            )}
          </div>

          {vehicle.availableForDates === false && (
            <div className="absolute inset-0 bg-black/70 backdrop-blur-[2px] flex items-center justify-center p-4 text-center">
              <span className="px-3 py-1.5 rounded-xl bg-red-950/90 border border-[#E50920]/50 text-xs font-semibold text-red-200">
                {vehicle.unavailableReason || "Unavailable for selected dates"}
              </span>
            </div>
          )}
        </div>

        {/* Body */}
        <div className="p-5 flex-1 flex flex-col justify-between gap-4">
          <div className="space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#E50920]">
                  {vehicle.brand} • {vehicle.modelYear} • {vehicle.color}
                </p>
                <h3 className="text-lg font-bold text-white leading-snug">
                  {vehicle.brand} {vehicle.model}{" "}
                  <span className="text-[#A1A8B5] font-medium text-sm">
                    {vehicle.variant}
                  </span>
                </h3>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs text-[#C7CDD8]">
              <div className="glass-chip flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl">
                <Users className="w-3.5 h-3.5 text-[#E50920]" />
                <span>{vehicle.seats} Seats</span>
              </div>
              <div className="glass-chip flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl">
                <Briefcase className="w-3.5 h-3.5 text-[#E50920]" />
                <span>{vehicle.bags} Bags</span>
              </div>
              <div className="glass-chip flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl">
                <Settings2 className="w-3.5 h-3.5 text-[#E50920]" />
                <span>{vehicle.transmission}</span>
              </div>
              <div className="glass-chip flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl">
                <Fuel className="w-3.5 h-3.5 text-[#E50920]" />
                <span>{vehicle.fuel}</span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-[11px] text-[#A1A8B5]">
              <span className="glass-chip inline-flex items-center gap-1 px-2.5 py-1 rounded-full">
                <MapPin className="w-3 h-3 text-[#E50920]" />
                {vehicle.city}
              </span>
              <span className="glass-chip inline-flex items-center gap-1 px-2.5 py-1 rounded-full">
                <ShieldCheck className="w-3 h-3 text-emerald-400" />
                {driverLabel}
              </span>
              <span className="glass-chip inline-flex items-center gap-1 px-2.5 py-1 rounded-full">
                <Gauge className="w-3 h-3 text-sky-400" />
                {vehicle.dailyMileageKm} km/day
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 pt-3 border-t border-white/10">
            <Link
              href={`/fleet/${vehicle.slug}`}
              className="flex-1 py-2.5 px-4 rounded-xl glass-chip hover:bg-white/15 text-center text-xs sm:text-sm font-semibold text-white transition"
            >
              View Details
            </Link>
            <button
              type="button"
              onClick={() => onBook(vehicle)}
              disabled={vehicle.availableForDates === false}
              className="flex-1 py-2.5 px-4 rounded-xl bg-[#E50920] hover:bg-[#FF1E36] disabled:opacity-45 disabled:cursor-not-allowed text-white text-xs sm:text-sm font-semibold transition red-glow"
            >
              {vehicle.dailyPkr === null ? "Request Quote" : "Book This Car"}
            </button>
          </div>
        </div>
      </div>
    </GlassCard>
  );
}
