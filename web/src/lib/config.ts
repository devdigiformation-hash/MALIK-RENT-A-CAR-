export const SITE_CONFIG = {
  businessName: "Malik’s Rent A Car",
  slogan: "Drive Your Way | Rent with Confidence",
  market: "Lahore, Punjab, Pakistan",
  timezone: "Asia/Karachi",
  currency: "PKR",
  demoMode: process.env.NEXT_PUBLIC_DEMO_MODE !== "false",
  demoAddress: "Phase 1, Bedian Road, Lahore, Punjab, Pakistan",
  demoAddressNotice: "Demo location — confirm before launch",
  contactEmail:
    process.env.NEXT_PUBLIC_CONTACT_EMAIL || "contact@maliksrentacar.example",
  contactEmailVerified:
    process.env.NEXT_PUBLIC_CONTACT_EMAIL_VERIFIED === "true",
  // Single central WhatsApp config per Master Spec Section 1
  WHATSAPP_NUMBER_E164: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER_E164 || "",
  WHATSAPP_VERIFIED: process.env.NEXT_PUBLIC_WHATSAPP_VERIFIED === "true",
  WHATSAPP_PENDING_REASON:
    "WhatsApp number pending confirmation — owner verification required before activating external link.",
  WHATSAPP_PREFILL_MESSAGE:
    "Assalam-o-Alaikum, I would like to inquire about renting a car from Malik’s Rent A Car (Lahore).",
} as const;

export function isValidWhatsAppE164(num: string): boolean {
  // Pakistan E.164 mobile: 923XXXXXXXXX (12 digits total with 92, corresponding to 03XX-XXXXXXX 11-digit local)
  return /^923\d{9}$/.test(num.replace(/[^\d]/g, ""));
}

export function getWhatsAppHref(customMessage?: string): string | null {
  if (!SITE_CONFIG.WHATSAPP_VERIFIED) return null;
  const digits = SITE_CONFIG.WHATSAPP_NUMBER_E164.replace(/[^\d]/g, "");
  if (!isValidWhatsAppE164(digits)) return null;
  const text = encodeURIComponent(
    customMessage || SITE_CONFIG.WHATSAPP_PREFILL_MESSAGE
  );
  return `https://wa.me/${digits}?text=${text}`;
}

export function formatPKR(amount: number | null | undefined): string {
  if (amount === null || amount === undefined || Number.isNaN(amount)) {
    return "Request quote";
  }
  return `PKR ${new Intl.NumberFormat("en-PK", {
    maximumFractionDigits: 0,
  }).format(Math.round(amount))}`;
}

export function formatKarachiDateTime(iso: string): string {
  try {
    return new Intl.DateTimeFormat("en-PK", {
      timeZone: SITE_CONFIG.timezone,
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}
