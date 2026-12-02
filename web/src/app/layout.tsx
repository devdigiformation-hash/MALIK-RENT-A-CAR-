import type { Metadata } from "next";
import { JetBrains_Mono, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { WhatsAppFloat } from "@/components/WhatsAppFloat";
import { SITE_CONFIG } from "@/lib/config";

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"
  ),
  title: `${SITE_CONFIG.businessName} — ${SITE_CONFIG.slogan}`,
  description:
    "Car rental platform in Lahore, Pakistan — searchable fleet, transparent PKR plans, chauffeur & self-drive booking workflow, and live dispatch operations (Portfolio Demo).",
  icons: {
    icon: "/brand/maliks-logo.jpeg",
    apple: "/brand/maliks-logo.jpeg",
  },
  openGraph: {
    title: `${SITE_CONFIG.businessName} — ${SITE_CONFIG.slogan}`,
    description:
      "Cinematic scroll-driven fleet showcase and real reservation workflow for Lahore, Pakistan.",
    images: ["/brand/maliks-logo.jpeg"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${jakarta.variable} ${jetbrainsMono.variable} h-full antialiased dark`}
    >
      <body className="min-h-full flex flex-col bg-[#0B0D12] text-[#F5F6F8]">
        <Navbar />
        <main className="flex-1">{children}</main>
        <Footer />
        <WhatsAppFloat />
      </body>
    </html>
  );
}
