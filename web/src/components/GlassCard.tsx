"use client";

import React, { useRef, useState } from "react";
import { motion } from "framer-motion";

interface GlassCardProps {
  children: React.ReactNode;
  className?: string;
  index?: number;
  hoverable?: boolean;
  asArticle?: boolean;
}

export function GlassCard({
  children,
  className = "",
  index = 0,
  hoverable = true,
  asArticle = false,
}: GlassCardProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [coords, setCoords] = useState({ x: 50, y: 50, active: false });

  function handleMouseMove(e: React.MouseEvent<HTMLDivElement>) {
    if (!hoverable || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setCoords({ x, y, active: true });
  }

  function handleMouseLeave() {
    if (!hoverable) return;
    setCoords((prev) => ({ ...prev, active: false }));
  }

  const Component = asArticle ? motion.article : motion.div;

  return (
    <Component
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      initial={{ opacity: 0, y: 24, scale: 0.98 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{
        duration: 0.55,
        delay: Math.min(index, 6) * 0.06,
        ease: [0.22, 1, 0.36, 1],
      }}
      whileHover={
        hoverable
          ? {
              y: -6,
              transition: { type: "spring", stiffness: 280, damping: 22 },
            }
          : undefined
      }
      className={`relative overflow-hidden glass-card ${
        hoverable ? "glass-card-sheen" : ""
      } ${className}`}
    >
      {/* Pointer-tracked crimson & silver morphic glass spotlight */}
      {hoverable && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 transition-opacity duration-300"
          style={{
            opacity: coords.active ? 1 : 0,
            background: `radial-gradient(420px circle at ${coords.x}% ${coords.y}%, rgba(229, 9, 32, 0.16), rgba(245, 246, 248, 0.05) 38%, transparent 70%)`,
          }}
        />
      )}
      <div className="relative z-10 h-full flex flex-col">{children}</div>
    </Component>
  );
}
