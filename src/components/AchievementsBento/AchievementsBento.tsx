import { SectionHeading } from "@/components/ui/SectionHeading";
import type { AchievementItem } from "@/types";
import type { PortfolioProfile } from "@/lib/data/profile";
import { GraduationCap } from "lucide-react";
import { BentoCard } from "./BentoCard";
export function AchievementsBento({
  profile: p,
  items,
}: {
  profile: PortfolioProfile;
  items: AchievementItem[];
}) {
  const education = !!(p.degree || p.university);
  return (
    <div id="recognition">
      <SectionHeading title={p.achievements_heading} />
      <div className="grid grid-cols-6 gap-5">
        {education && (
          <article className="col-span-6 border border-charcoal-600 bg-charcoal-900 p-6 md:col-span-3">
            <GraduationCap className="text-luxury-gold" aria-hidden />
            <h3 className="mt-6 font-serif text-2xl text-luxury-ivory">
              {p.degree}
            </h3>
            <p className="mt-3 text-luxury-silver">{p.university}</p>
            {p.cgpa && <p className="mt-2 text-luxury-warm">CGPA {p.cgpa}</p>}
          </article>
        )}
        {items.map((item, i) =>
          education && i === 0 ? (
            <div key={item.id} className="col-span-6 md:col-span-3">
              <BentoCard item={item} />
            </div>
          ) : (
            <BentoCard key={item.id} item={item} />
          ),
        )}
      </div>
    </div>
  );
}
