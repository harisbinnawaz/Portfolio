import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { SectionHeading } from "./ui/SectionHeading";
import { assetUrl, type Project, duration } from "@/lib/projects";
export function Stack({ items }: { items: string[] }) {
  return items.length ? (
    <ul
      aria-label="Technology stack"
      className="flex flex-wrap gap-2 text-sm font-medium text-luxury-ivory"
    >
      {items.map((name) => (
        <li
          className="max-w-full rounded-full border border-luxury-gold/80 bg-luxury-ivory/10 px-3 py-1.5 text-center [overflow-wrap:anywhere]"
          key={name}
        >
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
          const previews =
            p.details.media
              ?.filter((m) => m.kind === "Screenshot")
              .slice(0, 3) ?? [];
          const body = (
            <>
              {!src && previews.length === 3 && (
                <div className="grid aspect-video grid-cols-3 grid-rows-1 gap-2 overflow-hidden bg-black p-3">
                  {previews.map((m) => (
                    <Image
                      key={m.path}
                      width={260}
                      height={520}
                      unoptimized
                      src={assetUrl(m)}
                      alt={m.alt || m.caption || p.title}
                      className="h-full min-h-0 w-full object-contain"
                    />
                  ))}
                </div>
              )}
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
                <h3 className="font-serif text-3xl text-luxury-ivory lg:text-4xl">
                  {p.title}
                </h3>
                {p.description && (
                  <p className="mb-auto leading-7 text-luxury-warm/80">
                    {p.description}
                  </p>
                )}
                {p.details.highlight && (
                  <p className="border-l-2 border-luxury-gold pl-4 leading-relaxed text-luxury-ivory">
                    {p.details.highlight}
                  </p>
                )}
                <Stack items={p.tech_stack} />
                {p.slug && (
                  <span className="mt-3 inline-flex w-fit items-center gap-4 border border-luxury-gold/60 px-5 py-3 text-sm font-medium text-luxury-gold transition-colors group-hover:bg-luxury-gold/10 group-hover:border-luxury-gold group-focus-visible:border-luxury-gold">
                    View Case Study <ArrowUpRight size={17} aria-hidden />
                  </span>
                )}
              </div>
            </>
          );
          const style =
            "project-card group flex min-w-0 flex-col overflow-hidden border bg-charcoal-900 [overflow-wrap:anywhere] transition-colors hover:border-luxury-gold " +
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
