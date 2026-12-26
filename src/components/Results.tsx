import { validComparison, type Details } from "@/lib/projects";

export function Results({
  title,
  details,
}: {
  title: string;
  details: Details;
}) {
  const rows = details.comparisons?.filter(validComparison) ?? [];
  const metrics = Array.from(new Set(rows.map((row) => row.metric)));
  return (
    <section className="border-t border-luxury-gold/25 py-10">
      <h2 className="font-serif text-3xl text-luxury-ivory">{title}</h2>
      {details.caution && (
        <p className="my-6 border-l-2 border-luxury-gold bg-charcoal-800 p-5 text-lg leading-relaxed text-luxury-ivory">
          {details.caution}
        </p>
      )}
      {metrics.length > 0 && (
        <div className="my-7 grid gap-5 md:grid-cols-2">
          {metrics.map((metric) => (
            <figure
              key={metric}
              className="border border-charcoal-600 bg-charcoal-900 p-5 sm:p-6"
            >
              <figcaption className="mb-6 font-medium text-luxury-ivory">
                {metric}
              </figcaption>
              {rows
                .filter((r) => r.metric === metric)
                .map((r, i) => (
                  <div className="mt-5" key={i}>
                    <div className="mb-2 flex flex-wrap items-baseline justify-between gap-x-4">
                      <span>{r.series}</span>
                      <strong className="text-xl tabular-nums">
                        {r.matches}/{r.total}
                      </strong>
                    </div>
                    <div aria-hidden className="h-2 bg-charcoal-600">
                      <div
                        className={
                          i % 2
                            ? "h-full bg-luxury-warm"
                            : "h-full bg-luxury-gold"
                        }
                        style={{ width: (100 * r.matches) / r.total + "%" }}
                      />
                    </div>
                  </div>
                ))}
            </figure>
          ))}
        </div>
      )}
      {details.findings && (
        <p className="max-w-3xl whitespace-pre-line">{details.findings}</p>
      )}
    </section>
  );
}
