"use client";

import React from "react";
import Link from "next/link";
import { ArrowUpRight, ShieldCheck, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";

interface CertificationItem {
  id: string;
  name: string;
  tagline: string;
  badge: string;
  logoUrl?: string;
  iconName?: string;
  href: string;
}

const ALL_CERTIFICATIONS: CertificationItem[] = [
  {
    id: "gots",
    name: "GOTS Certified",
    tagline: "100% Certified Organic Cotton Fiber (License CU-851952)",
    badge: "Organic Fiber",
    logoUrl: "/images/certifications/gots-logo.png",
    href: "/educate/certifications#gots",
  },
  {
    id: "oeko-tex",
    name: "OEKO-TEX Standard 100",
    tagline: "Tested for 300+ toxic substances & endocrine disruptors",
    badge: "Chemical Safety",
    href: "/educate/certifications#oeko-tex",
  },
  {
    id: "vegan",
    name: "Vegan Botanical Dyes",
    tagline: "100% Plant & Earth Mineral Extracts · Zero animal inputs",
    badge: "Cruelty Free",
    logoUrl: "/images/certifications/vegan-mark.png",
    href: "/educate/certifications#vegan",
  },
  {
    id: "brsr",
    name: "BRSR / NGRBC",
    tagline: "Audited ESG Governance, fair living wages & worker safety",
    badge: "Social Governance",
    logoUrl: "/images/certifications/brsr-logo.png",
    href: "/educate/certifications#brsr-ngrbc",
  },
  {
    id: "dermatology",
    name: "Dermatologically Tested",
    tagline: "Hypoallergenic, non-occlusive & safe for reactive skin",
    badge: "Clinical Safety",
    href: "/educate/skin-science",
  },
  {
    id: "cellulose",
    name: "100% Pure Cellulose",
    tagline: "Zero elastane filaments · Zero microplastic shed against skin",
    badge: "Fiber Purity",
    href: "/educate/skin-science#trade-offs",
  },
  {
    id: "water",
    name: "Biological Water Treatment",
    tagline: "Closed-loop microbial remediation returning clean water to soil",
    badge: "Water Stewardship",
    href: "/educate/natural-dyeing#manifesto",
  },
];

export function CertificationsFloatingMarquee() {
  // Staggered two-row marquee drift inspired by Framer's floating testimonials ("Hear it from our yogis")
  const row1 = ALL_CERTIFICATIONS.slice(0, 4);
  const row2 = [...ALL_CERTIFICATIONS.slice(4), ...ALL_CERTIFICATIONS.slice(0, 3)];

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
      <div className="relative w-full overflow-hidden mb-4 group/marquee">
        <div className="flex gap-4 sm:gap-6 w-max animate-marquee hover:[animation-play-state:paused] py-2">
          {[...row1, ...row1, ...row1, ...row1].map((item, idx) => (
            <Link
              key={`row1-${idx}`}
              href={item.href}
              className="group flex items-center gap-4 bg-white/95 backdrop-blur-md px-5 py-3.5 rounded-2xl border border-border/60 hover:border-marigold/60 shadow-2xs hover:shadow-lg transition-all duration-300 min-w-[300px] sm:min-w-[360px] max-w-[420px] select-none"
            >
              <div className="w-11 h-11 rounded-xl bg-paper border border-border/40 p-2 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform overflow-hidden">
                {item.logoUrl ? (
                  <img
                    src={item.logoUrl}
                    alt={item.name}
                    className="w-full h-full object-contain"
                  />
                ) : (
                  <ShieldCheck className="w-5 h-5 text-marigold" />
                )}
              </div>
              <div className="flex-1 min-w-0 text-left">
                <div className="flex items-center gap-2 mb-0.5">
                  <span className="text-sm font-semibold text-ink group-hover:text-marigold transition-colors truncate">
                    {item.name}
                  </span>
                  <span className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground bg-paper px-2 py-0.5 rounded-full border border-border/40 shrink-0">
                    {item.badge}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground font-light line-clamp-1 leading-snug">
                  {item.tagline}
                </p>
              </div>
              <ArrowUpRight className="w-4 h-4 text-muted-foreground/60 group-hover:text-marigold transition-colors shrink-0" />
            </Link>
          ))}
        </div>
      </div>

      {/* Marquee Row 2: Rightward Floating Motion (Opposite Drift) */}
      <div className="relative w-full overflow-hidden mb-10 group/marquee">
        <div className="flex gap-4 sm:gap-6 w-max animate-marquee-reverse hover:[animation-play-state:paused] py-2">
          {[...row2, ...row2, ...row2, ...row2].map((item, idx) => (
            <Link
              key={`row2-${idx}`}
              href={item.href}
              className="group flex items-center gap-4 bg-white/95 backdrop-blur-md px-5 py-3.5 rounded-2xl border border-border/60 hover:border-marigold/60 shadow-2xs hover:shadow-lg transition-all duration-300 min-w-[300px] sm:min-w-[360px] max-w-[420px] select-none"
            >
              <div className="w-11 h-11 rounded-xl bg-paper border border-border/40 p-2 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform overflow-hidden">
                {item.logoUrl ? (
                  <img
                    src={item.logoUrl}
                    alt={item.name}
                    className="w-full h-full object-contain"
                  />
                ) : (
                  <CheckCircle2 className="w-5 h-5 text-sage" />
                )}
              </div>
              <div className="flex-1 min-w-0 text-left">
                <div className="flex items-center gap-2 mb-0.5">
                  <span className="text-sm font-semibold text-ink group-hover:text-marigold transition-colors truncate">
                    {item.name}
                  </span>
                  <span className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground bg-paper px-2 py-0.5 rounded-full border border-border/40 shrink-0">
                    {item.badge}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground font-light line-clamp-1 leading-snug">
                  {item.tagline}
                </p>
              </div>
              <ArrowUpRight className="w-4 h-4 text-muted-foreground/60 group-hover:text-marigold transition-colors shrink-0" />
            </Link>
          ))}
        </div>
      </div>

      {/* CTA Button to Full Certifications Documentation */}
      <div className="flex justify-center relative z-10 px-6">
        <Button href="/educate/certifications" variant="secondary" className="group">
          Explore All Verified Certifications
          <ArrowUpRight className="w-4 h-4 ml-2 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
        </Button>
      </div>
    </section>
  );
}
