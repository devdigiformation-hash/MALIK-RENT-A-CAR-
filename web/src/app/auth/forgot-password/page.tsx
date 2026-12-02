"use client";

import React, { useState } from "react";
import Link from "next/link";
import { CheckCircle2, Loader2 } from "lucide-react";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      setResult(data.message || "Request submitted.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen pt-28 pb-20 px-4 flex items-center justify-center">
      <div className="w-full max-w-md glass-panel rounded-3xl p-7 space-y-5">
        <h1 className="text-2xl font-extrabold text-white">Reset Password</h1>
        <p className="text-xs text-[#A1A8B5]">
          Enter your registered email address to request a password reset.
        </p>

        {result ? (
          <div className="p-4 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-xs text-emerald-200 space-y-2">
            <p className="flex items-center gap-2 font-semibold">
              <CheckCircle2 className="w-4 h-4" /> Request Logged
            </p>
            <p>{result}</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <input
              type="email"
              required
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B0D12] border border-white/15 text-white text-sm"
            />
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-2xl bg-[#E50920] text-white text-sm font-semibold flex items-center justify-center gap-2"
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              Request Reset
            </button>
          </form>
        )}

        <Link href="/auth/login" className="block text-center text-xs text-[#A1A8B5] hover:text-white">
          ← Back to Sign In
        </Link>
      </div>
    </div>
  );
}
