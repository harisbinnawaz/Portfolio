"use client";

import { useId, useState } from "react";
import { CalendarDays, ChevronDown, MapPin } from "lucide-react";
import { SectionHeading } from "@/components/ui/SectionHeading";
import type { ExperienceItem } from "@/types";

function TechnologyTags({ tags }: { tags: string[] }) {
  return (
    <ul aria-label="Technologies" className="flex flex-wrap gap-2">
      {tags.map((tag) => (
        <li key={tag} className="rounded-sm border border-luxury-warm/15 bg-luxury-warm/5 px-2.5 py-1 text-sm leading-5 text-luxury-warm">
          {tag}
        </li>
      ))}
    </ul>
  );
}

function ExperienceCard({ item }: { item: ExperienceItem }) {
  const [expanded, setExpanded] = useState(false);
  const detailsId = useId();
  const featured = item.techStack.slice(0, 4);
  const remaining = item.techStack.slice(4);

  return (
    <article className={`lg:grid lg:grid-rows-subgrid ${expanded ? "lg:row-span-5" : "lg:row-span-4"} min-w-0 rounded-sm border border-luxury-warm/15 bg-charcoal-800 p-5 font-sans sm:p-8`}>
      <header>
        <p className="text-base font-medium tracking-wide text-luxury-gold">{item.company}</p>
        <h3 className="mt-2 font-serif text-2xl leading-tight text-luxury-ivory lg:text-[28px]">{item.role}</h3>
        <div className="mt-4 space-y-1.5 text-sm leading-6 text-luxury-silver">
          <p className="flex items-start gap-2">
            <CalendarDays aria-hidden="true" size={16} className="mt-1 shrink-0" />
            <span>{[item.period, item.type].filter(Boolean).join(" · ")}</span>
          </p>
          {item.location && <p className="flex items-start gap-2">
            <MapPin aria-hidden="true" size={16} className="mt-1 shrink-0" />
            {item.location}
          </p>}
        </div>
      </header>
      {item.highlight && <p className="lg:row-start-2 mt-5 border-t border-luxury-warm/15 pt-5 text-base leading-7 text-luxury-warm">{item.highlight}</p>}
      {featured.length > 0 && <div className="mt-5 lg:row-start-3"><TechnologyTags tags={featured} /></div>}
      {(item.outcomes.length > 0 || remaining.length > 0) && <>
        <button
          type="button"
          aria-controls={detailsId}
          aria-expanded={expanded}
          onClick={() => setExpanded(!expanded)}
          className="lg:row-start-4 lg:justify-self-start lg:self-start mt-6 inline-flex min-h-11 items-center gap-3 rounded-sm border border-luxury-gold/60 px-4 text-sm font-medium text-luxury-gold hover:bg-luxury-gold/10 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-luxury-gold"
        >
          {expanded ? "Hide responsibilities" : "View responsibilities"}
          <ChevronDown size={16} aria-hidden="true" className={expanded ? "rotate-180" : ""} />
        </button>
        <div id={detailsId} hidden={!expanded} className="mt-5 border-t border-luxury-warm/15 pt-5">
          <ul className="list-disc space-y-3 pl-5 text-base leading-7 text-luxury-warm marker:text-luxury-gold">
            {item.outcomes.map((outcome) => <li key={outcome}>{outcome}</li>)}
          </ul>
          {remaining.length > 0 && <div className="mt-5"><TechnologyTags tags={remaining} /></div>}
        </div>
      </>}
    </article>
  );
}

export function ExperienceTimeline({ title, items }: { title: string; items: ExperienceItem[] }) {
  return (
    <div id="work" className="mx-auto max-w-[1150px] scroll-mt-24">
      <SectionHeading title={title} />
      <ol className="grid items-start gap-6 lg:grid-cols-2 lg:gap-x-7 lg:gap-y-0">
        {items.map((item) => <li key={item.id} className="min-w-0 lg:row-span-5 lg:grid lg:grid-rows-subgrid lg:self-stretch lg:pb-7"><ExperienceCard item={item} /></li>)}
      </ol>
    </div>
  );
}
