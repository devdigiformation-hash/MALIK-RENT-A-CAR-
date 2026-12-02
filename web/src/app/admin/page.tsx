import Link from "next/link";
import { ShieldAlert } from "lucide-react";
import { getSessionUser } from "@/lib/auth";
import { listBranches } from "@/lib/queries";
import { STAFF_ROLES } from "@/lib/types";
import { AdminDashboardClient } from "@/components/AdminDashboardClient";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const user = await getSessionUser();

  if (!user || !STAFF_ROLES.includes(user.role)) {
    return (
      <div className="max-w-xl mx-auto px-4 pt-36 pb-20 text-center space-y-4">
        <div className="w-12 h-12 rounded-2xl bg-[#E50920]/15 border border-[#E50920]/30 text-[#E50920] flex items-center justify-center mx-auto">
          <ShieldAlert className="w-6 h-6" />
        </div>
        <h1 className="text-2xl font-extrabold text-white">Staff Access Required</h1>
        <p className="text-sm text-[#A1A8B5]">
          Sign in with an authorized Malik’s Rent A Car staff account (Owner, Manager, Booking Agent, Driver, or Accountant).
        </p>
        <Link
          href="/auth/login"
          className="inline-block px-6 py-3 rounded-2xl bg-[#E50920] text-white text-sm font-semibold red-glow"
        >
          Go to Staff Sign In
        </Link>
      </div>
    );
  }

  const branches = listBranches();
  return <AdminDashboardClient user={user} branches={branches} />;
}
