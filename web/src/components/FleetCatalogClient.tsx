"use client";

import React, { useEffect, useState } from "react";
import {
  Calendar,
  Filter,
  LayoutGrid,
  List,
  Loader2,
  RotateCcw,
  Search,
} from "lucide-react";
import type { FleetVehicleItem } from "@/lib/types";
import { VehicleBookingModal } from "./VehicleBookingModal";
import { VehicleCard } from "./VehicleCard";

interface BranchOption {
  id: string;
  name: string;
  city: string;
}

interface FleetCatalogClientProps {
  initialVehicles: FleetVehicleItem[];
  branches: BranchOption[];
  initialQuery?: {
    q?: string;
    category?: string;
    city?: string;
    driverMode?: string;
    pickupAt?: string;
    returnAt?: string;
  };
}

const CATEGORIES = [
  "All",
  "Economy",
  "Hatchback",
  "Sedan",
  "Premium Sedan",
  "SUV/4x4",
  "7-Seater/Family",
  "Luxury",
  "With Driver",
  "Self-Drive",
];

export function FleetCatalogClient({
  initialVehicles,
  branches,
  initialQuery,
}: FleetCatalogClientProps) {
  const [vehicles, setVehicles] = useState<FleetVehicleItem[]>(initialVehicles);
  const [loading, setLoading] = useState(false);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [visibleCount, setVisibleCount] = useState(20);
  const [selectedVehicle, setSelectedVehicle] =
    useState<FleetVehicleItem | null>(null);

  const [q, setQ] = useState(initialQuery?.q || "");
  const [category, setCategory] = useState(initialQuery?.category || "All");
  const [city, setCity] = useState(initialQuery?.city || "All");
  const [transmission, setTransmission] = useState("All");
  const [fuel, setFuel] = useState("All");
  const [driverMode, setDriverMode] = useState(initialQuery?.driverMode || "All");
  const [seats, setSeats] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [pickupAt, setPickupAt] = useState(
    initialQuery?.pickupAt ? initialQuery.pickupAt.slice(0, 16) : ""
  );
  const [returnAt, setReturnAt] = useState(
    initialQuery?.returnAt ? initialQuery.returnAt.slice(0, 16) : ""
  );
  const [sort, setSort] = useState("featured");

  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (q) params.set("q", q);
        if (category !== "All") params.set("category", category);
        if (city !== "All") params.set("city", city);
        if (transmission !== "All") params.set("transmission", transmission);
        if (fuel !== "All") params.set("fuel", fuel);
        if (driverMode !== "All") params.set("driverMode", driverMode);
        if (seats) params.set("seats", seats);
        if (maxPrice) params.set("maxPrice", maxPrice);
        if (pickupAt && returnAt) {
          params.set("pickupAt", `${pickupAt}:00+05:00`);
          params.set("returnAt", `${returnAt}:00+05:00`);
        }
        params.set("sort", sort);

        const res = await fetch(`/api/fleet?${params.toString()}`, {
          signal: controller.signal,
        });
        if (res.ok) {
          const data = await res.json();
          setVehicles(data.vehicles || []);
        }
      } catch {
        // ignore abort
      } finally {
        setLoading(false);
      }
    }, 180);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [
    q,
    category,
    city,
    transmission,
    fuel,
    driverMode,
    seats,
    maxPrice,
    pickupAt,
    returnAt,
    sort,
  ]);

  function resetFilters() {
    setQ("");
    setCategory("All");
    setCity("All");
    setTransmission("All");
    setFuel("All");
    setDriverMode("All");
    setSeats("");
    setMaxPrice("");
    setPickupAt("");
    setReturnAt("");
    setSort("featured");
  }

  const displayed = vehicles.slice(0, visibleCount);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-28 pb-20 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-2">
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-400/30 text-amber-300 text-xs font-semibold">
            DEMO CATALOG • LIVE SQL AVAILABILITY
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            Full Vehicle Collection
          </h1>
          <p className="text-sm text-[#A1A8B5] max-w-2xl">
            Filter by pickup/return dates, city, body type, transmission, fuel, or chauffeur policy. Availability is verified against active reservations and maintenance blocks.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setViewMode("grid")}
            aria-label="Grid view"
            className={`p-2.5 rounded-xl border ${
              viewMode === "grid"
                ? "bg-[#E50920] border-[#E50920] text-white"
                : "bg-white/5 border-white/10 text-[#A1A8B5]"
            }`}
          >
            <LayoutGrid className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setViewMode("list")}
            aria-label="List view"
            className={`p-2.5 rounded-xl border ${
              viewMode === "list"
                ? "bg-[#E50920] border-[#E50920] text-white"
                : "bg-white/5 border-white/10 text-[#A1A8B5]"
            }`}
          >
            <List className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Category Chips */}
      <div className="flex flex-wrap gap-2">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategory(cat)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition ${
              category === cat
                ? "bg-[#E50920] text-white red-glow"
                : "bg-white/5 hover:bg-white/10 text-[#A1A8B5] hover:text-white border border-white/10"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Filter Panel */}
      <div className="glass-panel rounded-3xl p-5 space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-white flex items-center gap-2">
            <Filter className="w-3.5 h-3.5 text-[#E50920]" /> Filter & Dates
          </span>
          <button
            type="button"
            onClick={resetFilters}
            className="text-xs text-[#A1A8B5] hover:text-white inline-flex items-center gap-1"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Reset
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-[#A1A8B5] absolute left-3.5 top-3" />
            <input
              type="search"
              placeholder="Search brand or model (e.g. Corolla)"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-[#0B0D12] border border-white/15 text-white text-sm focus:border-[#E50920] focus:outline-none"
            />
          </div>

          <select
            value={city}
            onChange={(e) => setCity(e.target.value)}
            aria-label="Filter by city"
            className="px-3.5 py-2.5 rounded-xl bg-[#0B0D12] border border-white/15 text-white text-sm focus:border-[#E50920] focus:outline-none"
          >
            <option value="All">All Cities</option>
            <option value="Lahore">Lahore</option>
            <option value="Islamabad">Islamabad</option>
          </select>

          <div className="flex items-center gap-2 bg-[#0B0D12] border border-white/15 rounded-xl px-3">
            <Calendar className="w-4 h-4 text-[#E50920] shrink-0" />
            <input
              type="datetime-local"
              value={pickupAt}
              onChange={(e) => setPickupAt(e.target.value)}
              aria-label="Pickup date and time"
              className="w-full py-2 bg-transparent text-white text-xs focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-2 bg-[#0B0D12] border border-white/15 rounded-xl px-3">
            <Calendar className="w-4 h-4 text-[#E50920] shrink-0" />
            <input
              type="datetime-local"
              value={returnAt}
              onChange={(e) => setReturnAt(e.target.value)}
              aria-label="Return date and time"
              className="w-full py-2 bg-transparent text-white text-xs focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          <select
            value={driverMode}
            onChange={(e) => setDriverMode(e.target.value)}
            aria-label="Driver mode"
            className="px-3 py-2 rounded-xl bg-[#0B0D12] border border-white/15 text-white text-xs"
          >
            <option value="All">Driver: Any</option>
            <option value="with_driver">With Chauffeur</option>
            <option value="self_drive">Self-Drive</option>
          </select>

          <select
            value={transmission}
            onChange={(e) => setTransmission(e.target.value)}
            aria-label="Transmission"
            className="px-3 py-2 rounded-xl bg-[#0B0D12] border border-white/15 text-white text-xs"
          >
            <option value="All">Transmission: Any</option>
            <option value="Automatic">Automatic</option>
            <option value="Manual">Manual</option>
          </select>

          <select
            value={fuel}
            onChange={(e) => setFuel(e.target.value)}
            aria-label="Fuel type"
            className="px-3 py-2 rounded-xl bg-[#0B0D12] border border-white/15 text-white text-xs"
          >
            <option value="All">Fuel: Any</option>
            <option value="Petrol">Petrol</option>
            <option value="Diesel">Diesel</option>
          </select>

          <select
            value={seats}
            onChange={(e) => setSeats(e.target.value)}
            aria-label="Minimum seats"
            className="px-3 py-2 rounded-xl bg-[#0B0D12] border border-white/15 text-white text-xs"
          >
            <option value="">Seats: Any</option>
            <option value="4">4+ Seats</option>
            <option value="5">5+ Seats</option>
            <option value="7">7+ Seats</option>
          </select>

          <input
            type="number"
            min={0}
            step={1000}
            placeholder="Max Daily PKR"
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            className="px-3 py-2 rounded-xl bg-[#0B0D12] border border-white/15 text-white text-xs"
          />

          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            aria-label="Sort fleet"
            className="px-3 py-2 rounded-xl bg-[#0B0D12] border border-white/15 text-white text-xs"
          >
            <option value="featured">Sort: Featured</option>
            <option value="price_asc">Rate: Low to High</option>
            <option value="price_desc">Rate: High to Low</option>
            <option value="year_desc">Newest Model Year</option>
          </select>
        </div>
      </div>

      {/* Results Header */}
      <div className="flex items-center justify-between text-xs text-[#A1A8B5]">
        <span>
          Showing {displayed.length} of {vehicles.length} vehicles
          {pickupAt && returnAt ? " • Availability checked for selected dates" : ""}
        </span>
        {loading && (
          <span className="inline-flex items-center gap-1.5 text-white">
            <Loader2 className="w-3.5 h-3.5 animate-spin text-[#E50920]" />
            Updating...
          </span>
        )}
      </div>

      {/* Vehicle Grid / List */}
      {displayed.length === 0 ? (
        <div className="glass-card rounded-3xl p-12 text-center space-y-3">
          <p className="text-lg font-bold text-white">No matching vehicles found</p>
          <p className="text-xs text-[#A1A8B5]">
            Try clearing some filters or adjusting your date range.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="px-4 py-2 rounded-xl bg-[#E50920] text-white text-xs font-semibold"
          >
            Reset All Filters
          </button>
        </div>
      ) : (
        <div
          className={
            viewMode === "grid"
              ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
              : "flex flex-col gap-5"
          }
        >
          {displayed.map((v, idx) => (
            <VehicleCard
              key={v.id}
              index={idx}
              vehicle={v}
              viewMode={viewMode}
              onBook={(veh) => setSelectedVehicle(veh)}
            />
          ))}
        </div>
      )}

      {visibleCount < vehicles.length && (
        <div className="text-center pt-4">
          <button
            type="button"
            onClick={() => setVisibleCount((c) => c + 6)}
            className="px-6 py-3 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/15 text-sm font-semibold text-white transition"
          >
            Load More Vehicles ({vehicles.length - visibleCount} remaining)
          </button>
        </div>
      )}

      <VehicleBookingModal
        vehicle={selectedVehicle}
        branches={branches}
        initialPickupAt={pickupAt || undefined}
        initialReturnAt={returnAt || undefined}
        onClose={() => setSelectedVehicle(null)}
      />
    </div>
  );
}
