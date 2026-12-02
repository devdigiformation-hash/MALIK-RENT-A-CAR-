import { AlertTriangle, MapPin, ShieldCheck } from "lucide-react";
import { SITE_CONFIG } from "@/lib/config";

export default function AboutPage() {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-28 pb-20 space-y-8">
      <div className="space-y-3">
        <span className="px-3 py-1 rounded-full bg-[#E50920]/15 border border-[#E50920]/30 text-[#FF6B7A] text-xs font-semibold uppercase tracking-wider">
          Company Overview
        </span>
        <h1 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight">
          About {SITE_CONFIG.businessName}
        </h1>
        <p className="text-base text-[#A1A8B5] max-w-2xl">
          {SITE_CONFIG.slogan} — Built to deliver clean right-hand-drive vehicles, clear PKR terms, and reliable customer service in Lahore and across Pakistan.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="glass-card rounded-3xl p-6 space-y-3">
          <ShieldCheck className="w-6 h-6 text-[#E50920]" />
          <h2 className="text-lg font-bold text-white">Fleet & Inspection Standards</h2>
          <p className="text-sm text-[#A1A8B5] leading-relaxed">
            Every vehicle in the platform tracks maintenance windows, odometer readings, fuel levels, and driver assignments inside one unified operations database.
          </p>
        </div>
        <div className="glass-card rounded-3xl p-6 space-y-3">
          <MapPin className="w-6 h-6 text-[#E50920]" />
          <h2 className="text-lg font-bold text-white">Service Areas</h2>
          <p className="text-sm text-[#A1A8B5] leading-relaxed">
            Primary operations focus on Lahore (including DHA, Bedian Road corridor, and airport coordination) alongside intercity bookings to Islamabad and northern routes.
          </p>
        </div>
      </div>

      <div className="glass-panel rounded-3xl p-6 border-amber-400/25 flex items-start gap-3 text-xs text-amber-200">
        <AlertTriangle className="w-5 h-5 text-amber-300 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <p className="font-bold text-white">Portfolio Integrity Notice</p>
          <p className="text-[#A1A8B5] leading-relaxed">
            Per build guidelines, this demonstration site avoids fabricated awards, invented years in business, or unverified customer testimonials. Branch address ({SITE_CONFIG.demoAddress}) carries “{SITE_CONFIG.demoAddressNotice}” status until owner confirmation.
          </p>
        </div>
      </div>
    </div>
  );
}
