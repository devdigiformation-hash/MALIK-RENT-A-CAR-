"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

function pad3(n: number): string {
  return String(n).padStart(3, "0");
}

interface UseSequencePlayerOptions {
  sequenceDir: string;
  frameCount?: number;
  scrollDistancePx?: number;
  isHero?: boolean;
}

export function useSequencePlayer({
  sequenceDir,
  frameCount = 100,
  scrollDistancePx = 2000,
  isHero = false,
}: UseSequencePlayerOptions) {
  const triggerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imagesRef = useRef<(HTMLImageElement | null)[]>([]);
  const lastDrawnFrameRef = useRef<number>(-1);
  const currentFrameRef = useRef<number>(0);

  const [reducedMotion, setReducedMotion] = useState(false);
  const [progress, setProgress] = useState(0);
  const [currentFrame, setCurrentFrame] = useState(1);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const drawImageCover = (img: HTMLImageElement) => {
      if (!img.complete || img.naturalWidth === 0) return;
      const cw = canvas.width;
      const ch = canvas.height;
      const iw = img.naturalWidth;
      const ih = img.naturalHeight;
      const scale = Math.max(cw / iw, ch / ih);
      const nw = iw * scale;
      const nh = ih * scale;
      const nx = (cw - nw) / 2;
      const ny = (ch - nh) / 2;
      ctx.clearRect(0, 0, cw, ch);
      ctx.drawImage(img, nx, ny, nw, nh);
    };

    const drawFrame = (indexZeroBased: number) => {
      const clamped = Math.max(0, Math.min(frameCount - 1, indexZeroBased));
      if (
        lastDrawnFrameRef.current === clamped &&
        imagesRef.current[clamped]?.complete
      ) {
        return;
      }
      const target = imagesRef.current[clamped];
      if (target && target.complete && target.naturalWidth > 0) {
        drawImageCover(target);
        lastDrawnFrameRef.current = clamped;
        return;
      }
      for (let offset = 1; offset < frameCount; offset++) {
        const back = imagesRef.current[clamped - offset];
        if (back && back.complete && back.naturalWidth > 0) {
          drawImageCover(back);
          return;
        }
        const fwd = imagesRef.current[clamped + offset];
        if (fwd && fwd.complete && fwd.naturalWidth > 0) {
          drawImageCover(fwd);
          return;
        }
      }
    };

    const resizeCanvas = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      canvas.width = Math.round(rect.width * dpr);
      canvas.height = Math.round(rect.height * dpr);
      lastDrawnFrameRef.current = -1;
      drawFrame(currentFrameRef.current);
    };

    imagesRef.current = new Array(frameCount).fill(null);
    const loadFrame = (idx: number) => {
      if (imagesRef.current[idx]) return;
      const img = new window.Image();
      img.decoding = "async";
      img.src = `${sequenceDir}/frame-${pad3(idx + 1)}.jpg`;
      img.onload = () => {
        if (idx === currentFrameRef.current || lastDrawnFrameRef.current === -1) {
          drawFrame(currentFrameRef.current);
        }
      };
      imagesRef.current[idx] = img;
    };

    loadFrame(0);
    resizeCanvas();

    let cancelled = false;
    if (!reducedMotion) {
      let nextIdx = 1;
      const loadBatch = () => {
        if (cancelled) return;
        const batchEnd = Math.min(frameCount, nextIdx + 8);
        for (; nextIdx < batchEnd; nextIdx++) {
          loadFrame(nextIdx);
        }
        if (nextIdx < frameCount) {
          window.setTimeout(loadBatch, 55);
        }
      };
      window.setTimeout(loadBatch, 30);
    }

    window.addEventListener("resize", resizeCanvas);

    if (reducedMotion || !triggerRef.current) {
      return () => {
        cancelled = true;
        window.removeEventListener("resize", resizeCanvas);
      };
    }

    const st = ScrollTrigger.create({
      trigger: triggerRef.current,
      start: isHero ? "top top" : "center center",
      end: `+=${scrollDistancePx}`,
      pin: true,
      scrub: 0.2,
      anticipatePin: 1,
      invalidateOnRefresh: true,
      onUpdate: (self) => {
        const p = self.progress;
        const frameIdx = Math.min(
          frameCount - 1,
          Math.max(0, Math.round(p * (frameCount - 1)))
        );
        currentFrameRef.current = frameIdx;
        loadFrame(frameIdx);
        if (frameIdx + 1 < frameCount) loadFrame(frameIdx + 1);
        if (frameIdx - 1 >= 0) loadFrame(frameIdx - 1);

        drawFrame(frameIdx);
        setProgress(p);
        setCurrentFrame(frameIdx + 1);
      },
    });

    return () => {
      cancelled = true;
      window.removeEventListener("resize", resizeCanvas);
      st.kill();
    };
  }, [sequenceDir, frameCount, scrollDistancePx, reducedMotion, isHero]);

  return {
    triggerRef,
    canvasRef,
    progress,
    currentFrame,
    reducedMotion,
  };
}
