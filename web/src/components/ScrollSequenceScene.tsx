"use client";

import React from "react";
import { useSequencePlayer } from "./useSequencePlayer";

interface ScrollSequenceSceneProps {
  sequenceDir: string;
  frameCount?: number;
  scrollDistancePx?: number;
  className?: string;
  alt: string;
  renderContent?: (progress: number, currentFrame: number) => React.ReactNode;
  isHero?: boolean;
}

export function ScrollSequenceScene({
  sequenceDir,
  frameCount = 100,
  scrollDistancePx = 2200,
  className = "",
  alt,
  renderContent,
  isHero = true,
}: ScrollSequenceSceneProps) {
  const { triggerRef, canvasRef, progress, currentFrame } = useSequencePlayer({
    sequenceDir,
    frameCount,
    scrollDistancePx,
    isHero,
  });

  return (
    <div
      ref={triggerRef}
      className={`relative w-full ${className}`}
      data-sequence={sequenceDir}
      data-frame={currentFrame}
    >
      <canvas
        ref={canvasRef}
        role="img"
        aria-label={alt}
        className="w-full h-full block object-cover bg-[#0B0D12]"
      />
      <noscript>
        <img
          src={`${sequenceDir}/frame-001.jpg`}
          alt={alt}
          className="w-full h-full object-cover"
        />
      </noscript>
      {renderContent ? renderContent(progress, currentFrame) : null}
    </div>
  );
}
