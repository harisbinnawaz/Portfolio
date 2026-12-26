"use client";

import Image from "next/image";
import type { PortfolioProfile } from "@/lib/data/profile";

import { motion } from "framer-motion";
import {
  fadeUpVariant,
  staggerContainer,
  useReducedMotion,
} from "@/lib/motion";

const GRAIN_SVG = encodeURIComponent(
  `<svg viewBox="0 0 256 256" xmlns="http://www.w3.org/2000/svg"><filter id="n"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="4" stitchTiles="stitch"/></filter><rect width="100%" height="100%" filter="url(#n)" opacity="1"/></svg>`,
);

export function Hero({
  profile,
  hasProjects,
}: {
  profile: PortfolioProfile;
  hasProjects: boolean;
}) {
  const reducedMotion = useReducedMotion();

  return (
    <section
      className="relative flex min-h-[85svh] flex-col justify-center overflow-hidden px-6 pb-16 pt-24 md:px-16 lg:px-24"
      aria-label="Introduction"
    >
      <div
        className="pointer-events-none absolute inset-0 bg-charcoal-950"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 80% 60% at 50% -10%, rgba(184,156,110,0.06) 0%, transparent 60%)",
        }}
        aria-hidden
      />
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage: `url("data:image/svg+xml,${GRAIN_SVG}")`,
          backgroundRepeat: "repeat",
          backgroundSize: "128px 128px",
        }}
        aria-hidden
      />

      <div className="relative z-10 flex flex-col-reverse items-start gap-6 md:gap-10 md:flex-row md:items-center md:justify-between">
        <motion.div
          className="min-w-0 max-w-6xl"
          variants={staggerContainer}
          initial={reducedMotion ? false : "hidden"}
          animate="visible"
        >
          <motion.p
            variants={fadeUpVariant}
            className="mb-4 md:mb-6 font-mono text-xs uppercase tracking-[0.3em] text-luxury-gold"
          >
            {profile.role}
          </motion.p>

          <motion.h1
            variants={fadeUpVariant}
            className={`font-serif leading-[1.05] text-luxury-ivory ${profile.portrait_url ? "text-[clamp(2.25rem,6.15vw,6rem)]" : "text-[clamp(2.5rem,7.4vw,6.75rem)]"}`}
          >
            {profile.display_name || "Engineering Portfolio"}
          </motion.h1>

          <motion.div
            variants={fadeUpVariant}
            className="my-5 md:my-8 h-px w-16 bg-luxury-gold/50"
          />

          <motion.p
            variants={fadeUpVariant}
            className="max-w-3xl whitespace-pre-line font-sans text-base sm:text-lg font-light leading-relaxed text-luxury-silver md:text-xl"
          >
            {profile.intro}
          </motion.p>

          <motion.div
            variants={fadeUpVariant}
            className="mt-6 flex flex-wrap gap-3 md:mt-10"
          >
            <a
              href={hasProjects ? "#mechanics" : "#work"}
              className="bg-luxury-gold px-5 py-3 lg:px-7 font-sans text-sm font-medium tracking-wide text-charcoal-950 transition-colors duration-300 hover:bg-luxury-warm"
            >
              {hasProjects ? "View Projects" : "View Experience"}
            </a>
            {profile.resume_url && (
              <a
                href={profile.resume_url}
                download
                className="border border-luxury-warm/30 px-5 py-3 lg:px-7 font-sans text-sm font-light tracking-wide text-luxury-warm/70 transition-all duration-300 hover:border-luxury-warm hover:text-luxury-warm"
              >
                Download CV
              </a>
            )}
            {profile.linkedin_url && (
              <a
                className="py-3 text-sm text-luxury-gold hover:underline sm:px-4"
                href={profile.linkedin_url}
                rel="noreferrer"
              >
                LinkedIn ↗
              </a>
            )}
          </motion.div>
        </motion.div>
        {profile.portrait_url && (
          <Image
            unoptimized
            width={1024}
            height={1536}
            loading="eager"
            className="h-auto w-32 shrink-0 object-contain ring-1 ring-luxury-gold/40 sm:w-40 md:w-[28%] md:max-w-sm"
            alt={profile.display_name}
            src={profile.portrait_url}
          />
        )}
      </div>

      <motion.div
        className="absolute bottom-8 left-1/2 z-10 -translate-x-1/2"
        initial={reducedMotion ? false : { opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.2, duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        aria-hidden
      >
        <motion.svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          className="text-luxury-gold"
          animate={reducedMotion ? undefined : { y: [0, 6, 0] }}
          transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
        >
          <path
            d="M6 9l6 6 6-6"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </motion.svg>
      </motion.div>
    </section>
  );
}
