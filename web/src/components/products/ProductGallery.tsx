"use client";

import { useState } from "react";
import type { ProductImage } from "@/lib/woo/types";

const FALLBACK: ProductImage = {
  src: "https://images.unsplash.com/photo-1571513722275-4b41940f54b8?q=80&w=800&auto=format&fit=crop",
  alt: "",
};

export function ProductGallery({ images, name }: { images: ProductImage[]; name: string }) {
  const list = images.length ? images : [{ ...FALLBACK, alt: name }];
  const [index, setIndex] = useState(0);
  const current = list[Math.min(index, list.length - 1)];

  return (
    <div className="flex flex-col gap-6">
      <div
        className="aspect-[4/5] bg-paper rounded-xl overflow-hidden border border-border/40 bg-cover bg-center"
        style={{ backgroundImage: `url(${current.src})` }}
        role="img"
        aria-label={current.alt || name}
      />
      {list.length > 1 && (
        <div className="grid grid-cols-4 gap-4">
          {list.map((img, i) => (
            <button
              key={img.src}
              type="button"
              onClick={() => setIndex(i)}
              aria-label={`Show image ${i + 1} of ${list.length}`}
              aria-current={i === index}
              className={`aspect-square bg-paper rounded-xl border bg-cover bg-center transition-colors ${
                i === index ? "border-marigold" : "border-border/40 hover:border-marigold"
              }`}
              style={{ backgroundImage: `url(${img.src})` }}
            />
          ))}
        </div>
      )}
    </div>
  );
}
