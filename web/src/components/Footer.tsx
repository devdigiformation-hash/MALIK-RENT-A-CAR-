import Link from "next/link";
import { AlertTriangle, Clock, Mail, MapPin, ShieldCheck } from "lucide-react";
import { SITE_CONFIG } from "@/lib/config";

export function Footer() {
  return (
    <footer className="bg-[#080A0E] border-t border-white/10 text-sm text-[#A1A8B5]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <img
              src="/brand/maliks-logo.jpeg"
              alt="Malik’s Rent A Car"
              className="h-12 w-12 rounded-xl object-cover border border-white/15"
            />
            <div>
              <p className="font-bold text-white text-base">Malik’s Rent A Car</p>
              <p className="text-xs text-[#E50920] font-medium">
                {SITE_CONFIG.slogan}
              </p>
            </div>
          </div>
          <p className="text-xs leading-relaxed text-[#A1A8B5]">
            Portfolio demonstration platform built for Lahore & intercity Pakistan car rentals.
            Sample vehicles, rates, and branch details require owner confirmation before public launch.
          </p>
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-amber-500/10 border border-amber-500/25 text-amber-300 text-xs">
            <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
            <span>Demo Dataset Active</span>
          </div>
        </div>

        <div className="space-y-3">
          <p className="text-white font-semibold">Explore</p>
          <ul className="space-y-2 text-xs">
            <li><Link href="/fleet" className="hover:text-white transition">Car Collection</Link></li>
            <li><Link href="/services" className="hover:text-white transition">Rental Services</Link></li>
            <li><Link href="/how-it-works" className="hover:text-white transition">How It Works</Link></li>
            <li><Link href="/my-bookings" className="hover:text-white transition">Track / My Bookings</Link></li>
            <li><Link href="/faq" className="hover:text-white transition">FAQ & Eligibility</Link></li>
            <li><Link href="/admin" className="hover:text-white transition">Operations Admin</Link></li>
          </ul>
        </div>

        <div className="space-y-3">
          <p className="text-white font-semibold">Policies (Review Drafts)</p>
          <ul className="space-y-2 text-xs">
            <li><Link href="/terms" className="hover:text-white transition">Terms & Conditions</Link></li>
            <li><Link href="/privacy" className="hover:text-white transition">Privacy & ID Retention</Link></li>
            <li><Link href="/rental-policy" className="hover:text-white transition">Rental & Mileage Policy</Link></li>
            <li><Link href="/cancellation-policy" className="hover:text-white transition">Cancellation Policy</Link></li>
            <li><Link href="/about" className="hover:text-white transition">About Malik’s</Link></li>
            <li><Link href="/contact" className="hover:text-white transition">Contact & Fleet Quote</Link></li>
          </ul>
        </div>

        <div className="space-y-3">
          <p className="text-white font-semibold">Branch & Verification</p>
          <div className="space-y-2.5 text-xs">
            <div className="flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-[#E50920] shrink-0 mt-0.5" />
              <div>
                <p className="text-white">{SITE_CONFIG.demoAddress}</p>
                <p className="text-[11px] text-amber-300/90">
                  {SITE_CONFIG.demoAddressNotice}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <Mail className="w-4 h-4 text-[#E50920] shrink-0 mt-0.5" />
              <div>
                <p className="text-white">{SITE_CONFIG.contactEmail}</p>
                <p className="text-[11px] text-[#A1A8B5]">
                  {SITE_CONFIG.contactEmailVerified
                    ? "Verified mailbox"
                    : "Unverified placeholder — confirm owned domain"}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <Clock className="w-4 h-4 text-[#E50920] shrink-0 mt-0.5" />
              <p>Asia/Karachi (PKT) • 09:00 – 22:00</p>
            </div>
            <div className="flex items-start gap-2.5">
              <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <p>Right-hand-drive Pakistani fleet standards</p>
            </div>
          </div>
        </div>
      </div>

      <div className="border-t border-white/10 py-5 px-4 sm:px-6 text-xs text-[#A1A8B5] flex flex-col sm:flex-row items-center justify-between gap-2 max-w-7xl mx-auto">
        <p>© {new Date().getFullYear()} {SITE_CONFIG.businessName}. Demonstration build.</p>
        <p>All sample fleet listings, pricing & bookings carry DEMO status until verified by owner.</p>
      </div>
    </footer>
  );
}
