import { Suspense } from "react";

import Image from "next/image";
import type { PortfolioProfile } from "@/lib/data/profile";

function PrimaryAction({ hasProjects }: { hasProjects: boolean }) {
  return (
    <a
      href={hasProjects ? "#mechanics" : "#work"}
      className="bg-luxury-ivory px-5 py-3 lg:px-7 font-sans text-sm font-medium tracking-wide text-charcoal-950 transition-colors duration-300 hover:bg-luxury-gold"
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
      className="paper introduction relative flex min-h-[85svh] flex-col justify-center overflow-hidden px-6 pb-12 md:pb-16 pt-28 md:pt-32 md:px-16 lg:px-24"
      aria-label="Introduction"
    >
      <div className="relative z-10 mx-auto w-full max-w-[1408px] flex flex-col-reverse items-center gap-9 md:gap-12 md:flex-row md:items-center md:justify-between">
        <div className="hero-copy min-w-0 max-w-6xl">
          <p className="mb-4 md:mb-5 font-sans font-medium text-xs uppercase tracking-[0.16em] text-balance text-luxury-gold">
            {profile.role}
          </p>

          <h1 className="font-serif max-w-[8.35em] text-[clamp(2rem,5.25vw,4.75rem)] leading-[1.1] tracking-[-0.025em] text-luxury-ivory [overflow-wrap:anywhere]">
            {profile.display_name || "Engineering Portfolio"}
          </h1>

          <div className="hero-rule my-5 md:my-7 h-px w-16 bg-luxury-gold" />

          <p className="max-w-[62ch] whitespace-pre-line font-sans text-base leading-relaxed text-luxury-silver lg:text-lg">
            {profile.intro}
          </p>

          <div className="hero-actions mt-6 flex flex-wrap gap-3 md:mt-8">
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
                className="border border-luxury-warm/30 px-5 py-3 lg:px-7 font-sans text-sm font-medium tracking-wide text-luxury-warm transition-all duration-300 hover:border-luxury-warm hover:text-luxury-warm"
              >
                Download CV
              </a>
            )}
            {profile.linkedin_url && (
              <a
                className="py-3 text-sm font-medium text-luxury-gold hover:underline sm:px-4"
                href={profile.linkedin_url}
                rel="noreferrer"
              >
                LinkedIn ↗
              </a>
            )}
          </div>
        </div>
        {profile.portrait_url && (
          <div className="portrait">
            <svg viewBox="-100 -60 800 840" fill="none" aria-hidden="true">
              <g>
                {Array.from({ length: 13 }, (_, i) => (
                  <ellipse
                    key={i}
                    cx="300"
                    cy="360"
                    rx={232 + i * 7}
                    ry={332 + i * 5}
                    transform={`rotate(${20 + i * 3} 300 360)`}
                  />
                ))}
              </g>
            </svg>
            <Image
              unoptimized
              width={1024}
              height={1536}
              preload
              className="relative h-auto w-full object-contain"
              alt={profile.display_name}
              src={profile.portrait_url}
            />
          </div>
        )}
      </div>
    </section>
  );
}
