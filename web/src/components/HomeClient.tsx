"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Building2,
  Calendar,
  ChevronDown,
  FileCheck2,
  KeyRound,
  MapPin,
  Search,
  ShieldCheck,
} from "lucide-react";
import { MotionConfig } from "framer-motion";
import { SITE_CONFIG } from "@/lib/config";
import type { FleetVehicleItem } from "@/lib/types";
import { GlassCard } from "./GlassCard";
import { PinnedStorySection } from "./PinnedStorySection";
import { ScrollSequenceScene } from "./ScrollSequenceScene";
import { VehicleBookingModal } from "./VehicleBookingModal";
import { VehicleCard } from "./VehicleCard";

interface BranchOption {
  id: string;
  name: string;
  city: string;
}

interface HomeClientProps {
  vehicles: FleetVehicleItem[];
  branches: BranchOption[];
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

const PROCESS_STEPS = [
  { step: "01", title: "Search", desc: "Pick city, pickup & return dates in PKT." },
  { step: "02", title: "Select", desc: "Compare real specs, mileage & PKR plans." },
  { step: "03", title: "Availability", desc: "Server verifies non-overlapping dates." },
  { step: "04", title: "Details", desc: "Choose chauffeur or self-drive & add-ons." },
  { step: "05", title: "Confirm", desc: "Receive booking reference & tracking link." },
  { step: "06", title: "Handover", desc: "Joint checklist inspection & key release." },
  { step: "07", title: "Return", desc: "Odometer & fuel check, deposit release." },
];

export function HomeClient({ vehicles, branches }: HomeClientProps) {
  const router = useRouter();
  const [activeCategory, setActiveCategory] = useState("All");
  const [selectedVehicle, setSelectedVehicle] =
    useState<FleetVehicleItem | null>(null);

  const [city, setCity] = useState("Lahore");
  const [driverMode, setDriverMode] = useState("All");
  const [pickupAt, setPickupAt] = useState("");
  const [returnAt, setReturnAt] = useState("");

  const filteredVehicles = useMemo(() => {
    let list = [...vehicles];
    if (activeCategory !== "All") {
      const cat = activeCategory.toLowerCase();
      if (cat === "with driver") {
        list = list.filter(
          (v) => v.driverPolicy === "with_driver" || v.driverPolicy === "both"
        );
      } else if (cat === "self-drive") {
        list = list.filter(
          (v) => v.driverPolicy === "self_drive" || v.driverPolicy === "both"
        );
      } else {
        list = list.filter((v) => v.bodyType.toLowerCase() === cat);
      }
    }
    // Prioritize explicitly featured showcase vehicles (Corolla, BMW, Fortuner, Hilux Revo, Vigo, Land Cruiser)
    list.sort((a, b) => {
      const featDiff = Number(b.isFeatured) - Number(a.isFeatured);
      if (featDiff !== 0) return featDiff;
      const aReal = a.primaryImage.endsWith(".jpg") ? 1 : 0;
      const bReal = b.primaryImage.endsWith(".jpg") ? 1 : 0;
      return bReal - aReal;
    });
    return list.slice(0, 6);
  }, [vehicles, activeCategory]);

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    const params = new URLSearchParams();
    if (city && city !== "All") params.set("city", city);
    if (driverMode !== "All") params.set("driverMode", driverMode);
    if (pickupAt) params.set("pickupAt", `${pickupAt}:00+05:00`);
    if (returnAt) params.set("returnAt", `${returnAt}:00+05:00`);
    router.push(`/fleet?${params.toString()}`);
  }

