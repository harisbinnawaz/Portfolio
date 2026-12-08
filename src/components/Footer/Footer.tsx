"use client";

import type { PortfolioProfile } from "@/lib/data/profile";

export function Footer({ profile }: { profile: PortfolioProfile }) {
  const year = new Date().getFullYear();
  const links = [
    { label: "GitHub", href: profile.github_url },
    { label: "LinkedIn", href: profile.linkedin_url },
  ].filter(link => link.href);

  return (
    <footer id="contact" className="px-6 pb-8 pt-section md:px-16 lg:px-24">
      <div className="grid gap-12 lg:grid-cols-2 lg:gap-16">
        <div>
          <h2 className="font-serif text-2xl text-luxury-ivory">{profile.display_name}</h2>
          <p className="mt-2 font-sans text-sm text-luxury-silver/70">
            {profile.role}
          </p>
          <p className="mt-4 font-sans text-sm font-light text-luxury-warm/70">
            {profile.degree}
          </p>
          <p className="font-sans text-sm font-light text-luxury-warm/70">
            {profile.university}
          </p>
          <p className="mt-2 font-mono text-xs text-luxury-silver/50">{profile.cgpa && `CGPA: ${profile.cgpa}`}</p>

          <ul className="mt-8 space-y-3">
            {links.map((link) => (
              <li key={link.label}>
                <a
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center gap-3 text-luxury-warm/80 transition-colors hover:text-luxury-gold"
                >
                  <span className="font-mono text-xs uppercase tracking-widest text-luxury-gold/60">
                    {link.label}
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>

        {profile.contact_email && (
          <a className="self-start text-luxury-gold underline" href={`mailto:${profile.contact_email}`}>
            Email {profile.contact_email}
          </a>
        )}
      </div>

      <div className="divider my-10" />

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <p className="font-mono text-xs text-luxury-silver/30">
          © {year} {profile.display_name}. All rights reserved.
        </p>
        <p className="font-mono text-xs text-luxury-silver/30">Crafted with precision.</p>
      </div>
    </footer>
  );
}
