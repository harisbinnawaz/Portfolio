import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { SectionHeading } from "./ui/SectionHeading";
import { assetUrl, type Project, duration } from "@/lib/projects";
export function Stack({ items }: { items: string[] }) {
  return items.length ? (
    <ul className="flex flex-wrap gap-x-4 gap-y-2 text-sm text-luxury-warm">
      {items.map((name) => (
        <li className="border-b border-luxury-gold/40 pb-1" key={name}>
          {name}
        </li>
      ))}
    </ul>
  ) : null;
}
export function ProjectGallery({
  items,
  title,
  subtitle,
}: {
  items: Project[];
  title: string;
  subtitle: string;
}) {
  return (
    <div id="mechanics" className="scroll-mt-24">
      <SectionHeading title={title} subtitle={subtitle} />
      <div className="grid gap-6 md:grid-cols-2">
        {items.map((p) => {
          const cover = p.details.media?.find((m) => m.kind === "Cover");
          const src = cover ? assetUrl(cover) : p.thumbnail_url;
          const body = (
            <>
              {src && (
                <Image
                  width={960}
                  height={540}
                  unoptimized
                  src={src}
                  alt={cover?.alt || p.title}
                  className="aspect-video w-full object-cover"
                />
              )}
              <div className="flex flex-1 flex-col gap-5 p-6 lg:p-9">
                <div className="flex flex-wrap justify-between gap-2 text-sm text-luxury-gold">
                  <span>{p.category}</span>
                  <span>{duration(p.details)}</span>
                </div>
                <h3 className="flex items-start justify-between gap-3 font-serif text-3xl text-luxury-ivory lg:text-4xl">
                  {p.title}
                  {p.slug && (
                    <ArrowUpRight
                      aria-hidden
                      className="shrink-0 text-luxury-gold transition-transform group-hover:translate-x-1"
                    />
                  )}
                </h3>
                {p.description && (
                  <p className="mb-auto leading-7 text-luxury-warm/80">
                    {p.description}
                  </p>
                )}
                <Stack items={p.tech_stack} />
              </div>
            </>
          );
          const style =
            "group flex min-w-0 flex-col overflow-hidden border bg-charcoal-900 [overflow-wrap:anywhere] transition-colors hover:border-luxury-gold " +
            (p.featured ? "border-luxury-gold/50" : "border-charcoal-600");
          return p.slug ? (
            <Link className={style} href={"/projects/" + p.slug} key={p.id}>
              {body}
            </Link>
          ) : (
            <article className={style} key={p.id}>
              {body}
              <video
                aria-label={p.title}
                controls
                preload="none"
                src={p.video_url}
              />
            </article>
          );
        })}
      </div>
    </div>
  );
}
