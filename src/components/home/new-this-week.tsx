import Link from "next/link";
import { getCategoryAccent } from "@/lib/categoryColors";
import { getLatestDrop } from "@/data/workflows";

function formatWeek(iso: string) {
  const d = new Date(`${iso}T12:00:00Z`);
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" }).toUpperCase();
}

export function NewThisWeek() {
  const drop = getLatestDrop();
  if (drop.length === 0) return null;
  const [lead, ...rest] = drop;
  const leadAccent = getCategoryAccent(lead.category);

  return (
    <section id="new" className="scroll-mt-20 border-t border-line-soft">
      <div className="mx-auto max-w-6xl px-6 py-20 sm:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="ff-eyebrow">Week of {formatWeek(lead.publishedAt)}</p>
            <h2 className="mt-2.5 font-display text-[clamp(30px,4vw,44px)] font-semibold tracking-[-0.02em]">
              New this week
            </h2>
          </div>
          <Link href="/explore" className="py-3 text-[15px] text-lilac hover:text-ink">
            Browse the full library →
          </Link>
        </div>

        <div className="ff-reveal mt-9 grid grid-cols-1 gap-5 lg:grid-cols-3">
          <Link
            href={`/workflows/${lead.slug}`}
            className="ff-card flex min-w-0 flex-col justify-between gap-8 rounded-[18px] border border-line bg-surface p-8 lg:col-span-2"
          >
            <div>
              <div className="flex flex-wrap gap-2">
                <span className="rounded-md bg-signal px-2 py-1 text-xs font-semibold text-foundry-white">NEW</span>
                <span className={`rounded-md px-2 py-1 text-xs font-medium ${leadAccent.bgClass} ${leadAccent.textClass}`}>
                  {lead.category}
                </span>
              </div>
              <h3 className="mt-[18px] font-display text-[clamp(24px,3vw,30px)] font-semibold leading-tight tracking-[-0.015em]">
                {lead.title}
              </h3>
              <p className="mt-3.5 max-w-[560px] text-base leading-relaxed text-ink-muted">{lead.description}</p>
            </div>
            <div className="flex flex-wrap gap-2 font-mono text-xs text-ink-soft">
              {lead.tools.map((t) => (
                <span key={t} className="rounded-md border border-line px-2.5 py-1.5">
                  {t}
                </span>
              ))}
              <span className="rounded-md border border-line px-2.5 py-1.5 text-lilac">{lead.timeSaved}</span>
            </div>
          </Link>

          <div className="flex min-w-0 flex-col gap-5">
            {rest.slice(0, 2).map((w) => {
              const accent = getCategoryAccent(w.category);
              return (
                <Link
                  key={w.slug}
                  href={`/workflows/${w.slug}`}
                  className="ff-card block flex-1 rounded-[18px] border border-line bg-surface p-6"
                >
                  <span className={`rounded-md px-2 py-1 text-xs font-medium ${accent.bgClass} ${accent.textClass}`}>
                    {w.category}
                  </span>
                  <h3 className="mt-3.5 font-display text-xl font-semibold leading-snug">{w.title}</h3>
                  <p className="mt-2 text-sm text-ink-dim">{w.timeSaved}</p>
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
