"use client";

import React, { useEffect } from "react";
import { usePathname } from "next/navigation";

export function ScrollAnimationProvider() {
  const pathname = usePathname();

  useEffect(() => {
    // Only run on client
    if (typeof window === "undefined" || !("IntersectionObserver" in window)) {
      return;
    }

    // Mark body as ready for scroll animations
    document.body.classList.add("has-scroll-animations");

    // Helper to register elements for scroll animation
    const registerElements = () => {
      // Find all sections and major structural containers (skip elements with data-no-scroll-entry)
      const sections = document.querySelectorAll(
        "main section:not([data-no-scroll-entry]), main > div:not([data-no-scroll-entry]), .editorial-section:not([data-no-scroll-entry]), footer:not([data-no-scroll-entry])"
      );

      sections.forEach((section) => {
        // Tag the section itself
        if (!section.classList.contains("scroll-entry-registered") && !section.hasAttribute("data-no-scroll-entry")) {
          section.classList.add("scroll-entry", "scroll-entry-registered");
        }

        // Tag section headers (eyebrow + h2 + description container)
        const header = section.querySelector(":scope > div:first-child, :scope > div > h2, :scope h2");
        if (header && !header.classList.contains("scroll-entry-registered") && !header.closest("[data-no-scroll-entry]")) {
          const headerContainer = header.closest("div") || header;
          if (!headerContainer.hasAttribute("data-no-scroll-entry")) {
            headerContainer.classList.add("scroll-entry", "scroll-delay-0", "scroll-entry-registered");
          }
        }

        // Tag grid children (cards, bento blocks, category items, collection items)
        const grids = section.querySelectorAll(".grid");
        grids.forEach((grid) => {
          const children = Array.from(grid.children);
          children.forEach((child, idx) => {
            if (!child.classList.contains("scroll-entry-registered") && !child.hasAttribute("data-no-scroll-entry")) {
              const delayClass =
                idx === 0
                  ? "scroll-delay-75"
                  : idx === 1
                  ? "scroll-delay-150"
                  : idx === 2
                  ? "scroll-delay-225"
                  : idx === 3
                  ? "scroll-delay-300"
                  : "scroll-delay-375";
              child.classList.add("scroll-entry", delayClass, "scroll-entry-registered");
            }
          });
        });

        // Tag standalone CTA containers or prominent banner blocks
        const ctas = section.querySelectorAll(".flex.justify-center, .bento-card, .cta-container");
        ctas.forEach((cta) => {
          if (!cta.classList.contains("scroll-entry-registered") && !cta.hasAttribute("data-no-scroll-entry")) {
            cta.classList.add("scroll-entry", "scroll-delay-150", "scroll-entry-registered");
          }
        });
      });

      // Also observe any elements with explicit .scroll-reveal or .scroll-entry
      const explicitEntries = document.querySelectorAll(".scroll-reveal, [data-scroll-entry]");
      explicitEntries.forEach((el) => {
        if (!el.classList.contains("scroll-entry-registered")) {
          el.classList.add("scroll-entry", "scroll-entry-registered");
        }
      });
    };

    registerElements();

    // IntersectionObserver that enables entry animations "at all times while entering the screen"
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const el = entry.target as HTMLElement;

          if (entry.isIntersecting) {
            // Element entered viewport: trigger smooth entry animation
            el.classList.add("scroll-entered");
          } else {
            // Element left viewport: check if it scrolled past boundary to re-arm animation
            const rect = entry.boundingClientRect;
            const windowHeight = window.innerHeight || document.documentElement.clientHeight;

            // Only remove when completely above or below screen so it doesn't flicker on small jitter
            if (rect.top > windowHeight + 40 || rect.bottom < -40) {
              el.classList.remove("scroll-entered");
            }
          }
        });
      },
      {
        root: null,
        // Trigger as soon as the element starts entering the viewport margin
        rootMargin: "0px 0px -40px 0px",
        threshold: [0, 0.05, 0.15],
      }
    );

    // Attach observer to all registered entries
    const observeAll = () => {
      const allEntries = document.querySelectorAll(".scroll-entry");
      allEntries.forEach((el) => {
        observer.observe(el);
      });
    };

    observeAll();

    // MutationObserver to capture dynamically rendered components or page navigation changes
    const mutationObserver = new MutationObserver(() => {
      registerElements();
      observeAll();
    });

    mutationObserver.observe(document.body, {
      childList: true,
      subtree: true,
    });

    return () => {
      observer.disconnect();
      mutationObserver.disconnect();
    };
  }, [pathname]);

  return null;
}
