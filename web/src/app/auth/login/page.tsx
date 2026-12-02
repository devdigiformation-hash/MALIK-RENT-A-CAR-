"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, KeyRound, Loader2, LogIn } from "lucide-react";

const DEMO_ACCOUNTS = [
  { label: "Owner (Demo)", email: "owner@maliksrentacar.example", pass: "MaliksOwner!2026" },
  { label: "Manager (Demo)", email: "manager@maliksrentacar.example", pass: "MaliksManager!2026" },
  { label: "Agent (Demo)", email: "agent@maliksrentacar.example", pass: "MaliksAgent!2026" },
  { label: "Accountant (Demo)", email: "accounts@maliksrentacar.example", pass: "MaliksAccounts!2026" },
  { label: "Customer (Demo)", email: "customer@maliksrentacar.example", pass: "CustomerDemo!2026" },
];

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Sign in failed");

      if (["owner", "manager", "booking_agent", "driver", "accountant"].includes(data.user.role)) {
        router.push("/admin");
      } else {
        router.push("/my-bookings");
      }
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to sign in");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen pt-28 pb-20 px-4 flex items-center justify-center">
      <div className="w-full max-w-md space-y-6">
        <div className="glass-panel rounded-3xl p-7 space-y-5 shadow-2xl">
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#E50920]">
              <KeyRound className="w-3.5 h-3.5" /> Account Access
            </span>
            <h1 className="text-2xl font-extrabold text-white">Sign In</h1>
            <p className="text-xs text-[#A1A8B5]">
              Access your bookings, receipts, or Malik’s staff operations dashboard.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <label className="block space-y-1.5 text-xs">
              <span className="text-[#A1A8B5]">Email Address</span>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B0D12] border border-white/15 text-white text-sm focus:border-[#E50920] focus:outline-none"
              />
            </label>

            <label className="block space-y-1.5 text-xs">
              <span className="text-[#A1A8B5]">Password</span>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B0D12] border border-white/15 text-white text-sm focus:border-[#E50920] focus:outline-none"
              />
            </label>

            {error && (
              <div className="p-3 rounded-xl bg-red-500/15 border border-red-500/30 text-xs text-red-200 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" /> {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-2xl bg-[#E50920] hover:bg-[#FF1E36] text-white text-sm font-semibold transition red-glow flex items-center justify-center gap-2"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <LogIn className="w-4 h-4" />}
              Sign In
            </button>
          </form>

          <div className="flex items-center justify-between text-xs text-[#A1A8B5] pt-2 border-t border-white/10">
            <Link href="/auth/register" className="text-white hover:text-[#E50920] font-medium">
              Create customer account
            </Link>
            <Link href="/auth/forgot-password" className="hover:text-white">
              Forgot password?
            </Link>
          </div>
        </div>

        {/* Demo Quick-Fill Box */}
        <div className="glass-card rounded-2xl p-4 space-y-2.5 border-amber-400/20">
          <p className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
            Demo Credentials (Portfolio Testing Only)
          </p>
          <div className="flex flex-wrap gap-1.5">
            {DEMO_ACCOUNTS.map((acc) => (
              <button
                key={acc.email}
                type="button"
                onClick={() => {
                  setEmail(acc.email);
                  setPassword(acc.pass);
                }}
                className="px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-[11px] text-white transition"
              >
                {acc.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
