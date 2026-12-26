import { SectionHeading } from "@/components/ui/SectionHeading";
import type { TechSkill } from "@/types";

export function TechnicalArsenal({
  title,
  arsenal,
}: {
  title: string;
  arsenal: Record<string, TechSkill[]>;
}) {
  const categories = Object.entries(arsenal).filter(
    ([, items]) => items.length,
  );
  function render([name, skills]: [string, TechSkill[]]) {
    return (
      <section key={name} className="border-t border-luxury-gold/30 py-5">
        <h3 className="mb-3 text-base font-medium text-luxury-gold">{name}</h3>
        <ul className="flex flex-wrap gap-x-3 gap-y-1 text-sm leading-6 text-luxury-warm">
          {skills.map((s, i) => (
            <li
              key={i}
              className="after:ml-3 after:text-luxury-gold/60 after:content-['·'] last:after:content-none"
            >
              {s.name}
              {s.proficiency && (
                <span className="text-luxury-silver"> ({s.proficiency})</span>
              )}
            </li>
          ))}
        </ul>
      </section>
    );
  }
  return (
    <div id="arsenal">
      <SectionHeading title={title} />
      <div className="grid gap-x-9 sm:grid-cols-2 lg:grid-cols-3">
        {categories.slice(0, 6).map(render)}
      </div>
      {categories.length > 6 && (
        <div className="mt-5 grid gap-x-8 bg-charcoal-900 px-6 pb-2 pt-5 md:grid-cols-2">
          {categories.slice(6).map(render)}
        </div>
      )}
    </div>
  );
}
