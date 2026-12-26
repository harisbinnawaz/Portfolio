import { bucket } from "@/lib/projects";
import { isSupabaseConfigured } from "@/lib/supabase/config";
// Always read with anonymous rights, including byte range requests from video players.
export async function GET(
  req: Request,
  { params }: { params: Promise<{ file: string }> },
) {
  const { file } = await params;
  if (
    !isSupabaseConfigured() ||
    !/^([a-f0-9-]{36})\.(jpg|png|webp|mp4|pdf)$/.test(file)
  )
    return new Response(null, { status: 404 });
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
  const headers = new Headers({ apikey: key });
  if (key.startsWith("eyJ")) headers.set("Authorization", "Bearer " + key);
  const range = req.headers.get("range");
  if (range) headers.set("range", range);
  const response = await fetch(
    process.env.NEXT_PUBLIC_SUPABASE_URL +
      "/storage/v1/object/authenticated/" +
      bucket +
      "/" +
      file,
    { headers, cache: "no-store" },
  );
  if (!response.ok) return new Response(null, { status: 404 });
  const out = new Headers({
    "Cache-Control": "private, no-store",
    "X-Content-Type-Options": "nosniff",
    "Content-Security-Policy": "sandbox",
  });
  for (const key of [
    "content-type",
    "content-range",
    "accept-ranges",
    "content-length",
  ]) {
    const value = response.headers.get(key);
    if (value) out.set(key, value);
  }
  if (file.endsWith(".pdf")) {
    const view =
      new URL(req.url).searchParams.get("view") === "certificate" &&
      out.get("content-type")?.split(";")[0] === "application/pdf";
    if (view) {
      out.set(
        "content-security-policy",
        "default-src 'none'; frame-ancestors 'self'",
      );
      out.set("content-disposition", 'inline; filename="FYP-certificate.pdf"');
    } else {
      out.set("content-disposition", 'attachment; filename="document.pdf"');
    }
  }
  return new Response(response.body, { status: response.status, headers: out });
}
