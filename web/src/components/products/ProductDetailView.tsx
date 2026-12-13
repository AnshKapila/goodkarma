"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Check, FlaskConical, MessageSquare } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ColorOption {
  name: string;
  hex: string;
  image: string;
}

interface CommentItem {
  id: number;
  author: string;
  date: string;
  text: string;
}

interface ProductDetailViewProps {
  name: string;
  price: string;
  defaultColor: string;
  mainImage: string;
  detailImage: string;
}

const COLOR_OPTIONS: ColorOption[] = [
  {
    name: "Madder Rose",
    hex: "#A4777E",
    image: "/images/products/womens-underwear.jpg",
  },
  {
    name: "Marigold",
    hex: "#C98637",
    image: "/images/products/kids-boys-underwear.jpg",
  },
  {
    name: "Undyed Ecru",
    hex: "#F5F2ED",
    image: "/images/products/mens-underwear.jpg",
  },
];

const INITIAL_COMMENTS: CommentItem[] = [
  {
    id: 1,
    author: "Meera K.",
    date: "2 weeks ago",
    text: "Zero elastic rash and completely breathable even in humid weather. The madder rose shade stayed soft after multiple washes.",
  },
  {
    id: 2,
    author: "Dr. Ananya S.",
    date: "1 month ago",
    text: "I recommend unblended GOTS organic cotton to patients with contact dermatitis. Eliminating synthetic elastane next to skin makes a measurable difference.",
  },
];

