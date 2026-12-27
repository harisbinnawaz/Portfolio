import { SectionHeading } from "@/components/ui/SectionHeading";
import type { AchievementItem } from "@/types";
import type { PortfolioProfile } from "@/lib/data/profile";
import { GraduationCap } from "lucide-react";
import { ProjectImage } from "@/components/ProjectImage";
import { assetUrl, type Project } from "@/lib/projects";
import { BentoCard } from "./BentoCard";
export function AchievementsBento({
  profile: p,
  items,
  projects,
}: {
  profile: PortfolioProfile;
  items: AchievementItem[];
  projects: Project[];
}) {
  const education = !!(p.degree || p.university);
  // A shared certificate links an award to the published project that owns its photos.
  const photos = new Map(
    projects.flatMap(({ details }) => {
      const media = details.media ?? [];
      const photo = media.find((m) => m.kind === "Achievement photo");
      return photo
        ? media
            .filter((m) => m.kind === "Certificate")
            .map((m) => [assetUrl(m), photo] as const)
        : [];
    }),
  );
  const featured = items.find(
    (item) => item.pdfLink && photos.has(item.pdfLink),
  );
  const photo = featured?.pdfLink ? photos.get(featured.pdfLink) : undefined;
  return (
    <div id="recognition">
      <SectionHeading title={p.achievements_heading} />
      <div className="grid grid-cols-6 gap-5">
        {education && (
          <article className="col-span-6 border border-charcoal-600 bg-charcoal-900 p-6 md:col-span-3">
            <GraduationCap className="text-luxury-gold" aria-hidden />
            {p.education_period && (
              <p className="mt-4 font-mono text-xs uppercase tracking-widest text-luxury-gold">
                {p.education_period}
              </p>
            )}
            <h3
              className={`${p.education_period ? "mt-2" : "mt-6"} font-serif text-2xl text-luxury-ivory`}
            >
              {p.degree}
            </h3>
            <p className="mt-3 text-luxury-silver">{p.university}</p>
            {p.cgpa && <p className="mt-2 text-luxury-warm">CGPA {p.cgpa}</p>}
          </article>
        )}
        {photo && featured && (
          <>
            <figure className="col-span-6 flex flex-col justify-center gap-3 border border-charcoal-600 bg-charcoal-900 p-3 md:col-span-3 md:row-span-2 md:col-start-4 md:row-start-1">
              <ProjectImage
                src={assetUrl(photo)}
                alt={photo.alt || photo.caption || featured.subtitle}
              />
              {photo.caption && (
                <figcaption className="px-2 pb-1 text-sm text-luxury-warm">
                  {photo.caption}
                </figcaption>
              )}
            </figure>
            <div className="col-span-6 md:col-span-3">
              <BentoCard item={featured} />
            </div>
          </>
        )}
        {items
          .filter((item) => item !== featured)
          .map((item, i) =>
            education && !featured && i === 0 ? (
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
