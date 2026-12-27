import { MediaGallery } from "@/components/MediaGallery";
import { Results } from "@/components/Results";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getProject } from "@/lib/data/projects";
import { getProfile } from "@/lib/data/fetch";
import { assetUrl, certificateUrl, sections, duration } from "@/lib/projects";
import { Stack } from "@/components/ProjectGallery";
import { ProjectImage } from "@/components/ProjectImage";

type Props = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: Props) {
  const [project, profile] = await Promise.all([
    getProject((await params).slug),
    getProfile(),
  ]);
  if (!project) notFound();
  const title = [project.title, profile.display_name]
    .filter(Boolean)
    .join(" — ");
  const description =
    project.description ||
    project.details.overview?.slice(0, 155) ||
    project.title;
  return {
    title,
    description,
    openGraph: { title, description, type: "article" },
  };
}
export default async function ProjectPage({ params }: Props) {
  const p = await getProject((await params).slug);
  if (!p) notFound();
  const d = p.details;
  const meta = [duration(d), d.status, d.team].filter(Boolean);
  const heading = "font-serif text-2xl text-luxury-ivory";
  const row =
    "grid gap-4 border-t border-luxury-gold/20 py-9 md:grid-cols-[30%_1fr] md:gap-10";
  const cover = d.media?.find((m) => m.kind === "Cover");
  const hasVideo = d.media?.some((m) => m.kind === "MP4");
  const awards = d.media?.filter((m) => m.kind === "Achievement photo") ?? [];
  const screenshots = d.media?.filter((m) => m.kind === "Screenshot") ?? [];
  return (
    <main className="case-study mx-auto max-w-5xl px-6 py-9 leading-7 text-luxury-warm/90 [overflow-wrap:anywhere] md:px-12">
      <Link className="text-luxury-gold hover:underline" href="/#mechanics">
        ← All projects
      </Link>
      <header className="space-y-6 py-12 md:py-16">
        {p.category && (
          <p className="text-sm tracking-wider text-luxury-gold">
            {p.category}
          </p>
        )}
        <h1 className="font-serif text-5xl text-luxury-ivory md:text-7xl">
          {p.title}
        </h1>
        {p.description && (
          <p className="max-w-2xl text-xl leading-relaxed">{p.description}</p>
        )}
        {meta.length > 0 && (
          <p className="text-sm text-luxury-gold">{meta.join("   ·   ")}</p>
        )}
        <Stack items={p.tech_stack} />
      </header>
      {p.thumbnail_url && <ProjectImage src={p.thumbnail_url} alt={p.title} />}
      {p.video_url && (
        <video
          className="mb-8 w-full"
          aria-label={p.title}
          controls
          preload="none"
          poster={p.thumbnail_url}
          src={p.video_url}
        />
      )}
      {d.media
        ?.filter(
          (m) =>
            !(hasVideo && m.kind === "Cover") &&
            !["Screenshot", "Achievement photo", "Certificate"].includes(
              m.kind,
            ),
        )
        .map((m) => (
          <figure key={m.path} className="mb-8">
            {m.kind === "MP4" ? (
              <video
                aria-label={m.caption || p.title}
                controls
                preload="none"
                poster={cover ? assetUrl(cover) : undefined}
                className="w-full"
                src={assetUrl(m)}
              />
            ) : m.kind === "Document" ? (
              <a className="text-luxury-gold underline" href={assetUrl(m)}>
                Download {m.kind.toLowerCase()} (PDF)
              </a>
            ) : (
              <ProjectImage
                src={assetUrl(m)}
                alt={m.alt || m.caption || p.title}
              />
            )}
            {m.caption && (
              <figcaption className="mt-2 text-sm">{m.caption}</figcaption>
            )}
          </figure>
        ))}
      <MediaGallery items={screenshots} title={p.title} />
      {!d.achievements?.trim() && awards.length > 0 && (
        <MediaGallery items={awards} title="Recognition" />
      )}
      {Object.entries(sections).map(([key, label]) => {
        const text = d[key as keyof typeof sections];
        if (key === "findings" && (d.caution || d.comparisons?.length))
          return <Results key={key} title={label} details={d} />;
        return text?.trim() ? (
          <section key={key} className={row}>
            <h2 className={heading}>{label}</h2>
            <div className="min-w-0 space-y-5">
              <p className="whitespace-pre-line">{text}</p>
              {key === "achievements" &&
                awards.map((m) => (
                  <figure key={m.path}>
                    <ProjectImage
                      src={assetUrl(m)}
                      alt={m.alt || m.caption || p.title}
                    />
                    <figcaption className="mt-2 text-base">
                      {m.caption}
                    </figcaption>
                  </figure>
                ))}
            </div>
          </section>
        ) : null;
      })}
      {d.media
        ?.filter((m) => m.kind === "Certificate")
        .map((m) => (
          <div key={m.path} className="mb-8">
            <a
              href={certificateUrl(assetUrl(m))}
              target="_blank"
              rel="noopener noreferrer"
              className="text-luxury-gold underline"
            >
              View Achievement Certificate
            </a>
          </div>
        ))}
      {!!d.challenges?.length && (
        <section className={row}>
          <h2 className={heading}>Challenges and solutions</h2>
          <div>
            {d.challenges.map((pair, i) => (
              <div key={i} className="mb-6 whitespace-pre-line">
                <h3 className="mb-2 font-medium text-luxury-gold">
                  {pair.challenge}
                </h3>
                <p>{pair.solution}</p>
              </div>
            ))}
          </div>
        </section>
      )}
      {d.links.length > 0 && (
        <nav className={row} aria-label="Project resources">
          <h2 className={heading}>Resources</h2>
          <div className="flex flex-wrap gap-6">
            {d.links.map((l, i) => (
              <a
                key={i}
                className="text-luxury-gold underline"
                href={l.url}
                rel="noreferrer"
              >
                {l.label || new URL(l.url).hostname} ↗
              </a>
            ))}
          </div>
        </nav>
      )}
      <footer className="border-t border-luxury-gold/20 pt-8">
        <Link href="/#mechanics">← All projects</Link>
      </footer>
    </main>
  );
}
