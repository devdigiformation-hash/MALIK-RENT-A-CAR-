"use client";

import React, { useEffect, useRef, useState } from "react";

const FALLBACK_IMAGE = "/fleet/fallback-vehicle.svg";

interface VehicleImageProps {
  src?: string | null;
  alt: string;
  aspect?: "card" | "detail" | "thumb" | "fill";
  className?: string;
  imgClassName?: string;
  priority?: boolean;
  paddingClass?: string;
}

export function VehicleImage({
  src,
  alt,
  aspect = "card",
  className = "",
  imgClassName = "",
  priority = false,
  paddingClass,
}: VehicleImageProps) {
  const resolved = src && src.trim().length > 0 ? src : FALLBACK_IMAGE;
  const [imgSrc, setImgSrc] = useState(resolved);
  const [loaded, setLoaded] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    setImgSrc(resolved);
    setLoaded(false);
  }, [resolved]);

  useEffect(() => {
    if (imgRef.current?.complete && imgRef.current.naturalWidth > 0) {
      setLoaded(true);
    }
  }, [imgSrc]);

  const aspectClass =
    aspect === "card"
      ? "aspect-[16/10]"
      : aspect === "detail"
        ? "aspect-[16/10] sm:aspect-video"
        : aspect === "thumb"
          ? ""
          : "w-full h-full";

  const pad =
    paddingClass ??
    (aspect === "thumb" ? "p-0.5" : aspect === "detail" ? "p-2 sm:p-4" : "p-1.5");

  return (
    <div
      className={`relative overflow-hidden bg-[#0B0D12] flex items-center justify-center ${aspectClass} ${className}`}
    >
      {!loaded && (
        <div
          aria-hidden="true"
          className="absolute inset-0 animate-pulse bg-gradient-to-r from-white/[0.02] via-white/[0.07] to-white/[0.02]"
        />
      )}
      <img
        ref={imgRef}
        src={imgSrc}
        alt={alt}
        width={800}
        height={500}
        loading={priority ? "eager" : "lazy"}
        decoding="async"
        onLoad={() => setLoaded(true)}
        onError={() => {
          if (imgSrc !== FALLBACK_IMAGE) {
            setImgSrc(FALLBACK_IMAGE);
          } else {
            setLoaded(true);
          }
        }}
        className={`w-full h-full object-contain object-center select-none transition-opacity duration-300 ${pad} ${
          loaded ? "opacity-100" : "opacity-0"
        } ${imgClassName}`}
      />
    </div>
  );
}
