"use client";

import React from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { CollectionProduct } from "@/data/collection-products";

interface ProductCardProps {
  product: CollectionProduct;
}

/**
 * ProductCard modeled after the `irresistible-sphinx-977335.framer.app` card architecture:
 * - Outer card frame: rounded-[20px], p-2 (8px), crisp white surface with subtle border & -6px hover lift
 * - Nested Media frame: rounded-[14px], aspect-[4/5] (0.8 / 1), p-2.5 (10px), warm #F3F2EF surface
 *   - Base Photo layer scaling 1 -> 1.05 on hover (250ms cubic-bezier(0.23, 1, 0.32, 1))
 *   - Secondary Hover Photo layer cross-fading with blur(4px) -> blur(0px) and scale 1 -> 1.05
 *   - Top-right 34x34 circular Arrow badge (white/ink -> ink/white on hover)
 * - Bottom Info bar: pt-3.5 px-2 pb-1.5, items-end, gap-3
 *   - Left Texts stack: 1-line clamped product title + 13px Meta row (color swatch/label • category)
 *   - Right Price badge: h-8 (32px), px-[11px], rounded-[9px], warm #F3F2EF pill
 */
export function ProductCard({ product }: ProductCardProps) {
  return (
    <Link
      href={`/products/${product.slug}`}
      className="group flex flex-col w-full rounded-[20px] bg-white p-2 border border-border/70 shadow-[0_2px_10px_rgba(17,17,17,0.03)] hover:shadow-[0_14px_34px_rgba(17,17,17,0.08)] hover:-translate-y-1.5 transition-all duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] cursor-pointer select-none"
    >
      {/* Nested Media Frame */}
      <div className="relative w-full aspect-[4/5] rounded-[14px] bg-[#F3F2EF] overflow-hidden p-2.5 flex justify-end items-start">
        {/* Base Photo */}
        <img
          src={product.image}
          alt={product.name}
          loading="lazy"
          className="absolute inset-0 w-full h-full object-cover object-center transition-transform duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:scale-105"
        />

        {/* Secondary Photo (Hover macro fabric detail reveal with 4px -> 0px de-blur) */}
        {product.hoverImage && (
          <img
            src={product.hoverImage}
            alt={`${product.name} organic fabric detail`}
            loading="lazy"
            className="absolute inset-0 w-full h-full object-cover object-center opacity-0 blur-[4px] scale-100 group-hover:opacity-100 group-hover:blur-0 group-hover:scale-105 transition-all duration-300 ease-[cubic-bezier(0.23,1,0.32,1)]"
          />
        )}

        {/* Top-Right Circular Arrow Badge (34x34px) */}
        <div className="relative z-10 w-[34px] h-[34px] rounded-full bg-white/95 text-ink flex items-center justify-center shadow-xs group-hover:bg-ink group-hover:text-white transition-colors duration-250 ease-[cubic-bezier(0.23,1,0.32,1)]">
          <ArrowUpRight className="w-4 h-4 transition-transform duration-250 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5" strokeWidth={1.8} />
        </div>
      </div>

      {/* Bottom Info Row */}
      <div className="w-full flex items-end justify-between gap-3 pt-3.5 px-2 pb-1.5">
        {/* Texts Column */}
        <div className="flex-1 min-w-0 flex flex-col items-start gap-[3px]">
          <h3 className="text-[15px] font-medium text-ink leading-snug line-clamp-1 group-hover:text-marigold transition-colors duration-200">
            {product.name}
          </h3>
          {/* Meta Row: Dye Color + 3px Dot + Category */}
          <div className="flex items-center gap-1.5 text-[13px] text-[#6B6A66] leading-[1.4] truncate max-w-full">
            <span
              className="w-2.5 h-2.5 rounded-full border border-black/10 shrink-0"
              style={{ backgroundColor: product.colorHex }}
            />
            <span className="truncate">{product.color}</span>
            <span className="w-[3px] h-[3px] rounded-full bg-[#D6D4CE] shrink-0" />
            <span className="truncate">{product.category}</span>
          </div>
        </div>

        {/* Price Pill Badge (32px height, 9px radius) */}
        <div className="h-8 px-[11px] rounded-[9px] bg-[#F3F2EF] flex items-center justify-center shrink-0">
          <span className="text-[14px] font-medium text-ink tracking-tight">
            {product.price}
          </span>
        </div>
      </div>
    </Link>
  );
}
