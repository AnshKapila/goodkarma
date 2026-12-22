"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { ArrowRight, Check } from "lucide-react";
import Link from "next/link";
import { ComparisonSlider } from "@/components/ComparisonSlider";
import { CertificationsFloatingMarquee } from "@/components/home/CertificationsFloatingMarquee";

/**
 * The home page's layout and scroll effects (client-side). The product grid is
 * rendered on the server from WooCommerce and passed in as `collection`.
 */
export function HomeView({ collection }: { collection: ReactNode }) {
  const heroBgRef = useRef<HTMLDivElement>(null);
  const secondSectionRef = useRef<HTMLElement>(null);

  // Maison Evora Hero -> Section 2 sticky curtain + onScrollTarget transform:
  // As Section 2 slides over the sticky Hero (from viewport bottom to viewport top),
  // Hero background smoothly interpolates scale: 1 -> 1.2 and translateY: 0px -> -50px.
  useEffect(() => {
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReducedMotion) return;

    let rafId = 0;
    const updateHeroScrollTransform = () => {
      const bgEl = heroBgRef.current;
      const targetEl = secondSectionRef.current;
      if (!bgEl || !targetEl) return;

      const vh = window.innerHeight || document.documentElement.clientHeight;
      const rect = targetEl.getBoundingClientRect();
      // progress = 0 when Section 2's top is at bottom of viewport (rect.top === vh)
      // progress = 1 when Section 2's top reaches top of viewport (rect.top <= 0)
      const progress = Math.max(0, Math.min(1, (vh - rect.top) / vh));

      const scale = 1 + 0.2 * progress;
      const translateY = -50 * progress;
      bgEl.style.transform = `translate3d(0, ${translateY.toFixed(2)}px, 0) scale(${scale.toFixed(4)})`;
    };

    const onScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(updateHeroScrollTransform);
    };

    updateHeroScrollTransform();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <div className="flex flex-col w-full" data-no-scroll-entry="true">
      
      {/* 1. Hero Section (Sticky Curtain Base, z-0, matching Maison Evora) */}
      <section
        data-no-scroll-entry="true"
        className="sticky top-0 z-0 w-full h-screen min-h-[600px] flex flex-col justify-end p-6 md:p-12 md:pb-16 overflow-hidden"
      >
        <div className="absolute inset-0 bg-[#1d1814] overflow-hidden">
          <div
            ref={heroBgRef}
            className="absolute inset-0 bg-cover bg-[position:68%_center] md:bg-center bg-no-repeat will-change-transform"
            style={{
              backgroundImage: "url('/images/hero-bg.png')",
              transformOrigin: "center center",
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#1d1814]/90 via-[#1d1814]/30 to-transparent md:bg-gradient-to-r md:from-[#1d1814]/85 md:via-[#1d1814]/25 md:to-transparent" />
        </div>

        <div className="relative z-10 w-full max-w-[1400px] mx-auto mb-8 animate-in fade-in slide-in-from-bottom-8 duration-1000 ease-out">
          <div className="max-w-[800px] flex flex-col items-start">
            <h1 className="text-h1 font-editorial italic text-white tracking-tight mb-6 drop-shadow-lg">
              Innerwear that<br/>cares for your skin.
            </h1>
            <p className="text-p1 text-white/90 max-w-[500px] font-light leading-relaxed mb-8">
              Crafted with 100% GOTS certified organic cotton and naturally dyed using the earth's ingredients.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto">
              <Button href="/products" variant="primary" fullWidthMobile={true}>
                Shop the Collection
              </Button>
              <Button href="/educate/skin-science" variant="secondary" fullWidthMobile={true}>
                Discover the Science
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Content Curtain Container sliding cleanly over the sticky Hero (z-10, solid background) */}
      <div className="relative z-10 bg-background flex flex-col gap-16 pb-16 w-full" data-no-scroll-entry="true">

      {/* 2. What Touches Your Skin Shapes Your Skin */}
      <section
        ref={secondSectionRef}
        data-no-scroll-entry="true"
        className="w-full bg-background"
      >
        <div className="px-6 max-w-[1400px] mx-auto w-full flex items-center py-8 md:py-12">
          <div className="grid md:grid-cols-2 gap-12 md:gap-20 items-stretch w-full">
            <div className="text-left flex flex-col justify-center items-start scroll-reveal py-4">
              <h2 className="text-h2 font-editorial italic text-ink mb-6">
                What touches your skin,<br/>shapes your skin.
              </h2>
              <p className="text-p1 text-muted-foreground mb-6 font-light">
                Most of us never think twice about what our underwear is made of. But skin reacts to everything it touches, every single day.
              </p>
              <p className="text-p1 text-ink font-medium mb-8">
                Here's what we test for, so you don't have to wonder.
              </p>
              <Button href="/educate/certifications" variant="primary">
                View Our Certifications
              </Button>
            </div>
            <div className="w-full flex flex-col min-h-[420px] md:min-h-[500px]" data-no-scroll-entry="true">
              <ComparisonSlider 
                leftImage="/images/cotton-hand.png" 
                rightImage="/images/synthetic-hand.jpg"
                leftLabel="100% GOTS Cotton (Breathable)"
                rightLabel="Synthetic (Traps Heat)"
                zoom={1.13}
                enableReveal={true}
                className="aspect-square md:aspect-auto md:h-full md:flex-1 min-h-[420px] md:min-h-[500px]"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 3. Find Your Comfort (Category Section) */}
      <section className="px-6 max-w-[1400px] mx-auto w-full">
        <div className="flex flex-col items-center text-center mb-16">
          <h2 className="text-h2 font-editorial italic mb-4 text-ink">Find your comfort</h2>
          <p className="text-p1 text-muted-foreground">Formulated for the specific needs of your body.</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
          {[
            { 
              title: "Daily Comfort", 
              desc: "Breathable cotton keeping you cool all day.", 
              img: "/images/daily-comfort.jpg",
              position: "bg-top"
            },
            { 
              title: "New Mothers", 
              desc: "Gentle, breathable cotton for sensitive postpartum skin.", 
              img: "/images/new-mothers.jpg",
              position: "bg-top"
            },
            { 
              title: "Fertility & Wellness", 
              desc: "Breathable organic cotton supporting reproductive comfort.", 
              img: "/images/fertility-wellness.jpg",
              position: "bg-top"
            },
            { 
              title: "Little Ones", 
              desc: "Pure, soft cotton for delicate young skin.", 
              img: "/images/little-ones.jpg",
              position: "bg-center"
            }
          ].map((concern) => (
            <Link href="/products" key={concern.title} className="group relative rounded-xl aspect-[3/4] flex flex-col justify-end items-start border border-border/40 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg cursor-pointer text-left overflow-hidden">
              <div className={`absolute inset-0 bg-cover ${concern.position || "bg-center"} transition-transform duration-700 group-hover:scale-105`} style={{ backgroundImage: `url(${concern.img})` }} />
              <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/60 to-ink/15 opacity-95 group-hover:opacity-100 transition-opacity" />
              <div className="relative z-10 p-6 md:p-8 w-full flex flex-col justify-end items-start">
                <span className="font-medium text-xl text-white mb-2 block">{concern.title}</span>
                <span className="text-sm text-white/95 leading-relaxed font-light block mb-4">{concern.desc}</span>
                <div className="inline-flex flex-col items-start gap-1 text-white/90 group-hover:text-amber-200 transition-colors">
                  <span className="text-xs uppercase tracking-widest font-semibold">Explore {concern.title}</span>
                  <span className="h-[1.5px] w-6 bg-marigold transition-all duration-350 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:w-full" />
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 4. Certified (Floating Certifications Marquee) */}
      <CertificationsFloatingMarquee />

      {/* 5. The Collection */}
      <section className="px-6 max-w-[1400px] mx-auto w-full">
        <div className="flex justify-between items-end mb-12">
          <div>
            <h2 className="text-h2 font-editorial italic text-ink mb-3">The Collection</h2>
            <p className="text-p1 text-muted-foreground">A considered range of everyday essentials.</p>
          </div>
          <Button href="/products" variant="tertiary">
            View all
          </Button>
        </div>
        {collection}
      </section>

      {/* 6. Skin Science Teaser */}
      <section
        className="w-full text-white relative overflow-hidden bg-cover bg-center min-h-[460px] md:min-h-0 md:aspect-[16/9] flex items-center"
        style={{ backgroundImage: "url('/images/skin-science-breathing-bg.jpg')" }}
      >
        <div className="absolute inset-0 bg-black/55 md:bg-transparent md:bg-gradient-to-r md:from-black/80 md:via-black/50 md:to-transparent pointer-events-none" />
        <div className="relative z-10 max-w-[1400px] mx-auto w-full px-6 py-16 md:py-24">
          <div className="max-w-[540px] flex flex-col items-start text-left">
            <span className="text-white/90 font-inter font-bold text-xs uppercase tracking-widest mb-6 block">Skin Science</span>
            <h2 className="text-h2 font-editorial italic text-white mb-8 drop-shadow-sm">
              The science of breathing.
            </h2>
            <p className="text-p1 text-white/95 mb-10 font-light max-w-[460px]">
              We design for the body&apos;s largest organ. Discover exactly how synthetic fabrics interact with your skin compared to pure, unblended organic cotton.
            </p>
            <Button href="/educate/skin-science" variant="primary" fullWidthMobile={true}>
              Read the Research
            </Button>
          </div>
        </div>
      </section>

      {/* 7. Our Process (Natural Dyeing) */}
      <section className="px-6 py-6 max-w-[1400px] mx-auto w-full">
        <div className="flex flex-col md:flex-row items-center gap-12 lg:gap-16">
          {/* Left: tall image with floating botanical note chips */}
          <div className="group relative w-full md:flex-1 h-[480px] md:h-[640px] rounded-[24px] md:rounded-[28px] overflow-hidden p-4 md:p-6 flex flex-col justify-end">
            <img
              src="/images/natural-dye-stack.jpg"
              alt="Stack of organic cotton naturally dyed with marigold, madder root and pomegranate"
              className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-105"
              loading="lazy"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-ink/40 via-transparent to-transparent" />
            <div className="relative z-10 flex flex-col gap-2.5 w-full sm:w-[320px]">
              {[
                { color: "#E5A93C", name: "Marigold", note: "Lutein-rich petals rescued from temple offerings." },
                { color: "#9E4736", name: "Madder Root", note: "Natural alizarin for blush rose and terracotta." },
                { color: "#BFA36F", name: "Pomegranate", note: "Upcycled rinds, rich in natural tannins." },
              ].map((chip) => (
                <div
                  key={chip.name}
                  className="flex items-center gap-3.5 px-4 py-3 rounded-[18px] bg-white/45 backdrop-blur-md border border-white/40 shadow-[0_12px_32px_rgba(0,0,0,0.12)]"
                >
                  <span
                    className="w-5 h-5 rounded-full shrink-0"
                    style={{ backgroundColor: chip.color }}
                  />
                  <div className="flex flex-col min-w-0">
                    <span className="text-[14px] font-medium text-ink leading-tight">{chip.name}</span>
                    <span className="text-[12px] text-ink/80 font-light leading-snug line-clamp-2">{chip.note}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right: heading, description, numbered process list, CTA */}
          <div className="w-full md:flex-1 flex flex-col items-start gap-8">
            <div>
              <span className="text-marigold font-inter font-bold text-xs uppercase tracking-widest mb-3 block">Our Process</span>
              <h2 className="text-h2 font-editorial italic text-ink mb-4">
                Colours drawn directly from nature.
              </h2>
              <p className="text-p1 text-muted-foreground font-light max-w-[480px]">
                Marigold, Madder root, and Pomegranate. We use real ingredients to create our palette, ensuring no harmful chemicals ever touch your skin.
              </p>
            </div>

            <div className="w-full flex flex-col">
              {[
                { n: "01", title: "Water Extraction", line: "Botanicals gently simmered at 60°C – 80°C, no petroleum solvents." },
                { n: "02", title: "Mineral Binding", line: "Food-grade alum & iron mordants instead of synthetic resin binders." },
                { n: "03", title: "Circular Effluent", line: "Biologically filtered water returned clean for re-use." },
              ].map((step) => (
                <div
                  key={step.n}
                  className="group/step flex items-center gap-4 px-4 py-4 -mx-4 rounded-[16px] border-b border-border/70 last:border-b-0 hover:bg-ink hover:border-transparent transition-colors duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] cursor-default"
                >
                  <span className="w-9 h-9 rounded-full border border-border flex items-center justify-center text-[13px] font-medium text-muted-foreground shrink-0 group-hover/step:border-white/25 group-hover/step:text-white transition-colors duration-300">
                    {step.n}
                  </span>
                  <div className="flex-1 min-w-0">
                    <span className="block text-[16px] font-medium text-ink group-hover/step:text-white transition-colors duration-300">{step.title}</span>
                    <span className="block text-[13px] text-muted-foreground font-light group-hover/step:text-white/75 transition-colors duration-300">{step.line}</span>
                  </div>
                  <Check className="w-4 h-4 text-marigold shrink-0" strokeWidth={1.75} />
                </div>
              ))}
            </div>

            <Button href="/educate/natural-dyeing" variant="primary">
              Explore the Dye Library
            </Button>
          </div>
        </div>
      </section>

      {/* 8. Science Behind Everyday Life Bento Grid (Beyond The Product) */}
      <section className="px-6 max-w-[1400px] mx-auto w-full">
        <div className="mb-10 max-w-[800px]">
          <span className="text-marigold font-inter font-bold text-xs uppercase tracking-widest mb-3 block">
            GOOD KARMA · BEYOND THE PRODUCT
          </span>
          <h2 className="text-h2 font-editorial italic text-ink leading-tight mb-4">
            The science behind everyday life.
          </h2>
          <p className="text-sm sm:text-base text-muted-foreground font-light leading-relaxed max-w-[700px]">
            From the air we breathe to the products we use, explore the environmental exposures, chemical interactions and scientific questions that shape our understanding of wellbeing.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 auto-rows-[auto] lg:auto-rows-[340px]">
          
          {/* Card 01: What's in Your Daily Routine? (Featured 2x2 Largest Card) */}
          <div className="group relative rounded-[20px] overflow-hidden border border-border/60 md:col-span-2 lg:col-span-2 lg:row-span-2 min-h-[440px] lg:min-h-[704px] p-8 md:p-10 lg:p-12 flex flex-col justify-between items-start text-left shadow-xs bg-ink select-none">
            {/* Full-bleed daily skincare image */}
            <div className="absolute inset-0 z-0 overflow-hidden">
              <img
                src="/images/daily-routine-mirror.jpg"
                alt="Woman applying skincare while looking in a mirror"
                className="w-full h-full object-cover object-center transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-105 motion-reduce:transform-none"
                loading="lazy"
              />
              {/* High contrast gradient scrim ensuring pristine editorial typography readability */}
              <div className="absolute inset-0 bg-gradient-to-t from-ink/95 via-ink/65 to-ink/25" />
            </div>

            <div className="relative z-10 w-full text-left">
              <h3 className="text-2xl sm:text-3xl lg:text-4xl font-editorial italic text-white leading-snug max-w-[500px] text-left">
                What&apos;s in Your Daily Routine?
              </h3>
            </div>

            <div className="relative z-10 pt-6 w-full text-left">
              <p className="text-sm sm:text-base text-white/90 font-light leading-relaxed max-w-[540px] text-left">
                Daily personal-care products drive chemical exposure. Assess how ingredient toxicology, dose, and cumulative frequency determine biological risk.
              </p>
            </div>
          </div>

          {/* Card 02: Chemicals & Hormone Health */}
          <div className="group relative rounded-[20px] overflow-hidden border border-border/60 lg:col-span-1 lg:row-span-1 min-h-[340px] p-7 sm:p-8 flex flex-col justify-between shadow-xs bg-[#FAF7F6] hover:border-marigold/50 transition-colors duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] select-none">
            <div className="absolute inset-0 z-0 overflow-hidden">
              <img
                src="/images/hormone-health-molecules.jpg"
                alt=""
                aria-hidden="true"
                className="w-full h-full object-cover object-center transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-105 motion-reduce:transform-none"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-[#FAF7F6]/92 via-[#FAF7F6]/78 to-[#FAF7F6]/55" />
            </div>
            <div className="relative z-10">
              <h3 className="text-xl sm:text-[22px] font-editorial italic text-ink leading-snug mb-3">
                Chemicals & Hormone Health
              </h3>
              <p className="text-xs sm:text-[13px] text-muted-foreground font-light leading-relaxed">
                Endocrine-disrupting chemicals interfere with hormone signalling pathways, receptor binding, and long-term metabolic health.
              </p>
            </div>
          </div>

          {/* Card 03: Air Pollution & Human Health (Standard 1x1 Card) */}
          <div className="group relative rounded-[20px] overflow-hidden border border-border/60 lg:col-span-1 lg:row-span-1 min-h-[340px] p-7 sm:p-8 flex flex-col justify-between shadow-xs bg-ink select-none">
            <div className="absolute inset-0 z-0 overflow-hidden">
              <img
                src="/images/air-pollution-mask.jpg"
                alt="Woman wearing a protective mask beside traffic in a polluted city"
                className="w-full h-full object-cover object-center transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-105 motion-reduce:transform-none"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-ink/95 via-ink/80 to-ink/40" />
            </div>

            <div className="relative z-10">
              <h3 className="text-xl sm:text-[22px] font-editorial italic text-white leading-snug mb-3">
                Air Pollution & Human Health
              </h3>
              <p className="text-xs sm:text-[13px] text-white/85 font-light leading-relaxed">
                Inhaled PM2.5 and nitrogen dioxide trigger systemic inflammation, oxidative stress, and cutaneous barrier degradation.
              </p>
            </div>
          </div>

          {/* Card 04: The Science of Everyday Exposure */}
          <div className="group relative rounded-[20px] overflow-hidden border border-[#485646]/80 lg:col-span-1 lg:row-span-1 min-h-[340px] p-7 sm:p-8 flex flex-col justify-between shadow-xs bg-[#485646] text-white select-none">
            <div className="absolute inset-0 z-0 overflow-hidden">
              <img
                src="/images/everyday-exposure-skin.jpg"
                alt=""
                aria-hidden="true"
                className="w-full h-full object-cover object-center transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-105 motion-reduce:transform-none"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#263228]/90 via-[#263228]/70 to-[#263228]/40" />
            </div>
            <div className="relative z-10">
              <h3 className="text-xl sm:text-[22px] font-editorial italic text-white leading-snug mb-3">
                The Science of Everyday Exposure
              </h3>
              <p className="text-xs sm:text-[13px] text-white/90 font-light leading-relaxed">
                Evaluating toxicological risk depends on dermal absorption routes, exposure duration, and compound mixture synergy.
              </p>
            </div>
          </div>

          {/* Card 05: Environmental Releases & Pollution */}
          <div className="group relative rounded-[20px] overflow-hidden border border-border/60 lg:col-span-1 lg:row-span-1 min-h-[340px] p-7 sm:p-8 flex flex-col justify-between shadow-xs bg-ink hover:border-marigold/50 transition-colors duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] select-none">
            <div className="absolute inset-0 z-0 overflow-hidden">
              <img
                src="/images/environmental-releases-dye.jpg"
                alt=""
                aria-hidden="true"
                className="w-full h-full object-cover object-center transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-105 motion-reduce:transform-none"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-ink/90 via-ink/75 to-ink/50" />
            </div>
            <div className="relative z-10">
              <h3 className="text-xl sm:text-[22px] font-editorial italic text-white leading-snug mb-3">
                What We Release Into the Environment
              </h3>
              <p className="text-xs sm:text-[13px] text-white/85 font-light leading-relaxed">
                Textile wastewater effluent, chemical persistence, and industrial disposal determine post-consumer environmental toxicity.
              </p>
            </div>
          </div>

        </div>
      </section>

      {/* 9. Doctor Trust (In dialogue with clinicians) */}
      <section className="px-6 max-w-[1400px] mx-auto w-full">
        <div
          className="rounded-xl overflow-hidden text-white flex items-center shadow-xl relative min-h-[460px] bg-cover bg-center"
          style={{ backgroundImage: "url('/images/doctor-dialogue-bg.jpg')" }}
        >
          <div className="absolute inset-0 bg-gradient-to-r from-black/55 via-black/25 to-transparent pointer-events-none" />

          {/* Left: Eyebrow, Heading, Subheading, Button */}
          <div className="p-8 md:p-14 lg:p-20 relative z-10 flex flex-col justify-center max-w-[620px]">
            <span className="text-white/80 font-inter font-bold text-xs uppercase tracking-widest mb-4 block">
              Clinical Partnership
            </span>
            <h2 className="text-h2 font-editorial italic text-white mb-6 leading-tight drop-shadow-sm">
              In dialogue with clinicians.
            </h2>
            <p className="text-p1 text-white/90 mb-10 max-w-[500px] font-light leading-relaxed">
              Valued by doctors and wellness practitioners for patients who benefit from unblended, breathable organic cotton. Backed by verified global standards.
            </p>
            <div>
              <Button href="/educate/for-doctors" variant="primary" fullWidthMobile={true}>
                Explore Clinical Resources
              </Button>
            </div>
          </div>

        </div>
      </section>

      {/* 10. In Motion (Short Content) */}
      <section className="px-6 max-w-[1400px] mx-auto w-full">
        <div className="flex justify-between items-end mb-12">
          <h2 className="text-h2 font-editorial italic text-ink">In Motion</h2>
          <Button href="#" variant="tertiary">
            Follow our journey
          </Button>
        </div>
        
        <div className="flex overflow-x-auto md:grid md:grid-cols-4 gap-6 pb-6 -mx-6 px-6 md:mx-0 md:px-0 snap-x [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {[
            "Breathability Test: Cotton vs Synthetic",
            "How we dye with Marigold",
            "Why your skin needs a break",
            "Behind the scenes: Spinning the yarn"
          ].map((title, i) => (
            <div key={i} className="min-w-[280px] w-[75vw] sm:w-[50vw] md:w-auto md:min-w-0 aspect-[9/16] rounded-xl relative overflow-hidden group cursor-pointer snap-center bg-paper flex-shrink-0 shadow-sm hover:shadow-lg transition-all duration-500">
              <div 
                className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1571513722275-4b41940f54b8?q=80&w=800&auto=format&fit=crop')] bg-cover bg-center transition-transform duration-1000 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-ink/90 via-ink/20 to-transparent opacity-80 group-hover:opacity-90 transition-opacity duration-500" />
              
              <div className="absolute inset-0 flex flex-col justify-between p-6">
                <div className="w-12 h-12 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center border border-white/30 text-white self-end group-hover:bg-white group-hover:text-ink transition-colors duration-300">
                  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" className="ml-1"><polygon points="5 3 19 12 5 21 5 3"></polygon></svg>
                </div>
                <h3 className="text-p2 font-medium text-white leading-snug drop-shadow-md group-hover:text-marigold transition-colors duration-300">{title}</h3>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 11. Recent thoughts (Blog) */}
      <section className="px-6 max-w-[1400px] mx-auto w-full">
        <h2 className="text-h2 font-editorial italic text-ink mb-12 text-center md:text-left">Recent thoughts</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10 md:gap-12">
          {[
            { title: "Why natural dye matters for sensitive skin", cat: "Skin Science", img: "https://images.unsplash.com/photo-1556228578-0d85b1a4d571?q=80&w=800&auto=format&fit=crop" },
            { title: "The reality of 'synthetic stretch' in modern wear", cat: "Materials", img: "https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?q=80&w=800&auto=format&fit=crop" },
            { title: "GOTS certification and what it actually means", cat: "Standards", img: "https://images.unsplash.com/photo-1598466858925-502a90105eec?q=80&w=800&auto=format&fit=crop" }
          ].map((article, i) => (
            <Link href="/educate/skin-science" key={i} className="group cursor-pointer flex flex-col">
              <div 
                className="aspect-[4/3] bg-paper rounded-xl mb-6 flex items-center justify-center border border-border/30 overflow-hidden relative bg-cover bg-center shadow-sm group-hover:shadow-md transition-all duration-500"
                style={{ backgroundImage: `url(${article.img})` }}
              >
                <div className="absolute inset-0 bg-ink/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              </div>
              <span className="text-marigold font-inter font-bold text-xs uppercase tracking-widest mb-3 block">{article.cat}</span>
              <h3 className="text-h3 font-medium text-ink mb-3 group-hover:text-marigold transition-colors">{article.title}</h3>
              <p className="text-p3 text-muted-foreground flex items-center gap-2 font-medium">
                Read article <ArrowRight className="w-4 h-4 group-hover:translate-x-1.5 transition-transform duration-300" />
              </p>
            </Link>
          ))}
        </div>
      </section>

      </div>
    </div>
  );
}
