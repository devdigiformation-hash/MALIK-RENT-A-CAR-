import Link from "next/link";
import { AlertTriangle, ArrowLeft } from "lucide-react";

export function PolicyShell({
  title,
  subtitle,
  sections,
}: {
  title: string;
  subtitle: string;
  sections: { heading: string; body: string }[];
}) {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-28 pb-20 space-y-6">
      <Link
        href="/"
        className="inline-flex items-center gap-2 text-xs font-semibold text-[#A1A8B5] hover:text-white"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Home
      </Link>

      <div className="space-y-2">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/15 border border-amber-400/30 text-amber-300 text-xs font-semibold">
          <AlertTriangle className="w-3.5 h-3.5" /> Review Draft — Requires Owner & Legal Approval
        </span>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-white">{title}</h1>
        <p className="text-sm text-[#A1A8B5]">{subtitle}</p>
      </div>

      <div className="space-y-4">
        {sections.map((s) => (
          <section key={s.heading} className="glass-card rounded-3xl p-6 space-y-2">
            <h2 className="text-lg font-bold text-white">{s.heading}</h2>
            <p className="text-sm text-[#A1A8B5] leading-relaxed">{s.body}</p>
          </section>
        ))}
      </div>
    </div>
  );
}
