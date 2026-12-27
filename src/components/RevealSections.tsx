"use client";

import { useEffect } from "react";

// Observe after the lower sections stream in. Nothing starts hidden.
export function RevealSections() {
  useEffect(() => {
    if (
      !("IntersectionObserver" in window) ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    // Let the heading enter the viewport before starting the one-time reveal.
    const inset = Math.min(140, Math.round(window.innerHeight * 0.16));
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add("revealed");
          observer.unobserve(entry.target);
        }
      },
      { rootMargin: `0px 0px -${inset}px` },
    );
    document
      .querySelectorAll(
        ".portfolio > section:not(.introduction), .portfolio > footer",
      )
      .forEach((element) => {
        if (element.getBoundingClientRect().top >= window.innerHeight - inset)
          observer.observe(element);
      });
    return () => observer.disconnect();
  }, []);
  return null;
}
