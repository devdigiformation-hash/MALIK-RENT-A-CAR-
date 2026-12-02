"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { useSequencePlayer } from "./useSequencePlayer";

interface PinnedStorySectionProps {
  sequenceDir: string;
  alt: string;
  mediaSide: "left" | "right";
  eyebrow: string;
  title: string;
  subtitle: string;
  bullets: { label: string; detail: string }[];
  ctaLabel: string;
  ctaHref: string;
  scrollDistancePx?: number;
}

export function PinnedStorySection({
  sequenceDir,
  alt,
  mediaSide,
  eyebrow,
  title,
  subtitle,
  bullets,
  ctaLabel,
  ctaHref,
  scrollDistancePx = 1900,
}: PinnedStorySectionProps) {
  const { triggerRef, canvasRef, progress, currentFrame } = useSequencePlayer({
    sequenceDir,
    frameCount: 100,
    scrollDistancePx,
    isHero: false,
  });

  const mediaCol = (
    <div className="lg:col-span-7">
      <div className="relative aspect-video w-full rounded-3xl overflow-hidden border border-white/15 bg-[#14171E] shadow-2xl shadow-black/70">
        <canvas
          ref={canvasRef}
          role="img"
          aria-label={alt}
          className="w-full h-full block object-cover"
        />
        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between pointer-events-none">
          <span className="px-2.5 py-1 rounded-full text-[11px] font-medium bg-black/65 text-white/85 border border-white/10 backdrop-blur-md">
            Scroll-scrubbed scene • Frame {currentFrame}/100
          </span>
          <div className="w-28 h-1.5 rounded-full bg-white/15 overflow-hidden">
            <div
              className="h-full bg-[#E50920] transition-[width] duration-75"
              style={{ width: `${Math.max(4, Math.round(progress * 100))}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );

  const textCol = (
    <div className="lg:col-span-5 flex flex-col justify-center space-y-5">
      <div className="inline-flex items-center gap-2 self-start px-3 py-1 rounded-full bg-[#E50920]/15 border border-[#E50920]/30 text-[#FF6B7A] text-xs font-semibold uppercase tracking-wider">
        {eyebrow}
      </div>

      <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-white leading-tight">
        {title}
      </h2>

      <p className="text-sm sm:text-base text-[#A1A8B5] leading-relaxed">
        {subtitle}
      </p>

      <div className="grid grid-cols-1 gap-3">
        {bullets.map((b) => (
          <div
            key={b.label}
            className="glass-card rounded-2xl p-3.5 flex items-start gap-3"
          >
            <CheckCircle2 className="w-4 h-4 text-[#E50920] shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-white">{b.label}</p>
              <p className="text-xs text-[#A1A8B5] mt-0.5">{b.detail}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="pt-1">
        <Link
          href={ctaHref}
          className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-[#E50920] hover:bg-[#FF1E36] text-white text-sm font-semibold transition red-glow"
        >
          {ctaLabel}
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );

  return (
    <section
      ref={triggerRef}
      className="min-h-screen flex items-center py-24 px-4 sm:px-6 bg-[#0B0D12]"
      data-sequence={sequenceDir}
    >
      <div className="max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
        {mediaSide === "left" ? (
          <>
            {mediaCol}
            {textCol}
          </>
        ) : (
          <>
            {textCol}
            {mediaCol}
          </>
        )}
      </div>
    </section>
  );
}
