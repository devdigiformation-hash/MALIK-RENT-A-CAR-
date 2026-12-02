import Link from "next/link";
import { Calendar, Car, ChevronRight, Lock } from "lucide-react";
import { getSessionUser } from "@/lib/auth";
import { formatKarachiDateTime, formatPKR } from "@/lib/config";
import { listBookingsForViewer } from "@/lib/queries";
import { VehicleImage } from "@/components/VehicleImage";

export const dynamic = "force-dynamic";

export default async function MyBookingsPage() {
  const user = await getSessionUser();

  if (!user) {
    return (
      <div className="max-w-2xl mx-auto px-4 pt-32 pb-20 space-y-6 text-center">
        <div className="w-12 h-12 rounded-2xl bg-[#E50920]/15 border border-[#E50920]/30 text-[#E50920] flex items-center justify-center mx-auto">
          <Lock className="w-6 h-6" />
        </div>
        <h1 className="text-3xl font-extrabold text-white">My Bookings</h1>
        <p className="text-sm text-[#A1A8B5]">
          Sign in to view your reservation history, invoices, and live pickup status. Or open the private tracking URL from your booking confirmation.
        </p>
        <div className="flex items-center justify-center gap-3">
          <Link
            href="/auth/login"
            className="px-6 py-3 rounded-2xl bg-[#E50920] hover:bg-[#FF1E36] text-white text-sm font-semibold red-glow"
          >
            Sign In
          </Link>
          <Link
            href="/fleet"
            className="px-6 py-3 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/15 text-white text-sm font-semibold"
          >
            Browse Fleet
          </Link>
        </div>
      </div>
    );
  }

  const bookings = listBookingsForViewer(user);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-28 pb-20 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="text-xs font-semibold uppercase tracking-widest text-[#E50920]">
            Customer Portal • {user.fullName}
          </span>
          <h1 className="text-3xl font-extrabold text-white mt-1">My Bookings</h1>
        </div>
        <Link
          href="/fleet"
          className="px-4 py-2.5 rounded-xl bg-[#E50920] text-white text-xs font-semibold self-start"
        >
          + New Reservation
        </Link>
      </div>

      {bookings.length === 0 ? (
        <div className="glass-card rounded-3xl p-10 text-center space-y-3">
          <p className="text-lg font-bold text-white">No bookings yet</p>
          <p className="text-xs text-[#A1A8B5]">
            Explore our Lahore fleet to reserve a sedan, crossover, or 4×4.
          </p>
          <Link
            href="/fleet"
            className="inline-block px-5 py-2.5 rounded-xl bg-[#E50920] text-white text-xs font-semibold"
          >
            Browse Fleet
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.map((b) => (
            <Link
              key={String(b.id)}
              href={`/booking/${String(b.reference)}`}
              className="glass-card glass-card-hover rounded-3xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 block"
            >
              <div className="flex items-center gap-4">
                {Boolean(b.vehicle_image) && (
                  <VehicleImage
                    src={String(b.vehicle_image)}
                    alt={`${String(b.brand)} ${String(b.model)}`}
                    aspect="thumb"
                    className="w-28 h-18 rounded-2xl border border-white/15 shrink-0 hidden sm:flex"
                  />
                )}
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-[#E50920]">
                      {String(b.reference)}
                    </span>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-white/10 text-white">
                      {String(b.status).replace(/_/g, " ")}
                    </span>
                    {Number(b.is_demo) === 1 && (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/15 text-amber-300">
                        DEMO
                      </span>
                    )}
                  </div>
                  <p className="text-base font-bold text-white flex items-center gap-2">
                    <Car className="w-4 h-4 text-[#E50920]" />
                    {String(b.brand)} {String(b.model)} {String(b.variant)}
                  </p>
                  <p className="text-xs text-[#A1A8B5] flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5" />
                    {formatKarachiDateTime(String(b.pickup_at))} →{" "}
                    {formatKarachiDateTime(String(b.return_at))}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between sm:justify-end gap-4">
                <div className="text-left sm:text-right">
                  <p className="text-base font-extrabold text-white">
                    {Number(b.is_quote_only) === 1
                      ? "Request quote"
                      : formatPKR(Number(b.total_pkr))}
                  </p>
                  <p className="text-[11px] text-[#A1A8B5] capitalize">
                    {String(b.driver_mode).replace("_", " ")}
                  </p>
                </div>
                <ChevronRight className="w-5 h-5 text-[#A1A8B5]" />
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
