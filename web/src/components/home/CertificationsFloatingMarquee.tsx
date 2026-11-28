"use client";

import React from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

interface CertificationItem {
  id: string;
  name: string;
  logoUrl: string;
  href: string;
}

const CERTIFICATIONS: CertificationItem[] = [
  {
    id: "gots",
    name: "GOTS Certified Organic Cotton",
    logoUrl: "/images/certifications/gots-logo.png",
    href: "/educate/certifications#gots",
  },
  {
    id: "brsr",
    name: "BRSR / NGRBC Audited Governance",
    logoUrl: "/images/certifications/brsr-logo.png",
    href: "/educate/certifications#brsr-ngrbc",
  },
  {
    id: "vegan",
    name: "Vegan Botanical Dyes",
    logoUrl: "/images/certifications/vegan-mark.png",
    href: "/educate/certifications#vegan",
  },
];

export function CertificationsFloatingMarquee() {
  // Staggered two-row continuous drift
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
    <section className="relative w-full py-16 md:py-24 overflow-hidden border-y border-border/40 bg-paper/50">
      {/* Background ambient lighting */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[300px] bg-marigold/5 rounded-full blur-[140px] pointer-events-none" />

      {/* Header Container */}
      <div className="px-6 max-w-[1400px] mx-auto w-full text-center mb-10 md:mb-14 relative z-10">
        <span className="text-xs font-inter font-bold uppercase tracking-[0.25em] text-marigold block mb-3">
          Independent Verification
        </span>
        <h2 className="text-3xl sm:text-4xl md:text-5xl font-editorial italic text-ink mb-4">
          Proof you can check. Certified where it counts.
        </h2>
        <p className="text-sm sm:text-base text-muted-foreground font-light max-w-[620px] mx-auto leading-relaxed">
          We back every garment with rigorous third-party audits, organic fiber tracking, and clean chemistry testing.
        </p>
      </div>

      {/* Marquee Row 1: Leftward Floating Motion */}
      <div className="relative w-full overflow-hidden mb-8 group/marquee">
        <div className="flex gap-12 sm:gap-16 md:gap-24 w-max animate-marquee hover:[animation-play-state:paused] py-2 items-center">
          {row1Items.map((item, idx) => (
            <Link
              key={`row1-${idx}`}
              href={item.href}
              className="group flex items-center justify-center p-2 hover:scale-110 transition-transform duration-300 shrink-0 select-none"
              title={item.name}
            >
              <img
                src={item.logoUrl}
                alt={item.name}
                className="w-18 h-18 sm:w-22 sm:h-22 md:w-24 md:h-24 object-contain transition-opacity duration-300 opacity-85 group-hover:opacity-100"
              />
            </Link>
          ))}
        </div>
      </div>

      {/* Marquee Row 2: Rightward Floating Motion */}
      <div className="relative w-full overflow-hidden mb-12 group/marquee">
        <div className="flex gap-12 sm:gap-16 md:gap-24 w-max animate-marquee-reverse hover:[animation-play-state:paused] py-2 items-center">
          {row2Items.map((item, idx) => (
            <Link
              key={`row2-${idx}`}
              href={item.href}
              className="group flex items-center justify-center p-2 hover:scale-110 transition-transform duration-300 shrink-0 select-none"
              title={item.name}
            >
              <img
                src={item.logoUrl}
                alt={item.name}
                className="w-18 h-18 sm:w-22 sm:h-22 md:w-24 md:h-24 object-contain transition-opacity duration-300 opacity-85 group-hover:opacity-100"
              />
            </Link>
          ))}
        </div>
      </div>

      {/* CTA Button to Full Certifications Documentation */}
      <div className="flex justify-center relative z-10 px-6">
        <Button href="/educate/certifications" variant="secondary">
          Explore Verified Certifications
        </Button>
      </div>
    </section>
  );
}
