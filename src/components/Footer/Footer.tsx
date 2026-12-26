import type { PortfolioProfile } from "@/lib/data/profile";
import { ArrowUpRight, Mail } from "lucide-react";
export function Footer({ profile: p }: { profile: PortfolioProfile }) {
  const links = [
    {
      label: p.contact_email,
      href: p.contact_email ? "mailto:" + p.contact_email : "",
      email: true,
    },
    { label: "LinkedIn", href: p.linkedin_url },
    { label: "GitHub", href: p.github_url },
  ].filter((l) => l.href);
  return (
    <footer
      id="contact"
      className="bg-charcoal-900 px-6 pt-14 pb-8 md:px-16 lg:px-24"
    >
      <div className="flex flex-wrap items-center justify-between gap-7">
        <div>
          <h2 className="font-serif text-display-lg text-luxury-ivory">
            {p.contact_heading || "Contact"}
          </h2>
          <p className="mt-3 text-luxury-silver">{p.display_name}</p>
        </div>
        <div className="flex min-w-0 flex-wrap gap-4">
          {links.map((l) => (
            <a
              key={l.href}
              href={l.href}
              rel="noreferrer"
              className={`inline-flex max-w-full items-center border border-luxury-gold/60 py-3 text-luxury-gold [overflow-wrap:anywhere] hover:bg-luxury-gold hover:text-charcoal-950 ${l.email ? "gap-2 px-3 text-[13px] sm:gap-3 sm:px-5 sm:text-base" : "gap-3 px-5"}`}
            >
              {l.email ? (
                <Mail
                  size={18}
                  className="hidden min-[380px]:block"
                  aria-hidden
                />
              ) : null}
              {l.label}
              {!l.email && <ArrowUpRight size={18} aria-hidden />}
            </a>
          ))}
        </div>
      </div>
      <div className="mt-12 flex justify-between border-t border-charcoal-600 pt-6 text-sm text-luxury-silver">
        <p>
          © {new Date().getFullYear()} {p.display_name}
        </p>
        <a href="#" className="hover:text-luxury-gold">
          Back to top ↑
        </a>
      </div>
    </footer>
  );
}
