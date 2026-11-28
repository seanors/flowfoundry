import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { DemoConsole, type Demo } from "@/components/home/demo-console";
import { categories } from "@/data/categories";
import { labCases } from "@/data/lab";
import { getWorkflowBySlug, workflows } from "@/data/workflows";

/** Fictional sample outputs for the live demo; prompts come from the library. */
const demoOutputs: { label: string; slug: string; output: string }[] = [
  {
    label: "Weekly status report",
    slug: "create-executive-status-reports-with-ai",
    output:
      "Executive summary\nThe vendor migration is on track for the January cutover. Data validation finished two days early. The one open risk is single sign-on testing.\n\nRisks & blockers\n• Test environment not ready. Owner: IT lead. Mitigation: shared sandbox by Wednesday.\n\nDecisions needed\n• Approve the weekend cutover window.\n\nFlagged\n• Training dates appear twice with different days. Please confirm.",
  },
  {
    label: "Meeting summary",
    slug: "summarize-project-meetings-with-ai",
    output:
      "Decisions\n• Launch moves to the second week of Q1.\n\nAction items\n• Ana: update the project timeline. Due Friday.\n• Raj: confirm the vendor quote. Due [TBD].\n\nOpen questions\n• Who signs off on the training plan?",
  },
  {
    label: "Build an SOP",
    slug: "build-sops-with-ai",
    output:
      "Purpose\nSubmit the monthly expense report so finance receives it by the 3rd.\n\nProcedure\n1. Export last month's transactions as CSV.\n2. Match each line to its receipt. [NEEDS DETAIL: where are receipts stored?]\n3. Submit in the expense tool and save the confirmation.\n\nDefinition of done\nFinance confirms receipt and no lines are flagged.",
  },
];

const tools = [
  "Claude",
  "Notion AI",
  "Power Automate",
  "Power BI",
  "Copilot",
  "ChatGPT",
  "Zapier",
  "Make",
  "n8n",
  "Perplexity",
];

export function HeroSection() {
  const demos: Demo[] = demoOutputs.flatMap((d) => {
    const w = getWorkflowBySlug(d.slug);
    return w ? [{ ...d, prompt: w.prompt, tools: w.tools }] : [];
  });

  const stats = [
    { label: "Workflows", value: workflows.length },
    { label: "Categories", value: categories.length },
    { label: "Lab builds", value: labCases.length },
  ];

  return (
    <div className="ff-hero">
      <div className="ff-dots" aria-hidden="true" />
      <div className="ff-orb ff-orb-a" aria-hidden="true" />
      <div className="ff-orb ff-orb-b" aria-hidden="true" />
      <div className="ff-orb ff-orb-c" aria-hidden="true" />

      <section className="mx-auto flex max-w-6xl flex-wrap items-center gap-14 px-6 pb-16 pt-16 sm:px-8 sm:pb-20 sm:pt-24">
        <div className="min-w-0 flex-[1_1_440px]">
          <p className="ff-rise ff-d1 mb-5 inline-flex items-center gap-2.5 rounded-full border border-line-strong bg-foundry-white/60 px-3.5 py-2 font-mono text-[13px] text-lilac">
            <span className="ff-pulse h-2 w-2 rounded-full bg-signal" aria-hidden="true" />
            New workflow every Monday
          </p>
          <h1 className="ff-rise ff-d2 font-display text-[clamp(40px,6vw,72px)] font-bold leading-[1.02] tracking-[-0.035em]">
            Practical AI workflows, <span className="ff-shine">forged from real work.</span>
          </h1>
          <p className="ff-rise ff-d3 mt-6 max-w-[520px] text-lg leading-relaxed text-ink-muted sm:text-[19px]">
            Copy-ready prompts and step-by-step plays for project, ops and knowledge work. Each
            one comes from a real problem, built and tested by someone doing the job.
          </p>
          <div className="ff-rise ff-d4 mt-9 flex flex-wrap gap-3">
            <Link
              href="/explore"
              className="inline-flex items-center gap-2.5 rounded-xl bg-brand-violet px-[22px] py-3.5 text-base font-semibold text-white transition-shadow hover:shadow-[0_0_0_4px_rgba(167,139,250,0.25)]"
            >
              Browse {workflows.length} workflows
              <ArrowRight className="h-[18px] w-[18px]" aria-hidden="true" />
            </Link>
            <Link
              href="/lab"
              className="inline-flex items-center rounded-xl border border-line-strong px-[22px] py-3.5 text-base font-medium text-ink transition-colors hover:border-lilac"
            >
              See what I&apos;ve built
            </Link>
          </div>
          <dl className="ff-rise ff-d5 mt-12 flex flex-wrap gap-10">
            {stats.map((s) => (
              <div key={s.label}>
                <dt className="text-[13px] text-ink-dim">{s.label}</dt>
                <dd className="mt-1 font-display text-[32px] font-semibold">{s.value}</dd>
              </div>
            ))}
          </dl>
        </div>

        <DemoConsole demos={demos} />
      </section>

      <div className="ff-marquee border-t border-line-soft py-[22px]" aria-label="Tools used across the library">
        <div className="ff-track whitespace-nowrap font-display text-xl font-medium text-[#8E8AA3]">
          {[0, 1].map((copy) =>
            tools.map((t) => (
              <span key={`${copy}-${t}`} aria-hidden={copy === 1} className="flex items-center gap-12">
                {t}
                <span className="text-line-strong" aria-hidden="true">
                  ✦
                </span>
              </span>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