export function ProductDetailView({
  name,
  price,
  defaultColor,
  mainImage,
  detailImage,
}: ProductDetailViewProps) {
  const slides = [
    mainImage,
    detailImage,
    "/images/cotton-hand.png",
    "/images/botanical-chemistry-swatches.jpg",
  ];

  const [activeSlide, setActiveSlide] = useState(0);
  const [selectedColor, setSelectedColor] = useState<string>(defaultColor);
  const [hoveredColor, setHoveredColor] = useState<ColorOption | null>(null);
  const [selectedSize, setSelectedSize] = useState<string>("M");
  const [comments, setComments] = useState<CommentItem[]>(INITIAL_COMMENTS);
  const [commentAuthor, setCommentAuthor] = useState("");
  const [commentText, setCommentText] = useState("");

  // Moving slideshow every 3 seconds (pauses while previewing a hovered color)
  useEffect(() => {
    if (hoveredColor) return;
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % slides.length);
    }, 3000);
    return () => clearInterval(timer);
  }, [hoveredColor, slides.length]);

  const displayedImage = hoveredColor ? hoveredColor.image : slides[activeSlide];
  const displayedColorName = hoveredColor ? hoveredColor.name : selectedColor;

  const handleAddComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentAuthor.trim() || !commentText.trim()) return;
    setComments((prev) => [
      {
        id: Date.now(),
        author: commentAuthor.trim(),
        date: "Just now",
        text: commentText.trim(),
      },
      ...prev,
    ]);
    setCommentAuthor("");
    setCommentText("");
  };

  return (
    <div className="flex flex-col w-full pb-28">
      <section className="px-6 pt-8 md:pt-14 max-w-[1400px] mx-auto w-full">
        {/* Mobile-only icon-only Back button */}
        <div className="mb-6 md:hidden">
          <Link
            href="/products"
            aria-label="Back to Collection"
            className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-paper border border-border/60 text-ink hover:bg-ink hover:text-white transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
        </div>

        <div className="grid md:grid-cols-2 gap-12 lg:gap-20">
          {/* Left: Moving Slideshow Gallery */}
          <div className="flex flex-col gap-5">
            <div className="aspect-[4/5] bg-[#F3F2EF] rounded-[20px] p-2 border border-border/60 relative overflow-hidden">
              <div className="w-full h-full rounded-[14px] overflow-hidden relative">
                <img
                  key={displayedImage}
                  src={displayedImage}
                  alt={`${name} — ${displayedColorName}`}
                  className="w-full h-full object-cover object-center transition-all duration-700 ease-[cubic-bezier(0.23,1,0.32,1)] animate-in fade-in"
                />
                {hoveredColor && (
                  <div className="absolute bottom-4 left-4 bg-ink/85 backdrop-blur-md text-white text-xs font-medium px-3.5 py-1.5 rounded-full">
                    Preview: {hoveredColor.name}
                  </div>
                )}
              </div>
            </div>

            {/* Slideshow Thumbnails */}
            <div className="grid grid-cols-4 gap-4">
              {slides.map((thumb, i) => (
                <button
                  type="button"
                  key={i}
                  onClick={() => {
                    setHoveredColor(null);
                    setActiveSlide(i);
                  }}
                  className={`aspect-square bg-[#F3F2EF] rounded-xl border overflow-hidden cursor-pointer transition-all duration-200 ${
                    !hoveredColor && activeSlide === i
                      ? "border-marigold ring-2 ring-marigold/30 scale-[1.02]"
                      : "border-border/50 hover:border-marigold"
                  }`}
                >
                  <img src={thumb} alt={`${name} view ${i + 1}`} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          </div>

          {/* Right: Details */}
          <div className="flex flex-col pt-2 md:pt-6">
            <h1 className="text-h2 font-editorial italic text-ink mb-3">{name}</h1>
            <span className="text-2xl font-medium text-ink mb-6 block">{price}</span>

            <p className="text-p1 text-muted-foreground font-light mb-8 leading-relaxed">
              Crafted from 100% GOTS certified organic cotton and naturally dyed with Earth&apos;s ingredients.
              Designed to let your skin breathe, free from synthetic stretch and harsh chemicals.
            </p>

            {/* Colors with Hover Animation + Name Popup + Color Image Preview */}
            <div className="mb-8">
              <span className="text-sm font-bold text-ink uppercase tracking-widest mb-4 block">
                Color — {displayedColorName}
              </span>
              <div className="flex gap-4">
                {COLOR_OPTIONS.map((opt) => {
                  const isSelected = selectedColor === opt.name;
                  return (
                    <div key={opt.name} className="relative group/color">
                      {/* Hover popup showing color name */}
                      <span className="pointer-events-none absolute -top-9 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-ink px-2.5 py-1 text-[11px] font-medium text-white opacity-0 translate-y-1 group-hover/color:opacity-100 group-hover/color:translate-y-0 transition-all duration-200 shadow-md z-20">
                        {opt.name}
                      </span>
                      <button
                        type="button"
                        aria-label={`Select color ${opt.name}`}
                        onMouseEnter={() => setHoveredColor(opt)}
                        onMouseLeave={() => setHoveredColor(null)}
                        onClick={() => setSelectedColor(opt.name)}
                        className={`w-11 h-11 rounded-full p-1 cursor-pointer transition-all duration-250 ease-out hover:scale-110 ${
                          isSelected
                            ? "border-2 border-ink shadow-sm"
                            : "border-2 border-transparent hover:border-marigold"
                        }`}
                      >
                        <div
                          className="w-full h-full rounded-full border border-black/10"
                          style={{ backgroundColor: opt.hex }}
                        />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Sizes with Hover Animation */}
            <div className="mb-10">
              <div className="flex justify-between items-center mb-4">
                <span className="text-sm font-bold text-ink uppercase tracking-widest">Size</span>
                <Link
                  href="/educate/skin-science"
                  className="text-sm text-muted-foreground hover:text-ink transition-colors underline underline-offset-4 decoration-border"
                >
                  Size &amp; Fit Science
                </Link>
              </div>
              <div className="grid grid-cols-4 gap-3">
                {["XS", "S", "M", "L", "XL", "XXL"].map((size) => {
                  const isActive = selectedSize === size;
                  return (
                    <button
                      type="button"
                      key={size}
                      onClick={() => setSelectedSize(size)}
                      className={`py-3 rounded-xl border text-sm font-medium transition-all duration-200 ease-out hover:-translate-y-0.5 hover:shadow-xs cursor-pointer ${
                        isActive
                          ? "border-ink bg-ink text-white"
                          : "border-border text-ink hover:border-ink hover:bg-ink hover:text-white"
                      }`}
                    >
                      {size}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex items-start">
              <Button variant="primary" icon="bag">
                Add to Bag
              </Button>
            </div>

            {/* Certifications & Features */}
            <div className="mt-10 flex flex-col gap-4 border-t border-border/40 pt-8">
              <div className="flex items-start gap-4">
                <div className="w-6 h-6 rounded-full bg-paper flex items-center justify-center shrink-0 mt-0.5">
                  <Check className="w-3 h-3 text-marigold" />
                </div>
                <p className="text-sm text-muted-foreground">
                  <span className="text-ink font-medium">100% GOTS Cotton.</span> Grown without pesticides, safer for soil and skin.
                </p>
              </div>
              <div className="flex items-start gap-4">
                <div className="w-6 h-6 rounded-full bg-paper flex items-center justify-center shrink-0 mt-0.5">
                  <Check className="w-3 h-3 text-mauve" />
                </div>
                <p className="text-sm text-muted-foreground">
                  <span className="text-ink font-medium">Naturally Dyed.</span> Colors extracted from plants and minerals, 100% cruelty-free.
                </p>
              </div>
              <div className="flex items-start gap-4">
                <div className="w-6 h-6 rounded-full bg-paper flex items-center justify-center shrink-0 mt-0.5">
                  <Check className="w-3 h-3 text-sage" />
                </div>
                <p className="text-sm text-muted-foreground">
                  <span className="text-ink font-medium">Dermatologically Gentle.</span> Unblended breathable cellulose free from synthetic elastane next to skin.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Scientific Knowledge Banner */}
        <div className="mt-20 rounded-[24px] bg-[#FAF7F6] border border-border/60 p-8 md:p-12 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="max-w-[780px]">
            <div className="inline-flex items-center gap-2 text-xs font-inter font-bold uppercase tracking-widest text-marigold mb-3">
              <FlaskConical className="w-4 h-4" />
              <span>Textile &amp; Cutaneous Science</span>
            </div>
            <h2 className="text-h3 font-editorial italic text-ink mb-3">
              Why unblended organic cellulose protects your skin barrier.
            </h2>
            <p className="text-p2 text-muted-foreground font-light leading-relaxed">
              Synthetic innerwear traps localized heat and humidity against the stratum corneum, accelerating epidermal maceration and friction sensitivity. This garment uses 100% unblended GOTS organic cotton with zero elastane and zero petrochemical azo fixatives—allowing continuous convective airflow and pH-balanced comfort.
            </p>
          </div>
          <div className="shrink-0">
            <Button href="/educate/skin-science" variant="secondary">
              Read Skin Science
            </Button>
          </div>
        </div>

        {/* Comments & Community Notes Section */}
        <div className="mt-16 border-t border-border/50 pt-14">
          <div className="flex items-center gap-2.5 mb-2">
            <MessageSquare className="w-5 h-5 text-marigold" />
            <h2 className="text-h3 font-editorial italic text-ink">
              Community Notes &amp; Comments
            </h2>
          </div>
          <p className="text-p2 text-muted-foreground font-light mb-8">
            Share your experience with breathability, comfort, and sensitive-skin wear.
          </p>

          <div className="grid lg:grid-cols-12 gap-10">
            {/* Existing Comments */}
            <div className="lg:col-span-7 flex flex-col gap-4">
              {comments.map((c) => (
                <div
                  key={c.id}
                  className="rounded-2xl bg-paper border border-border/50 p-6 flex flex-col gap-2"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-ink">{c.author}</span>
                    <span className="text-xs text-muted-foreground">{c.date}</span>
                  </div>
                  <p className="text-sm text-muted-foreground font-light leading-relaxed">
                    {c.text}
                  </p>
                </div>
              ))}
            </div>

            {/* Add Comment Form */}
            <form
              onSubmit={handleAddComment}
              className="lg:col-span-5 rounded-2xl bg-[#FAF7F6] border border-border/60 p-6 flex flex-col gap-4 self-start"
            >
              <h3 className="text-lg font-editorial italic text-ink">Leave a Comment</h3>
              <input
                type="text"
                placeholder="Your name"
                value={commentAuthor}
                onChange={(e) => setCommentAuthor(e.target.value)}
                required
                className="w-full rounded-xl border border-border bg-white px-4 py-2.5 text-sm text-ink placeholder:text-muted-foreground/70 focus:outline-none focus:ring-2 focus:ring-marigold/40"
              />
              <textarea
                placeholder="Share how this felt on your skin..."
                rows={3}
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                required
                className="w-full rounded-xl border border-border bg-white px-4 py-2.5 text-sm text-ink placeholder:text-muted-foreground/70 focus:outline-none focus:ring-2 focus:ring-marigold/40 resize-none"
              />
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 rounded-[var(--radius-button)] bg-marigold text-ink hover:bg-[#b57831] h-11 px-5 text-sm font-medium transition-colors cursor-pointer self-start"
              >
                Post Comment
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
}
