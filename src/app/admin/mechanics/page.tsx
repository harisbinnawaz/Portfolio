"use client";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import {
  adminInputClass as input,
  adminButtonPrimaryClass as primary,
  adminButtonGhostClass as ghost,
} from "@/components/admin/admin-styles";
import {
  validComparison,
  type Project,
  type Details,
  type Asset,
  table,
  bucket,
  facts,
  sections,
  slugify,
  publicLink,
} from "@/lib/projects";

function blank(): Project {
  return {
    id: "",
    title: "",
    slug: "",
    category: "",
    description: "",
    tech_stack: [],
    sort_order: 0,
    featured: false,
    published: false,
    details: {},
    video_url: "",
    thumbnail_url: "",
  };
}
const types: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "application/pdf": "pdf",
  "video/mp4": "mp4",
};
const kinds: Asset["kind"][] = [
  "Cover",
  "Screenshot",
  "Achievement photo",
  "MP4",
  "Certificate",
  "Document",
];
function accept(kind: Asset["kind"]) {
  return kind === "MP4"
    ? "video/mp4"
    : kind === "Certificate" || kind === "Document"
      ? "application/pdf"
      : "image/jpeg,image/png,image/webp";
}
async function list() {
  const { data, error } = await createClient()
    .from(table)
    .select("*")
    .order("sort_order")
    .order("title");
  if (error) throw new Error(error.message);
  return data as Project[];
}
function failure(e: unknown) {
  return e instanceof Error ? e.message : "Could not complete operation.";
}

