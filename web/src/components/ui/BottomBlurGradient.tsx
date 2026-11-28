"use client";

import React from "react";

interface BottomBlurGradientProps {
  /** Peak blur amount in pixels at the very bottom edge (default 16px) */
  blur?: number;
  /** Height of the blur zone (default 96px) */
  height?: number | string;
  className?: string;
}

/**
 * Progressive multi-stop Glassmorphic Blur Scrim
 * Extracted from Framer's progressive gradient blur (as seen on namaste-studios.framer.website).
 * Uses 8 mathematically staged backdrop-filter blur layers with overlapping linear-gradient masks
 * to eliminate harsh cutoffs and create a continuous optical glass diffusion at the bottom edge.
 */
export function BottomBlurGradient({
  blur = 16,
  height = 96,
  className = "",
}: BottomBlurGradientProps) {
  // 8 progressive layers: each level doubles in blur radius with a staggered mask window
  const layers = [
    { blur: blur / 128, gradient: "rgba(0, 0, 0, 0) 0%, rgba(0, 0, 0, 1) 12.5%, rgba(0, 0, 0, 1) 25%, rgba(0, 0, 0, 0) 37.5%" },
    { blur: blur / 64,  gradient: "rgba(0, 0, 0, 0) 12.5%, rgba(0, 0, 0, 1) 25%, rgba(0, 0, 0, 1) 37.5%, rgba(0, 0, 0, 0) 50%" },
    { blur: blur / 32,  gradient: "rgba(0, 0, 0, 0) 25%, rgba(0, 0, 0, 1) 37.5%, rgba(0, 0, 0, 1) 50%, rgba(0, 0, 0, 0) 62.5%" },
    { blur: blur / 16,  gradient: "rgba(0, 0, 0, 0) 37.5%, rgba(0, 0, 0, 1) 50%, rgba(0, 0, 0, 1) 62.5%, rgba(0, 0, 0, 0) 75%" },
    { blur: blur / 8,   gradient: "rgba(0, 0, 0, 0) 50%, rgba(0, 0, 0, 1) 62.5%, rgba(0, 0, 0, 1) 75%, rgba(0, 0, 0, 0) 87.5%" },
    { blur: blur / 4,   gradient: "rgba(0, 0, 0, 0) 62.5%, rgba(0, 0, 0, 1) 75%, rgba(0, 0, 0, 1) 87.5%, rgba(0, 0, 0, 0) 100%" },
    { blur: blur / 2,   gradient: "rgba(0, 0, 0, 0) 75%, rgba(0, 0, 0, 1) 87.5%, rgba(0, 0, 0, 1) 100%" },
    { blur: blur,       gradient: "rgba(0, 0, 0, 0) 87.5%, rgba(0, 0, 0, 1) 100%" },
  ];

  return (
    <div
      aria-hidden="true"
      className={`fixed bottom-0 left-0 right-0 w-full pointer-events-none select-none z-30 overflow-hidden ${className}`}
      style={{ height: typeof height === "number" ? `${height}px` : height }}
    >
      {/* 8-layer progressive optical blur */}
      {layers.map((layer, idx) => (
        <div
          key={idx}
          className="absolute inset-0 pointer-events-none"
          style={{
            zIndex: idx + 1,
            backdropFilter: `blur(${layer.blur.toFixed(3)}px)`,
            WebkitBackdropFilter: `blur(${layer.blur.toFixed(3)}px)`,
            maskImage: `linear-gradient(to bottom, ${layer.gradient})`,
            WebkitMaskImage: `linear-gradient(to bottom, ${layer.gradient})`,
          }}
        />
      ))}
      {/* Subtle organic light sheen */}
      <div 
        className="absolute inset-0 pointer-events-none z-10 bg-gradient-to-b from-transparent via-white/5 to-white/10 dark:to-black/15" 
      />
    </div>
  );
}
