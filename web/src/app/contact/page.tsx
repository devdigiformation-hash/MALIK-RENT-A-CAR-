"use client";

import React, { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { AlertTriangle, CheckCircle2, Loader2, Mail, MapPin, Send } from "lucide-react";
import { SITE_CONFIG } from "@/lib/config";

function ContactFormInner() {
  const sp = useSearchParams();
  const isFleetQuote = sp.get("type") === "fleet_quote";

  const [senderName, setSenderName] = useState("");
  const [senderPhone, setSenderPhone] = useState("");
  const [senderEmail, setSenderEmail] = useState("");
  const [subject, setSubject] = useState(
    isFleetQuote ? "Corporate / Multi-Car Fleet Quote Request" : ""
  );
  const [body, setBody] = useState("");
  const [loading, setLoading] = useState(false);
  const [responseMsg, setResponseMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setResponseMsg(null);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          senderName,
          senderPhone,
          senderEmail,
          subject,
          body,
          channel: isFleetQuote ? "fleet_quote" : "web_form",
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to send message");
      setResponseMsg(data.message);
      setSenderName("");
      setSenderPhone("");
      setSenderEmail("");
      setBody("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error submitting inquiry");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-28 pb-20 grid grid-cols-1 lg:grid-cols-12 gap-8">
      <div className="lg:col-span-5 space-y-5">
        <span className="px-3 py-1 rounded-full bg-[#E50920]/15 border border-[#E50920]/30 text-[#FF6B7A] text-xs font-semibold uppercase tracking-wider">
          Contact & Fleet Quotes
        </span>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-white">
          Speak with Malik’s Dispatch
        </h1>
        <p className="text-sm text-[#A1A8B5] leading-relaxed">
          Send an inquiry or request a multi-vehicle corporate quote. Messages are stored securely in the shared operations inbox.
        </p>

        <div className="glass-card rounded-3xl p-5 space-y-4 text-xs">
          <div className="flex items-start gap-3">
            <MapPin className="w-4 h-4 text-[#E50920] shrink-0 mt-0.5" />
            <div>
              <p className="text-white font-semibold">{SITE_CONFIG.demoAddress}</p>
              <p className="text-amber-300 mt-0.5">{SITE_CONFIG.demoAddressNotice}</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Mail className="w-4 h-4 text-[#E50920] shrink-0 mt-0.5" />
            <div>
              <p className="text-white font-semibold">{SITE_CONFIG.contactEmail}</p>
              <p className="text-[#A1A8B5] mt-0.5">
                {SITE_CONFIG.contactEmailVerified
                  ? "Verified contact address"
                  : "Unverified placeholder — awaiting owner domain"}
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
            <div>
              <p className="text-white font-semibold">WhatsApp Status</p>
              <p className="text-[#A1A8B5] mt-0.5">{SITE_CONFIG.WHATSAPP_PENDING_REASON}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="lg:col-span-7">
        <form onSubmit={handleSubmit} className="glass-panel rounded-3xl p-6 sm:p-8 space-y-4">
          <h2 className="text-xl font-bold text-white">
            {isFleetQuote ? "Request Multi-Car Fleet Quote" : "Send an Inquiry"}
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input
              type="text"
              required
              placeholder="Your Full Name *"
              value={senderName}
              onChange={(e) => setSenderName(e.target.value)}
              className="px-4 py-3 rounded-xl bg-[#0B0D12] border border-white/15 text-white text-sm"
            />
            <input
              type="tel"
              required
              placeholder="Phone / Mobile (03XX-XXXXXXX) *"
              value={senderPhone}
              onChange={(e) => setSenderPhone(e.target.value)}
              className="px-4 py-3 rounded-xl bg-[#0B0D12] border border-white/15 text-white text-sm"
            />
          </div>

          <input
            type="email"
            placeholder="Email Address (optional)"
            value={senderEmail}
            onChange={(e) => setSenderEmail(e.target.value)}
            className="w-full px-4 py-3 rounded-xl bg-[#0B0D12] border border-white/15 text-white text-sm"
          />

          <input
            type="text"
            required
            placeholder="Subject *"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            className="w-full px-4 py-3 rounded-xl bg-[#0B0D12] border border-white/15 text-white text-sm"
          />

          <textarea
            rows={4}
            required
            placeholder="Describe vehicles needed, dates, city/route, or questions..."
            value={body}
            onChange={(e) => setBody(e.target.value)}
            className="w-full px-4 py-3 rounded-xl bg-[#0B0D12] border border-white/15 text-white text-sm"
          />

          {error && (
            <p className="text-xs text-red-300 bg-red-500/15 p-3 rounded-xl border border-red-500/30">
              {error}
            </p>
          )}
          {responseMsg && (
            <div className="text-xs text-emerald-200 bg-emerald-500/15 p-3.5 rounded-xl border border-emerald-500/30 flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{responseMsg}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 rounded-2xl bg-[#E50920] hover:bg-[#FF1E36] text-white font-semibold text-sm red-glow flex items-center justify-center gap-2"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
            Submit Inquiry
          </button>
        </form>
      </div>
    </div>
  );
}

export default function ContactPage() {
  return (
    <Suspense fallback={<div className="pt-32 text-center text-white">Loading contact form...</div>}>
      <ContactFormInner />
    </Suspense>
  );
}
