import Link from "next/link";
import { ArrowRight, CheckCircle2 } from "lucide-react";

const STEPS = [
  {
    num: "01",
    title: "Search by City & Dates",
    detail: "Choose Lahore or Islamabad pickup/return dates and times in Pakistan Standard Time (Asia/Karachi).",
  },
  {
    num: "02",
    title: "Select Vehicle & Driver Mode",
    detail: "Filter by body type, seats, transmission, fuel, and choose With Chauffeur or eligible Self-Drive.",
  },
  {
    num: "03",
    title: "Live Availability Verification",
    detail: "Our backend runs overlap checks against confirmed reservations and scheduled maintenance blocks.",
  },
  {
    num: "04",
    title: "Enter Customer & Option Details",
    detail: "Review base rate, driver fee, delivery option, mileage allowance, and security deposit upfront.",
  },
  {
    num: "05",
    title: "Confirm & Receive Tracking Reference",
    detail: "Receive a unique booking reference (e.g. MRK-XXXXXX) and private tracking URL to monitor approval.",
  },
  {
    num: "06",
    title: "Inspection & Key Handover",
    detail: "Complete the pre-rental odometer, fuel, and exterior checklist at handover before departure.",
  },
  {
    num: "07",
    title: "Return & Deposit Settlement",
    detail: "Final return inspection verifies condition and distance; refundable deposit is released per policy.",
  },
];

export default function HowItWorksPage() {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-28 pb-20 space-y-10">
      <div className="space-y-3">
        <span className="px-3 py-1 rounded-full bg-[#E50920]/15 border border-[#E50920]/30 text-[#FF6B7A] text-xs font-semibold uppercase tracking-wider">
          Rental Process
        </span>
        <h1 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight">
          How Malik’s Rent A Car works
        </h1>
        <p className="text-sm sm:text-base text-[#A1A8B5] max-w-2xl">
          Every booking follows a clear seven-step lifecycle backed by our shared operations database.
        </p>
      </div>

      <div className="space-y-4">
        {STEPS.map((s) => (
          <div key={s.num} className="glass-card rounded-3xl p-5 sm:p-6 flex items-start gap-4">
            <span className="font-mono text-sm font-extrabold text-[#E50920] bg-[#E50920]/10 border border-[#E50920]/25 px-3 py-1.5 rounded-xl shrink-0">
              {s.num}
            </span>
            <div>
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                {s.title} <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              </h2>
              <p className="text-sm text-[#A1A8B5] mt-1 leading-relaxed">{s.detail}</p>
            </div>
          </div>
        ))}
      </div>

      <div>
        <Link
          href="/fleet"
          className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-[#E50920] hover:bg-[#FF1E36] text-white text-sm font-semibold red-glow"
        >
          Browse Available Fleet <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
}
