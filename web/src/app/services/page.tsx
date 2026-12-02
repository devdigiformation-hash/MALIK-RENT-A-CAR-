import Link from "next/link";
import { ArrowRight, Building2, CalendarDays, Compass, Plane, ShieldCheck, UserCheck } from "lucide-react";

const SERVICES = [
  {
    icon: CalendarDays,
    title: "Daily, Weekly & Monthly Rentals",
    desc: "Flexible PKR plans billed in Asia/Karachi local time. Weekly and monthly tiers automatically adjust daily averages on eligible vehicles.",
  },
  {
    icon: UserCheck,
    title: "Chauffeur-Driven Executive & VIP Protocol",
    desc: "Uniformed drivers experienced with Lahore routes, M2 Motorway, Islamabad, and corporate/wedding protocol in Land Cruiser LC300, BMW 4 Series Gran Coupe, Audi A6, Mercedes-Benz E-Class, and Corolla Grande.",
  },
  {
    icon: ShieldCheck,
    title: "Self-Drive (Eligible Sedans Only)",
    desc: "Available on approved sedans such as Toyota Corolla Altis Grande and Toyota Yaris ATIV X subject to valid Pakistani driving license, CNIC verification, and refundable security deposit.",
  },
  {
    icon: Building2,
    title: "Corporate, Wedding & Executive Saloons",
    desc: "Dedicated multi-vehicle and prestige quotes featuring BMW 4 Series Gran Coupe, Audi A6 Quattro, Mercedes-Benz E-Class, and Land Cruiser LC300 for delegations and formal events.",
  },
  {
    icon: Compass,
    title: "Northern & Intercity 4×4 Expeditions",
    desc: "4×4 SUVs and double-cabin pickups (Land Cruiser LC300, Fortuner Sigma 4, Hilux Revo, Hilux Vigo 4×4) prepared for Murree, Swat, Hunza, and Skardu itineraries.",
  },
  {
    icon: Plane,
    title: "Airport Transfers (Subject to Confirmation)",
    desc: "Scheduled pickups coordinated for Allama Iqbal International Airport (Lahore) when confirmed by branch dispatch.",
  },
];

export default function ServicesPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-28 pb-20 space-y-10">
      <div className="space-y-3 max-w-2xl">
        <span className="px-3 py-1 rounded-full bg-[#E50920]/15 border border-[#E50920]/30 text-[#FF6B7A] text-xs font-semibold uppercase tracking-wider">
          Services • Lahore & Intercity Pakistan
        </span>
        <h1 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight">
          Rental solutions built around your itinerary
        </h1>
        <p className="text-sm sm:text-base text-[#A1A8B5]">
          Service eligibility, self-drive terms, and airport transfer availability are subject to Malik’s Rent A Car branch verification prior to launch.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {SERVICES.map((s) => {
          const Icon = s.icon;
          return (
            <div key={s.title} className="glass-card rounded-3xl p-6 space-y-4">
              <div className="w-11 h-11 rounded-2xl bg-[#E50920]/15 border border-[#E50920]/30 flex items-center justify-center text-[#E50920]">
                <Icon className="w-5 h-5" />
              </div>
              <h2 className="text-lg font-bold text-white">{s.title}</h2>
              <p className="text-xs sm:text-sm text-[#A1A8B5] leading-relaxed">{s.desc}</p>
            </div>
          );
        })}
      </div>

      <div className="glass-panel rounded-3xl p-7 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white">Need a multi-car or corporate package?</h2>
          <p className="text-xs sm:text-sm text-[#A1A8B5] mt-1">
            Submit your fleet requirements directly to our operations team.
          </p>
        </div>
        <Link
          href="/contact?type=fleet_quote"
          className="px-5 py-3 rounded-2xl bg-[#E50920] hover:bg-[#FF1E36] text-white text-sm font-semibold inline-flex items-center gap-2 red-glow"
        >
          Request Fleet Quote <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
}
