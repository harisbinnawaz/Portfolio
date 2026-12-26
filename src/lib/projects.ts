export const sections = {
  overview: "Overview",
  motivation: "Motivation",
  problem: "Problem statement",
  contributions: "My contributions",
  architecture: "Technical architecture",
  implementation: "Implementation",
  methodology: "Research methodology",
  findings: "Experimental findings",
  limitations: "Limitations",
  future: "Future development",
  achievements: "Achievements",
  ai: "AI-assisted development",
};
export const facts = {
  status: "Development status",
  start: "Start month",
  end: "End month",
  team: "Individual or team",
};
export type Asset = {
  kind:
    | "Cover"
    | "Achievement photo"
    | "Screenshot"
    | "MP4"
    | "Certificate"
    | "Document";
  path: string;
  alt: string;
  caption: string;
};
export type Comparison = {
  metric: string;
  series: string;
  matches: number;
  total: number;
};
export function validComparison(c: Comparison) {
  return (
    !!c.metric.trim() &&
    !!c.series.trim() &&
    Number.isSafeInteger(c.total) &&
    c.total > 0 &&
    Number.isSafeInteger(c.matches) &&
    c.matches >= 0 &&
    c.matches <= c.total
  );
}
export type Details = Partial<
  Record<keyof typeof sections | keyof typeof facts, string>
> & {
  highlight?: string;
  caution?: string;
  comparisons?: Comparison[];
  ongoing?: boolean;
  challenges?: { challenge: string; solution: string }[];
  media?: Asset[];
  links?: { label: string; url: string }[];
};
export type Project = {
  id: string;
  slug: string;
  title: string;
  description: string;
  category: string;
  tech_stack: string[];
  featured: boolean;
  published: boolean;
  sort_order: number;
  details: Details;
  video_url: string;
  thumbnail_url: string;
};
export const table = "mechanics_videos";
export const bucket = "project-media";
export function slugify(title: string) {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .slice(0, 100)
    .replace(/^-|-$/g, "");
}
export function certificateUrl(path: string) {
  return path.startsWith("/project-media/") && path.endsWith(".pdf")
    ? path + "?view=certificate"
    : path;
}
export function assetUrl(asset: Asset) {
  return "/project-media/" + asset.path;
}
export function duration(d: Details) {
  const month = (s?: string) =>
    s && /^\d{4}-(0[1-9]|1[012])$/.test(s)
      ? new Date(s + "-01T00:00Z").toLocaleDateString("en", {
          month: "short",
          year: "numeric",
          timeZone: "UTC",
        })
      : "";
  return [month(d.start), d.ongoing ? "Present" : month(d.end)]
    .filter(Boolean)
    .join(" – ");
}
export function safeUrl(raw: string) {
  try {
    const u = new URL(raw);
    return u.protocol === "https:" && !u.username && !u.password ? u : null;
  } catch {
    return null;
  }
}
export async function publicLink(raw: string) {
  const u = safeUrl(raw);
  if (!u) return false;
  if (!/(^|\.)github\.com\.?$/i.test(u.hostname)) return true;
  const match = u.pathname.match(/^\/([a-z\d-]+)\/([\w.-]+)\/?$/i);
  if (!match || u.hostname !== "github.com" || u.search || u.hash) return false;
  try {
    const response = await fetch(
      "https://api.github.com/repos/" +
        match[1] +
        "/" +
        match[2]!.replace(/\.git$/i, ""),
      {
        redirect: "error",
        cache: "no-store",
        credentials: "omit",
        signal: AbortSignal.timeout(5000),
      },
    );
    return response.ok && (await response.json()).private === false;
  } catch {
    return false;
  }
}