  return (
    <MotionConfig reducedMotion="user">
    <div className="bg-[#0B0D12]">
      {/* VIDEO 01 — Full-bleed pinned Hero (NO duplicate logo in hero; text placed cleanly at bottom edge away from storefront sign & vehicles) */}
      <section aria-label="Malik’s Rent A Car Storefront Showcase">
        <ScrollSequenceScene
          sequenceDir="/sequences/video-01"
          frameCount={100}
          scrollDistancePx={2100}
          isHero
          className="h-screen min-h-[600px]"
          alt="Malik’s Rent A Car Lahore storefront with parked sedans, SUV, and pickup truck"
          renderContent={(progress, currentFrame) => (
            <>
              {/* Subtle bottom gradient scrim ONLY — leaves storefront sign and parked vehicles crystal clear */}
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-56 bg-gradient-to-t from-[#0B0D12] via-[#0B0D12]/75 to-transparent" />

              <div className="absolute inset-x-0 bottom-5 sm:bottom-8 px-4 sm:px-8">
                <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-end justify-between gap-4 md:pr-44">
                  <div className="glass-panel rounded-2xl px-5 py-4 max-w-xl">
                    <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-widest text-[#FF6B7A]">
                      <span>Lahore Fleet • Portfolio Demo</span>
                      <span className="text-white/30">•</span>
                      <span>Frame {currentFrame}/100</span>
                    </div>
                    <h1 className="text-xl sm:text-3xl font-extrabold text-white tracking-tight mt-1">
                      Drive Your Way.{" "}
                      <span className="text-[#E50920]">Rent with Confidence.</span>
                    </h1>
                    <p className="text-xs sm:text-sm text-[#A1A8B5] mt-1">
                      Right-hand-drive Pakistani sedans, crossovers, and 4×4 SUVs with server-verified date availability.
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <Link
                      href="/fleet"
                      className="px-5 py-3 rounded-2xl bg-[#E50920] hover:bg-[#FF1E36] text-white text-sm font-semibold transition red-glow inline-flex items-center gap-2"
                    >
                      Explore Fleet
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                    <a
                      href="#quick-search"
                      className="glass-panel px-4 py-3 rounded-2xl text-xs font-medium text-white/90 hover:text-white inline-flex items-center gap-1.5"
                    >
                      <span>Scroll</span>
                      <ChevronDown
                        className={`w-4 h-4 transition-transform ${
                          progress > 0.9 ? "rotate-180" : "animate-bounce"
                        }`}
                      />
                    </a>
                  </div>
                </div>
              </div>
            </>
          )}
        />
      </section>

      {/* Quick Booking Search Bar */}
      <section
        id="quick-search"
        className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 -mt-4 pt-12 pb-8"
      >
        <form
          onSubmit={handleSearchSubmit}
          className="glass-panel rounded-3xl p-4 sm:p-6 shadow-2xl grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3 items-end"
        >
          <label className="block space-y-1.5 text-xs">
            <span className="text-[#A1A8B5] font-medium flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-[#E50920]" /> City
            </span>
            <select
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B0D12] border border-white/15 text-white text-sm focus:border-[#E50920] focus:outline-none"
            >
              <option value="Lahore">Lahore (Demo Branch)</option>
              <option value="Islamabad">Islamabad (Intercity Demo)</option>
              <option value="All">All Cities</option>
            </select>
          </label>

          <label className="block space-y-1.5 text-xs">
            <span className="text-[#A1A8B5] font-medium flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-[#E50920]" /> Pickup (PKT)
            </span>
            <input
              type="datetime-local"
              value={pickupAt}
              onChange={(e) => setPickupAt(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B0D12] border border-white/15 text-white text-sm focus:border-[#E50920] focus:outline-none"
            />
          </label>

          <label className="block space-y-1.5 text-xs">
            <span className="text-[#A1A8B5] font-medium flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-[#E50920]" /> Return (PKT)
            </span>
            <input
              type="datetime-local"
              value={returnAt}
              onChange={(e) => setReturnAt(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B0D12] border border-white/15 text-white text-sm focus:border-[#E50920] focus:outline-none"
            />
          </label>

          <label className="block space-y-1.5 text-xs">
            <span className="text-[#A1A8B5] font-medium">Service Mode</span>
            <select
              value={driverMode}
              onChange={(e) => setDriverMode(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B0D12] border border-white/15 text-white text-sm focus:border-[#E50920] focus:outline-none"
            >
              <option value="All">Any (Chauffeur / Self-Drive)</option>
              <option value="with_driver">With Chauffeur</option>
              <option value="self_drive">Self-Drive</option>
            </select>
          </label>

          <button
            type="submit"
            className="w-full py-3 px-5 rounded-xl bg-[#E50920] hover:bg-[#FF1E36] text-white font-semibold text-sm transition red-glow flex items-center justify-center gap-2"
          >
            <Search className="w-4 h-4" />
            Check Availability
          </button>
        </form>

        {/* Morphic Glass Highlights Bento with ambient liquid-glass orbs */}
        <div className="relative mt-6">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-12 -left-10 w-64 h-64 rounded-full bg-[#E50920]/15 blur-3xl ambient-orb"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-10 right-4 w-72 h-72 rounded-full bg-slate-300/10 blur-3xl ambient-orb"
          />
          <div className="relative grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              {
                tag: "DHA & Lahore",
                title: "Showroom & City Delivery",
                desc: "Curated sedans, crossovers, and 4×4s positioned for DHA, Gulberg, and airport pickups.",
              },
              {
                tag: "Chauffeur & Self-Drive",
                title: "Flexible Driver Policy",
                desc: "Filter effortlessly between uniformed male chauffeurs and verified self-drive units.",
              },
              {
                tag: "Server-Verified",
                title: "Zero Double-Booking",
                desc: "Transactional SQL overlap locking protects every confirmed date window.",
              },
              {
                tag: "PKR Transparency",
                title: "Itemized Rate Plans",
                desc: "Daily, weekly, and monthly PKR tariffs calculated upfront with clear mileage limits.",
              },
            ].map((card, idx) => (
              <GlassCard
                key={card.title}
                index={idx}
                className="rounded-3xl p-5 space-y-2"
              >
                <span className="glass-chip inline-block self-start px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider text-[#FF6B7A]">
                  {card.tag}
                </span>
                <h3 className="text-sm font-bold text-white mt-2">{card.title}</h3>
                <p className="text-xs text-[#A1A8B5] leading-relaxed mt-1">
                  {card.desc}
                </p>
              </GlassCard>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Fleet Discovery + Category Chips */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12 space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-400/25 text-amber-300 text-xs font-semibold">
              DEMO FLEET CATALOG • SAMPLE PKR RATES
            </span>
            <h2 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
              Pakistan-Ready Vehicle Collection
            </h2>
            <p className="text-sm text-[#A1A8B5] max-w-2xl">
              Every listing reads directly from our shared SQL database. Sample fleet models and rates are labeled DEMO until owner verification.
            </p>
          </div>
          <Link
            href="/fleet"
            className="self-start md:self-auto inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-sm font-semibold text-white transition"
          >
            View All {vehicles.length} Vehicles
            <ArrowRight className="w-4 h-4 text-[#E50920]" />
          </Link>
        </div>

        {/* Category Chips */}
        <div
          className="flex flex-wrap gap-2"
          role="tablist"
          aria-label="Vehicle category filter"
        >
          {CATEGORIES.map((cat) => {
            const active = activeCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveCategory(cat)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition ${
                  active
                    ? "bg-[#E50920] text-white red-glow"
                    : "bg-white/5 hover:bg-white/10 text-[#A1A8B5] hover:text-white border border-white/10"
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {filteredVehicles.length === 0 ? (
          <div className="glass-card rounded-3xl p-10 text-center space-y-3">
            <p className="text-white font-semibold">
              No featured vehicles match “{activeCategory}” on this quick tab.
            </p>
            <Link
              href={`/fleet?category=${encodeURIComponent(activeCategory)}`}
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#E50920] hover:underline"
            >
              Browse full catalog for {activeCategory}
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredVehicles.map((v, idx) => (
              <VehicleCard
                key={v.id}
                index={idx}
                priorityImage
                vehicle={v}
                onBook={(veh) => setSelectedVehicle(veh)}
              />
            ))}
          </div>
        )}
      </section>

      {/* VIDEO 02 — Pinned Zigzag Office Consultation Story (Media Left, Text Right) */}
      <PinnedStorySection
        sequenceDir="/sequences/video-02"
        mediaSide="left"
        scrollDistancePx={1850}
        alt="Malik’s Rent A Car representative consulting with a customer at the Lahore desk regarding Toyota Corolla rental options"
        eyebrow="Step 02 • Personal Consultation"
        title="Choose your car and confirm your dates"
        subtitle="Review exact vehicle trims, daily or monthly PKR plans, mileage limits, and driver eligibility in clear plain English before you reserve—whether online or at our Lahore desk."
        bullets={[
          {
            label: "Server-Verified Date Availability",
            detail:
              "Overlapping bookings and scheduled maintenance blocks are checked atomically before any reservation is accepted.",
          },
          {
            label: "Transparent PKR Line Items",
            detail:
              "Base rate, chauffeur fee, delivery, and refundable security deposit are calculated on the backend—zero surprise charges.",
          },
          {
            label: "Chauffeur or Self-Drive Filters",
            detail:
              "Pick professional uniformed drivers for corporate & intercity travel, or verified self-drive on eligible sedans and hatchbacks.",
          },
        ]}
        ctaLabel="Compare Fleet & Rates"
        ctaHref="/fleet"
      />

      {/* VIDEO 03 — Pinned Zigzag Key Handover & Departure Story (Text Left, Media Right) */}
      <PinnedStorySection
        sequenceDir="/sequences/video-03"
        mediaSide="right"
        scrollDistancePx={1850}
        alt="Malik’s representative handing Toyota Corolla keys to the customer before right-hand-drive departure"
        eyebrow="Step 03 • Verified Handover"
        title="Collect your keys and drive"
        subtitle="Walk around your assigned vehicle with our staff, confirm odometer and fuel readings on the inspection log, collect your keys, and depart confidently across Lahore and Pakistan."
        bullets={[
          {
            label: "Documented Pre-Rental Checklist",
            detail:
              "Odometer km, fuel level, exterior condition, and deposit status are logged against your booking reference.",
          },
          {
            label: "Live Tracking & Customer Portal",
            detail:
              "Track approval, driver assignment, and pickup readiness anytime using your reference token or My Bookings.",
          },
          {
            label: "Unified Operations Dashboard",
            detail:
              "Status updates made by branch staff reflect immediately across the web portal and Android companion app.",
          },
        ]}
        ctaLabel="See How It Works"
        ctaHref="/how-it-works"
      />

      {/* Transparent 7-Step Process Bento */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16 space-y-8">
        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#E50920]">
            End-to-End Workflow
          </p>
          <h2 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
            Seven clear steps from search to return
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-3">
          {PROCESS_STEPS.map((s, idx) => (
            <GlassCard
              key={s.step}
              index={idx}
              className="rounded-2xl p-4"
            >
              <div className="flex flex-col justify-between gap-3 h-full">
                <span className="font-mono text-xs font-bold text-[#E50920]">
                  {s.step}
                </span>
                <div>
                  <h3 className="text-sm font-bold text-white">{s.title}</h3>
                  <p className="text-xs text-[#A1A8B5] mt-1 leading-relaxed">
                    {s.desc}
                  </p>
                </div>
              </div>
            </GlassCard>
          ))}
        </div>
      </section>

      {/* Policies Summary + Corporate & Branch Verification Bento */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-20">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <GlassCard index={0} className="rounded-3xl p-6">
            <div className="space-y-4">
              <div className="w-10 h-10 rounded-2xl bg-[#E50920]/15 border border-[#E50920]/30 flex items-center justify-center text-[#E50920]">
                <FileCheck2 className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold text-white">
                Clear Rental & Deposit Terms
              </h3>
              <p className="text-xs text-[#A1A8B5] leading-relaxed">
                Daily mileage allowances, extra-km rates, fuel return expectations, and CNIC/license requirements are presented upfront prior to confirmation. Policy documents are draft templates pending owner legal review.
              </p>
              <Link
                href="/rental-policy"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#E50920] hover:underline"
              >
                Review Rental Policy <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </GlassCard>

          <GlassCard index={1} className="rounded-3xl p-6">
            <div className="space-y-4">
              <div className="w-10 h-10 rounded-2xl bg-white/5 border border-white/15 flex items-center justify-center text-white">
                <Building2 className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold text-white">
                Corporate & Multi-Car Fleet Quotes
              </h3>
              <p className="text-xs text-[#A1A8B5] leading-relaxed">
                Need multiple sedans, Hilux Revo escort units, or monthly executive leasing in Lahore or Islamabad? Submit a tailored multi-car quote directly to our operations inbox.
              </p>
              <Link
                href="/contact?type=fleet_quote"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#E50920] hover:underline"
              >
                Request Fleet Quote <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </GlassCard>

          <GlassCard index={2} className="rounded-3xl p-6 border-amber-400/20">
            <div className="space-y-4">
              <div className="w-10 h-10 rounded-2xl bg-amber-500/15 border border-amber-400/30 flex items-center justify-center text-amber-300">
                <KeyRound className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold text-white">
                Branch & Verification Notice
              </h3>
              <p className="text-xs text-[#A1A8B5] leading-relaxed">
                <strong className="text-white">{SITE_CONFIG.demoAddress}</strong> —{" "}
                <span className="text-amber-300">{SITE_CONFIG.demoAddressNotice}</span>.{" "}
                WhatsApp and email dispatch remain in safe demonstration mode until business credentials are verified.
              </p>
              <div className="flex items-center gap-2 text-xs text-emerald-300">
                <ShieldCheck className="w-4 h-4 shrink-0" />
                <span>Honest demo labeling enforced across all records</span>
              </div>
            </div>
          </GlassCard>
        </div>
      </section>

      <VehicleBookingModal
        vehicle={selectedVehicle}
        branches={branches}
        onClose={() => setSelectedVehicle(null)}
      />
    </div>
    </MotionConfig>
  );
}
