import { Suspense } from "react";

import Image from "next/image";
import type { PortfolioProfile } from "@/lib/data/profile";

function PrimaryAction({ hasProjects }: { hasProjects: boolean }) {
  return (
    <a
      href={hasProjects ? "#mechanics" : "#work"}
      className="bg-luxury-gold px-5 py-3 lg:px-7 font-sans text-sm font-medium tracking-wide text-charcoal-950 transition-colors duration-300 hover:bg-luxury-warm"
    >
      {hasProjects ? "View Projects" : "View Experience"}
    </a>
  );
}

async function StreamAction({ projects }: { projects: Promise<boolean> }) {
  return <PrimaryAction hasProjects={await projects} />;
}

export function Hero({
  profile,
  hasProjects,
}: {
  profile: PortfolioProfile;
  hasProjects: boolean | Promise<boolean>;
}) {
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
      <div className="relative z-10 flex flex-col-reverse items-start gap-6 md:gap-10 md:flex-row md:items-center md:justify-between">
        <div className="min-w-0 max-w-6xl">
          <p className="mb-4 md:mb-6 font-mono text-xs uppercase tracking-[0.3em] text-luxury-gold">
            {profile.role}
          </p>

          <h1 className="font-serif max-w-[8.35em] text-[clamp(2rem,5.25vw,4.75rem)] leading-[1.1] tracking-[-0.025em] text-luxury-ivory [overflow-wrap:anywhere]">
            {profile.display_name || "Engineering Portfolio"}
          </h1>

          <div className="my-5 md:my-8 h-px w-16 bg-luxury-gold/50" />

          <p className="max-w-3xl whitespace-pre-line font-sans text-base sm:text-lg font-light leading-relaxed text-luxury-silver md:text-xl">
            {profile.intro}
          </p>

          <div className="mt-6 flex flex-wrap gap-3 md:mt-10">
            {typeof hasProjects === "boolean" ? (
              <PrimaryAction hasProjects={hasProjects} />
            ) : (
              <Suspense fallback={<PrimaryAction hasProjects={false} />}>
                <StreamAction projects={hasProjects} />
              </Suspense>
            )}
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
          </div>
        </div>
        {profile.portrait_url && (
          <Image
            unoptimized
            width={1024}
            height={1536}
            preload
            className="h-auto w-32 shrink-0 object-contain ring-1 ring-luxury-gold/40 sm:w-40 md:w-[28%] md:max-w-sm"
            alt={profile.display_name}
            src={profile.portrait_url}
          />
        )}
      </div>

      <div
        className="absolute bottom-8 left-1/2 z-10 -translate-x-1/2"
        aria-hidden
      >
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          className="text-luxury-gold"
        >
          <path
            d="M6 9l6 6 6-6"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    </section>
  );
}
