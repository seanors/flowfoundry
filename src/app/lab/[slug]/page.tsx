import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Footer } from "@/components/footer";
import { Navbar } from "@/components/navbar";
import { getLabCase, labCases, labStatusColor } from "@/data/lab";
import { getWorkflowBySlug } from "@/data/workflows";
import { truncateDescription } from "@/lib/seo";

type LabCasePageProps = { params: { slug: string } };

export function generateStaticParams() {
  return labCases.map((c) => ({ slug: c.slug }));
}

export function generateMetadata({ params }: LabCasePageProps): Metadata {
  const item = getLabCase(params.slug);
  if (!item) return { title: "Lab case not found" };
  const description = truncateDescription(`${item.summary} ${item.problem}`);
  const url = `/lab/${item.slug}`;
  return {
    title: item.title,
    description,
    openGraph: { type: "article", siteName: "FlowFoundry", title: item.title, description, url },
    twitter: { card: "summary_large_image", title: item.title, description },
    alternates: { canonical: url },
  };
}

export default function LabCasePage({ params }: LabCasePageProps) {
  const item = getLabCase(params.slug);
  if (!item) notFound();

  const related = item.relatedWorkflow ? getWorkflowBySlug(item.relatedWorkflow) : undefined;
  const index = labCases.findIndex((c) => c.slug === item.slug);
  const next = labCases[(index + 1) % labCases.length];

  return (
    <>
      <Navbar />
      <main className="min-h-screen">
        <article className="mx-auto max-w-3xl px-6 py-14 sm:px-8 sm:py-20">
          <Link href="/lab" className="inline-flex items-center gap-2 py-2 text-sm text-ink-dim hover:text-ink">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" /> The Lab
          </Link>

          <div className="ff-rise ff-d1 mt-6 flex flex-wrap items-center gap-3 font-mono text-xs uppercase">
            <span className="text-ink-dim">
              {item.number} · {item.kind}
            </span>
            <span className={`font-sans font-semibold normal-case ${labStatusColor[item.status]}`}>● {item.status}</span>
          </div>
          <h1 className="ff-rise ff-d2 mt-4 font-display text-[clamp(34px,5vw,52px)] font-bold leading-[1.05] tracking-[-0.03em]">
            {item.title}
          </h1>
          <p className="ff-rise ff-d3 mt-5 text-xl leading-relaxed text-ink-muted">{item.summary}</p>

          <div className="ff-rise ff-d4 mt-8 flex flex-wrap gap-2 font-mono text-xs text-ink-soft">
            {item.stack.map((s) => (
              <span key={s} className="rounded-md border border-line px-2.5 py-1.5">
                {s}
              </span>
            ))}
          </div>

          <div className="mt-14 grid gap-5 sm:grid-cols-2">
            <section className="rounded-2xl border border-line bg-surface p-6">
              <h2 className="font-mono text-xs uppercase text-ink-dim">Problem</h2>
              <p className="mt-3 leading-relaxed text-ink-soft">{item.problem}</p>
            </section>
            <section className="rounded-2xl border border-line bg-surface p-6">
              <h2 className="font-mono text-xs uppercase text-ink-dim">Approach</h2>
              <p className="mt-3 leading-relaxed text-ink-soft">{item.approach}</p>
            </section>
          </div>

          <section className="mt-14">
            <h2 className="font-display text-2xl font-semibold">How it works</h2>
            <ol className="mt-6 space-y-4">
              {item.howItWorks.map((step, i) => (
                <li key={step} className="flex gap-4">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-flow-purple/15 font-mono text-sm text-lilac">
                    {i + 1}
                  </span>
                  <p className="pt-1 leading-relaxed text-ink-soft">{step}</p>
                </li>
              ))}
            </ol>
          </section>

          <section className="mt-14">
            <h2 className="font-display text-2xl font-semibold">What I learned</h2>
            <ul className="mt-6 space-y-4">
              {item.lessons.map((l) => (
                <li key={l} className="border-l-2 border-line-strong pl-4 leading-relaxed text-ink-soft">
                  {l}
                </li>
              ))}
            </ul>
          </section>

          {related && (
            <Link
              href={`/workflows/${related.slug}`}
              className="ff-card mt-14 block rounded-2xl border border-line bg-surface p-6"
            >
              <p className="font-mono text-xs uppercase text-lilac">Try it yourself</p>
              <p className="mt-2 font-display text-xl font-semibold">{related.title}</p>
              <p className="mt-2 text-sm text-ink-dim">The library version, with a copy-ready prompt.</p>
            </Link>
          )}

          {next && next.slug !== item.slug && (
            <Link
              href={`/lab/${next.slug}`}
              className="mt-10 flex items-center justify-between gap-4 border-t border-line-soft py-6 text-ink-muted hover:text-ink"
            >
              <span>
                <span className="block text-xs text-ink-dim">Next build</span>
                <span className="font-display text-lg font-semibold">{next.title}</span>
              </span>
              <ArrowRight className="h-5 w-5 shrink-0" aria-hidden="true" />
            </Link>
          )}
        </article>
      </main>
      <Footer />
    </>
  );
}