export default function Projects() {
  const [items, setItems] = useState<Project[]>([]);
  const [form, set] = useState(blank);
  const [busy, setBusy] = useState(false);
  const [message, notify] = useState("");
  const [stack, setStack] = useState("");
  useEffect(() => {
    let active = true;
    list()
      .then((rows) => {
        if (active) setItems(rows);
      })
      .catch((e) => notify(failure(e)));
    return () => {
      active = false;
    };
  }, []);
  function edit(p: Project) {
    set(p);
    setStack(p.tech_stack.join(", "));
    notify("");
  }
  const d = form.details;
  const media = d.media ?? [],
    links = d.links ?? [],
    challenges = d.challenges ?? [];
  function patch(part: Partial<Project>) {
    set((prev) => ({ ...prev, ...part }));
  }
  function details(part: Details) {
    set((prev) => ({ ...prev, details: { ...prev.details, ...part } }));
  }
  async function run(fn: () => Promise<void>) {
    setBusy(true);
    notify("");
    try {
      await fn();
      setItems(await list());
    } catch (e) {
      notify(failure(e));
    } finally {
      setBusy(false);
    }
  }
  async function upload(kind: Asset["kind"], files: File[], index?: number) {
    if (!files.length) return;
    await run(async () => {
      const next = media.slice();
      for (const file of files) {
        if (!types[file.type] || !accept(kind).split(",").includes(file.type))
          throw new Error("Unsupported file type.");
        const path = crypto.randomUUID() + "." + types[file.type];
        const { error } = await createClient()
          .storage.from(bucket)
          .upload(path, file, { contentType: file.type });
        if (error) throw new Error(error.message);
        if (index === undefined)
          next.push({ kind, path, alt: "", caption: "" });
        else next[index] = { ...next[index]!, path };
      }
      details({ media: next });
      notify("Uploaded. Save the project to keep these changes.");
    });
  }
  async function save(publish: boolean) {
    await run(async () => {
      const slug = form.slug.trim() || slugify(form.title);
      if (!form.title.trim() || slug !== slugify(slug) || !slug)
        throw new Error("Enter a title and a valid lowercase URL slug.");
      if (d.start && d.end && d.start > d.end && !d.ongoing)
        throw new Error("End month precedes start month.");
      if (publish && d.comparisons?.some((c) => !validComparison(c)))
        throw new Error(
          "Each comparison needs labels and a match count between zero and the positive total.",
        );
      const resources = links.filter((l) => l.url.trim());
      for (const link of resources)
        if (publish && !(await publicLink(link.url)))
          throw new Error(
            "Use a public HTTPS link. GitHub repositories must be publicly verifiable.",
          );
      if (
        publish &&
        !confirm(
          "Publish these changes including all attached files and links? Confirm that each is public and safe to share.",
        )
      )
        return;
      const row = {
        ...form,
        id: form.id || crypto.randomUUID(),
        title: form.title.trim(),
        slug,
        published: publish,
        updated_at: new Date().toISOString(),
        tech_stack: Array.from(
          new Set(
            stack
              .split(",")
              .map((x) => x.trim())
              .filter(Boolean),
          ),
        ),
        details: {
          ...d,
          end: d.ongoing ? "" : d.end,
          links: resources,
          challenges: challenges.filter(
            (c) => c.challenge.trim() || c.solution.trim(),
          ),
        },
      };
      const db = createClient().from(table);
      const result = await (
        form.id ? db.update(row).eq("id", form.id) : db.insert(row)
      )
        .select()
        .single();
      if (result.error) throw new Error(result.error.message);
      edit(result.data);
      notify(publish ? "Published." : "Draft saved.");
    });
  }
  function remove(p: Project) {
    if (confirm("Delete " + p.title + "?"))
      void run(async () => {
        const result = await createClient()
          .from(table)
          .delete()
          .eq("id", p.id)
          .select()
          .single();
        if (result.error) throw new Error(result.error.message);
        if (p.id === form.id) edit(blank());
        notify("Deleted.");
      });
  }
  const block = "grid gap-5 border-t border-luxury-gold/25 pt-6";
  return (
    <div className="space-y-6 text-sm">
      <h2 className="font-serif text-4xl">Projects</h2>
      <p>
        Featured projects appear first. Lower order numbers appear earlier in
        each group.
      </p>
      <fieldset disabled={busy} className="min-w-0 space-y-4">
        {items.map((p) => (
          <div
            className="flex flex-wrap items-center gap-3 border-b border-charcoal-600 pb-3"
            key={p.id}
          >
            <span className="mr-auto basis-full break-words sm:basis-auto">
              {p.sort_order} · {p.title} · {p.published ? "Published" : "Draft"}
              {p.featured ? " · Featured" : ""}
            </span>
            <button className={ghost} onClick={() => edit(p)}>
              Edit
            </button>
            <button className={ghost} onClick={() => remove(p)}>
              Delete
            </button>
          </div>
        ))}
        <button className={ghost} onClick={() => edit(blank())}>
          New project
        </button>
      </fieldset>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void save(form.published);
        }}
      >
        <fieldset disabled={busy} className="min-w-0 space-y-7">
          <div className={block + " md:grid-cols-2"}>
            <label>
              Title
              <input
                className={input}
                required
                value={form.title}
                onChange={(e) => patch({ title: e.target.value })}
              />
            </label>
            <label>
              URL slug
              <input
                className={input}
                placeholder={slugify(form.title) || "Generated from title"}
                value={form.slug}
                onChange={(e) => patch({ slug: e.target.value })}
              />
            </label>
            <label>
              Category
              <input
                className={input}
                value={form.category}
                onChange={(e) => patch({ category: e.target.value })}
              />
            </label>
            <label>
              Display order
              <input
                type="number"
                className={input}
                value={form.sort_order ?? 0}
                onChange={(e) => patch({ sort_order: Number(e.target.value) })}
              />
            </label>
            <label>
              Technology stack (comma separated)
              <input
                className={input}
                value={stack}
                onChange={(e) => setStack(e.target.value)}
              />
            </label>
            <label>
              Short description
              <textarea
                className={input}
                value={form.description}
                onChange={(e) => patch({ description: e.target.value })}
              />
            </label>
            {Object.entries(facts).map(([key, label]) => (
              <label key={key}>
                {label}
                <input
                  className={input}
                  disabled={key === "end" && d.ongoing}
                  type={key === "start" || key === "end" ? "month" : "text"}
                  value={d[key as keyof typeof facts] ?? ""}
                  onChange={(e) => details({ [key]: e.target.value })}
                />
              </label>
            ))}
            <label>
              <input
                type="checkbox"
                checked={!!d.ongoing}
                onChange={(e) => details({ ongoing: e.target.checked })}
              />{" "}
              Ongoing
            </label>
            <label>
              <input
                type="checkbox"
                checked={!!form.featured}
                onChange={(e) => patch({ featured: e.target.checked })}
              />{" "}
              Featured
            </label>
          </div>
          <label className="block">
            Project card highlight
            <textarea
              className={input}
              value={d.highlight ?? ""}
              onChange={(e) => details({ highlight: e.target.value })}
            />
          </label>
          <details className={block}>
            <summary className="cursor-pointer font-serif text-2xl">
              Case study
            </summary>
            {Object.entries(sections).map(([key, label]) => (
              <label key={key} className="mt-4 block">
                {label}
                <textarea
                  className={input}
                  rows={4}
                  value={d[key as keyof typeof sections] ?? ""}
                  onChange={(e) => details({ [key]: e.target.value })}
                />
              </label>
            ))}
            <label className="mt-4 block">
              Key finding or caution
              <textarea
                className={input}
                value={d.caution ?? ""}
                onChange={(e) => details({ caution: e.target.value })}
              />
            </label>
            <p className="my-4">
              Group results by giving them the same metric name. Use one row per
              platform.
            </p>
            {d.comparisons?.map((c, i) => (
              <div key={i} className="my-3 grid gap-3 sm:grid-cols-2">
                {(["metric", "series", "matches", "total"] as const).map(
                  (k) => (
                    <label className="capitalize" key={k}>
                      {k}
                      <input
                        className={input}
                        type={typeof c[k] === "number" ? "number" : "text"}
                        value={c[k]}
                        onChange={(e) =>
                          details({
                            comparisons: d.comparisons?.map((x) =>
                              x === c
                                ? {
                                    ...x,
                                    [k]:
                                      typeof c[k] === "number"
                                        ? Number(e.target.value)
                                        : e.target.value,
                                  }
                                : x,
                            ),
                          })
                        }
                      />
                    </label>
                  ),
                )}
                <button
                  type="button"
                  className={ghost}
                  onClick={() =>
                    details({
                      comparisons: d.comparisons?.filter((x) => x !== c),
                    })
                  }
                >
                  Remove result
                </button>
              </div>
            ))}
            <button
              className={ghost}
              type="button"
              onClick={() =>
                details({
                  comparisons: [
                    ...(d.comparisons ?? []),
                    { metric: "", series: "", matches: 0, total: 0 },
                  ],
                })
              }
            >
              Add result
            </button>
            {challenges.map((c, i) => (
              <div key={i} className="my-4">
                {(["challenge", "solution"] as const).map((k) => (
                  <label key={k}>
                    {k} {i + 1}
                    <textarea
                      className={input}
                      value={c[k]}
                      onChange={(e) =>
                        details({
                          challenges: challenges.map((x, j) =>
                            i === j ? { ...x, [k]: e.target.value } : x,
                          ),
                        })
                      }
                    />
                  </label>
                ))}
                <button
                  type="button"
                  className={ghost}
                  onClick={() =>
                    details({ challenges: challenges.filter((x) => x !== c) })
                  }
                >
                  Remove pair
                </button>
              </div>
            ))}
            <button
              type="button"
              className={ghost}
              onClick={() =>
                details({
                  challenges: [...challenges, { challenge: "", solution: "" }],
                })
              }
            >
              Add challenge and solution
            </button>
          </details>
          <section className={block}>
            <h3 className="font-serif text-2xl">Media and documents</h3>
            <p>
              Use public-safe material only. Redact personal information before
              uploading PDFs.
            </p>
            {form.thumbnail_url && (
              <button
                type="button"
                className={ghost}
                onClick={() => patch({ thumbnail_url: "" })}
              >
                Remove legacy thumbnail
              </button>
            )}
            {form.video_url && (
              <button
                type="button"
                className={ghost}
                onClick={() => patch({ video_url: "" })}
              >
                Remove legacy video
              </button>
            )}
            <div className="grid gap-4 md:grid-cols-2">
              {kinds
                .filter(
                  (k) => k !== "Cover" || !media.some((m) => m.kind === k),
                )
                .map((k) => (
                  <label key={k}>
                    {k}
                    {accept(k) === "application/pdf" ? " (PDF)" : ""}
                    <input
                      className={input}
                      type="file"
                      accept={accept(k)}
                      multiple={k !== "Cover"}
                      onChange={(e) => {
                        void upload(k, Array.from(e.target.files ?? []));
                        e.target.value = "";
                      }}
                    />
                  </label>
                ))}
            </div>
            {media.map((m, i) => (
              <div className="space-y-3 bg-charcoal-900 p-4" key={m.path}>
                <button
                  type="button"
                  className={ghost}
                  onClick={async () => {
                    const { data, error } = await createClient()
                      .storage.from(bucket)
                      .download(m.path);
                    if (error || !data) {
                      notify("Unable to open this file.");
                      return;
                    }
                    const url = URL.createObjectURL(data);
                    const a = document.createElement("a");
                    a.download =
                      m.kind + "-" + (i + 1) + "." + m.path.split(".").pop();
                    a.href = url;
                    a.click();
                    setTimeout(() => URL.revokeObjectURL(url), 60000);
                  }}
                >
                  Download {m.kind} {i + 1} for review
                </button>
                <label>
                  {i + 1}. Replace {m.kind}
                  <input
                    className={input}
                    type="file"
                    accept={accept(m.kind)}
                    onChange={(e) => {
                      void upload(m.kind, Array.from(e.target.files ?? []), i);
                      e.target.value = "";
                    }}
                  />
                </label>
                {(["alt", "caption"] as const).map((k) => (
                  <label key={k}>
                    {k === "alt" ? "Alternative text" : "Caption"}
                    <input
                      className={input}
                      value={m[k]}
                      onChange={(e) =>
                        details({
                          media: media.map((x) =>
                            x === m ? { ...x, [k]: e.target.value } : x,
                          ),
                        })
                      }
                    />
                  </label>
                ))}
                {[-1, 1].map((n) => (
                  <button
                    className={ghost}
                    key={n}
                    type="button"
                    disabled={!media[i + n]}
                    onClick={() => {
                      const next = media.slice();
                      next.splice(i, 1);
                      next.splice(i + n, 0, m);
                      details({ media: next });
                    }}
                  >
                    {n === 1 ? "Move down" : "Move up"}
                  </button>
                ))}
                <button
                  className={ghost}
                  type="button"
                  onClick={() =>
                    details({ media: media.filter((x) => x !== m) })
                  }
                >
                  Remove file
                </button>
              </div>
            ))}
          </section>
          <section className={block}>
            <h3 className="font-serif text-2xl">Public links</h3>
            <datalist id="links">
              {[
                "GitHub",
                "Live demo",
                "Research",
                "Documentation",
                "External video",
              ].map((l) => (
                <option key={l}>{l}</option>
              ))}
            </datalist>
            {links.map((l, i) => (
              <div key={i} className="grid gap-2 md:grid-cols-3">
                <label>
                  Label
                  <input
                    className={input}
                    list="links"
                    value={l.label}
                    onChange={(e) =>
                      details({
                        links: links.map((x) =>
                          x === l ? { ...x, label: e.target.value } : x,
                        ),
                      })
                    }
                  />
                </label>
                <label>
                  Public URL
                  <input
                    className={input}
                    type="url"
                    value={l.url}
                    onChange={(e) =>
                      details({
                        links: links.map((x) =>
                          x === l ? { ...x, url: e.target.value } : x,
                        ),
                      })
                    }
                  />
                </label>
                <button
                  type="button"
                  className={ghost}
                  onClick={() =>
                    details({ links: links.filter((x) => x !== l) })
                  }
                >
                  Remove link
                </button>
              </div>
            ))}
            <button
              type="button"
              className={ghost}
              onClick={() =>
                details({ links: [...links, { label: "", url: "" }] })
              }
            >
              Add public link
            </button>
          </section>
          <div className="sticky bottom-0 flex flex-wrap items-center gap-3 bg-charcoal-950 py-4">
            <button className={primary} type="submit">
              {form.published ? "Update published project" : "Save draft"}
            </button>
            <button
              type="button"
              className={ghost}
              onClick={() => {
                if (!form.published || confirm("Unpublish and save as draft?"))
                  void save(!form.published);
              }}
            >
              {form.published ? "Unpublish" : "Publish"}
            </button>
            <span role="status">{busy ? "Working…" : message}</span>
          </div>
        </fieldset>
      </form>
    </div>
  );
}
