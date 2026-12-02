"use client";

import React, { useState } from "react";
import { AlertCircle, X } from "lucide-react";
import { getWhatsAppHref, SITE_CONFIG } from "@/lib/config";

export function WhatsAppFloat() {
  const [openNotice, setOpenNotice] = useState(false);
  const href = getWhatsAppHref();

  const icon = (
    <svg
      viewBox="0 0 32 32"
      className="w-6 h-6 fill-current"
      aria-hidden="true"
    >
      <path d="M16.04 3C8.86 3 3.04 8.82 3.04 16c0 2.29.6 4.53 1.74 6.51L3 29l6.65-1.74A12.95 12.95 0 0 0 16.04 29C23.22 29 29.04 23.18 29.04 16S23.22 3 16.04 3zm0 23.62c-2.02 0-4-.54-5.73-1.57l-.41-.24-3.95 1.03 1.06-3.85-.27-.4A10.58 10.58 0 0 1 5.42 16c0-5.85 4.77-10.62 10.62-10.62 5.85 0 10.62 4.77 10.62 10.62 0 5.85-4.77 10.62-10.62 10.62zm5.82-7.95c-.32-.16-1.88-.93-2.17-1.03-.29-.11-.5-.16-.71.16-.21.32-.82 1.03-1.01 1.24-.19.21-.37.24-.69.08-.32-.16-1.35-.5-2.57-1.59-.95-.85-1.59-1.9-1.78-2.22-.19-.32-.02-.49.14-.65.14-.14.32-.37.48-.56.16-.19.21-.32.32-.53.11-.21.05-.4-.03-.56-.08-.16-.71-1.72-.98-2.35-.26-.62-.52-.53-.71-.54h-.61c-.21 0-.56.08-.85.4-.29.32-1.11 1.09-1.11 2.65s1.14 3.07 1.3 3.28c.16.21 2.24 3.42 5.43 4.8.76.33 1.35.52 1.81.67.76.24 1.45.21 2 .13.61-.09 1.88-.77 2.14-1.51.26-.74.26-1.38.19-1.51-.08-.13-.29-.21-.61-.37z" />
    </svg>
  );

  if (href) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat on WhatsApp with Malik’s Rent A Car"
        className="fixed bottom-5 right-5 z-40 flex items-center gap-2.5 px-4 py-3 rounded-full bg-[#25D366] hover:bg-[#22c35e] text-[#08120B] font-semibold text-sm shadow-2xl transition transform hover:scale-105"
      >
        {icon}
        <span className="hidden sm:inline">WhatsApp</span>
      </a>
    );
  }

  return (
    <div className="fixed bottom-5 right-5 z-40 flex flex-col items-end gap-2">
      {openNotice && (
        <div
          role="status"
          className="w-72 glass-panel rounded-2xl p-3.5 text-xs text-white shadow-2xl border border-amber-400/30"
        >
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-1.5 font-semibold text-amber-300">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>WhatsApp Demo Guard</span>
            </div>
            <button
              type="button"
              onClick={() => setOpenNotice(false)}
              className="text-white/60 hover:text-white"
              aria-label="Close WhatsApp notice"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <p className="mt-2 text-[#A1A8B5] leading-relaxed">
            {SITE_CONFIG.WHATSAPP_PENDING_REASON}
          </p>
          <p className="mt-1.5 text-[11px] text-white/70">
            External navigation is safely disabled in demo mode until a valid 11-digit Pakistan mobile number is confirmed in <code className="text-amber-300">WHATSAPP_NUMBER_E164</code>.
          </p>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpenNotice((v) => !v)}
        aria-label="WhatsApp number pending confirmation"
        title="WhatsApp number pending confirmation"
        className="flex items-center gap-2.5 px-4 py-3 rounded-full bg-[#1C2420] hover:bg-[#24302A] text-[#4ADE80] border border-[#25D366]/40 font-semibold text-sm shadow-2xl transition"
      >
        {icon}
        <span className="hidden sm:inline text-xs">WhatsApp (Pending)</span>
      </button>
    </div>
  );
}
