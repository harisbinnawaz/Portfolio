import { cache } from "react";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { type Project, table, publicLink } from "@/lib/projects";

export const getProjects = cache(async (slug?: string): Promise<Project[]> => {
  if (!isSupabaseConfigured()) return [];
  const db = await createClient();
  let query = db
    .from(table)
    .select("*")
    .eq("published", true)
    .order("featured", { ascending: false, nullsFirst: false })
    .order("sort_order")
    .order("title");
  if (slug) query = query.eq("slug", slug);
  const { data, error } = await query;
  if (error) {
    // The old public gallery is still usable before migration 003.
    if (!slug && error.code === "42703") {
      const legacy = await db
        .from(table)
        .select(
          "id,title,description,tech_stack,category,video_url,thumbnail_url,featured,sort_order",
        )
        .order("sort_order");
      return (legacy.data ?? []).map((row) => ({
        ...row,
        details: {},
        published: true,
        slug: "",
      }));
    }
    console.error("Project query failed", error.code);
    return [];
  }
  return data as Project[];
});
export const getProject = cache(async (slug: string) => {
  const [row] = await getProjects(slug);
  if (!row) return null;
  const links = await Promise.all(
    (row.details.links ?? []).map(async (link) =>
      (await publicLink(link.url)) ? link : null,
    ),
  );
  return {
    ...row,
    details: { ...row.details, links: links.filter((x) => x !== null) },
  };
});
