import { SectionHeading } from "@/components/ui/SectionHeading";
import type { TechSkill } from "@/types";

interface TechnicalArsenalProps {
  title: string;
  arsenal: Record<string, TechSkill[]>;
}

export function TechnicalArsenal({ title, arsenal }: TechnicalArsenalProps) {

  return (
    <div id="arsenal">
      <SectionHeading title={title} />

      <div
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
      >
        {Object.entries(arsenal).map(([category, skills]) => (
          <article
            key={category}
            className="rounded-sm border border-charcoal-600/30 bg-charcoal-800 p-6"
          >
            <h3 className="mb-4 font-mono text-xs uppercase tracking-[0.25em] text-luxury-gold">
              {category}
            </h3>
            <div className="mb-4 h-px bg-charcoal-600/40" />
            <ul>
              {skills.map((skill, index) => (
                <li
                  key={skill.name}
                  className={`flex items-center justify-between py-2 ${
                    index < skills.length - 1 ? "border-b border-charcoal-600/20" : ""
                  }`}
                >
                  <span className="font-sans text-sm text-luxury-warm">{skill.name}</span>
                  <span className="font-mono text-xs italic text-luxury-silver">
                    {skill.proficiency}
                  </span>
                </li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </div>
  );
}
