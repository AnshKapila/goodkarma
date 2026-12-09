"use client";

import React from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

interface CertificationItem {
  id: string;
  name: string;
  meaning: string;
  logoUrl: string;
  href: string;
}

const CERTIFICATIONS: CertificationItem[] = [
  {
    id: "gots",
    name: "GOTS Certified",
    meaning: "100% certified organic cotton fiber & clean processing",
    logoUrl: "/images/certifications/gots-logo.png",
    href: "/educate/certifications#gots",
  },
  {
    id: "brsr",
    name: "BRSR / NGRBC",
    meaning: "Audited ESG governance, fair wages & worker safety",
    logoUrl: "/images/certifications/brsr-logo.png",
    href: "/educate/certifications#brsr-ngrbc",
  },
  {
    id: "vegan",
    name: "Vegan Botanical Dyes",
    meaning: "100% plant & earth mineral pigments, zero animal inputs",
    logoUrl: "/images/certifications/vegan-mark.png",
    href: "/educate/certifications#vegan",
  },
];

export function CertificationsFloatingMarquee() {
  // Staggered two-row continuous drift (matching Namaste Studios compact 44px-51px logo + text pair)
  const row1Items = [
    ...CERTIFICATIONS,
    ...CERTIFICATIONS,
    ...CERTIFICATIONS,
    ...CERTIFICATIONS,
  ];
  const row2Items = [
    CERTIFICATIONS[2],
    CERTIFICATIONS[0],
    CERTIFICATIONS[1],
    CERTIFICATIONS[2],
    CERTIFICATIONS[0],
    CERTIFICATIONS[1],
    CERTIFICATIONS[2],
    CERTIFICATIONS[0],
    CERTIFICATIONS[1],
    CERTIFICATIONS[2],
    CERTIFICATIONS[0],
    CERTIFICATIONS[1],
  ];

  return (
    <section className="relative w-full py-16 md:py-24 overflow-hidden bg-paper/50">
      {/* Background ambient lighting */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[300px] bg-marigold/5 rounded-full blur-[140px] pointer-events-none" />

      {/* Header Container: Left-aligned H2 heading + Right-aligned CTA button */}
      <div className="px-6 max-w-[1400px] mx-auto w-full mb-12 md:mb-14 relative z-10 flex flex-col md:flex-row md:items-end md:justify-between gap-6">
        <div className="text-left flex-1 min-w-0">
          <span className="text-xs font-inter font-bold uppercase tracking-[0.25em] text-marigold block mb-3">
            Independent Verification
          </span>
          <h2 className="text-h2 font-editorial italic text-ink mb-3">
            Proof you can check. Certified where it counts.
          </h2>
          <p className="text-p1 text-muted-foreground font-light max-w-[680px] leading-relaxed">
            We back every garment with rigorous third-party audits, organic fiber tracking, and clean chemistry testing.
          </p>
        </div>

        <div className="shrink-0 flex md:justify-end items-end">
          <Button href="/educate/certifications" variant="secondary">
            Explore Verified Certifications
          </Button>
        </div>
      </div>

      {/* Marquee Row 1: Leftward Floating Motion (Compact logo + meaning text, zero borders) */}
      <div className="relative w-full overflow-hidden mb-5 group/marquee">
        <div className="flex gap-8 sm:gap-12 md:gap-14 w-max animate-marquee hover:[animation-play-state:paused] py-1.5 items-center">
          {row1Items.map((item, idx) => (
            <Link
              key={`row1-${idx}`}
              href={item.href}
              className="group flex items-center gap-3.5 px-3 py-2 rounded-full bg-white/75 backdrop-blur-sm hover:bg-white transition-all duration-300 shrink-0 select-none"
            >
              <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-full overflow-hidden flex items-center justify-center shrink-0 p-1 bg-white/90">
                <img
                  src={item.logoUrl}
                  alt={item.name}
                  className="w-full h-full object-contain transition-transform duration-300 group-hover:scale-105"
                />
              </div>
              <div className="flex flex-col items-start text-left pr-3">
                <span className="text-[13px] font-semibold text-ink group-hover:text-marigold transition-colors leading-tight">
                  {item.name}
                </span>
                <span className="text-[12px] text-muted-foreground font-light leading-snug whitespace-nowrap">
                  {item.meaning}
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* Marquee Row 2: Rightward Floating Motion (Compact logo + meaning text, zero borders) */}
      <div className="relative w-full overflow-hidden group/marquee">
        <div className="flex gap-8 sm:gap-12 md:gap-14 w-max animate-marquee-reverse hover:[animation-play-state:paused] py-1.5 items-center">
          {row2Items.map((item, idx) => (
            <Link
              key={`row2-${idx}`}
              href={item.href}
              className="group flex items-center gap-3.5 px-3 py-2 rounded-full bg-white/75 backdrop-blur-sm hover:bg-white transition-all duration-300 shrink-0 select-none"
            >
              <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-full overflow-hidden flex items-center justify-center shrink-0 p-1 bg-white/90">
                <img
                  src={item.logoUrl}
                  alt={item.name}
                  className="w-full h-full object-contain transition-transform duration-300 group-hover:scale-105"
                />
              </div>
              <div className="flex flex-col items-start text-left pr-3">
                <span className="text-[13px] font-semibold text-ink group-hover:text-marigold transition-colors leading-tight">
                  {item.name}
                </span>
                <span className="text-[12px] text-muted-foreground font-light leading-snug whitespace-nowrap">
                  {item.meaning}
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
