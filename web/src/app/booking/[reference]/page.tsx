import Link from "next/link";
import { Lock } from "lucide-react";
import { getSessionUser } from "@/lib/auth";
import { getBookingByReference } from "@/lib/queries";
import { BookingReceiptClient } from "@/components/BookingReceiptClient";

export const dynamic = "force-dynamic";

export default async function BookingReferencePage({
  params,
  searchParams,
}: {
  params: Promise<{ reference: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { reference } = await params;
  const sp = await searchParams;
  const token = typeof sp.token === "string" ? sp.token : null;
  const user = await getSessionUser();

  const data = getBookingByReference(reference, user, token);

  if (data === null) {
    return (
      <div className="max-w-xl mx-auto px-4 pt-36 pb-20 text-center space-y-4">
        <h1 className="text-2xl font-bold text-white">Booking Not Found</h1>
        <p className="text-sm text-[#A1A8B5]">
          No reservation matches reference <code className="text-white">{reference}</code>.
        </p>
        <Link
          href="/fleet"
          className="inline-block px-5 py-2.5 rounded-xl bg-[#E50920] text-white text-sm font-semibold"
        >
          Browse Fleet
        </Link>
      </div>
    );
  }

  if (data === "FORBIDDEN") {
    return (
      <div className="max-w-xl mx-auto px-4 pt-36 pb-20 text-center space-y-4">
        <div className="w-12 h-12 rounded-2xl bg-[#E50920]/15 border border-[#E50920]/30 text-[#E50920] flex items-center justify-center mx-auto">
          <Lock className="w-6 h-6" />
        </div>
        <h1 className="text-2xl font-bold text-white">Protected Reservation</h1>
        <p className="text-sm text-[#A1A8B5]">
          Booking details are restricted to the reservation owner, authorized staff, or holders of the private tracking link.
        </p>
        <Link
          href="/auth/login"
          className="inline-block px-5 py-2.5 rounded-xl bg-[#E50920] text-white text-sm font-semibold"
        >
          Sign In to View
        </Link>
      </div>
    );
  }

  return (
    <BookingReceiptClient
      data={{
        booking: data.booking,
        lineItems: data.lineItems as Record<string, unknown>[],
        payment: (data.payment as Record<string, unknown>) || null,
        deposit: (data.deposit as Record<string, unknown>) || null,
        audit: data.audit as Record<string, unknown>[],
      }}
      canCancel={Boolean(user)}
    />
  );
}
