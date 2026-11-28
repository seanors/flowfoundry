import Link from "next/link";
import { LabCard } from "@/components/lab-card";
import { labCases } from "@/data/lab";

export function LabPreview() {
  return (
    <section id="lab" className="ff-blueprint scroll-mt-20 border-y border-line-soft bg-surface-deep">
      <div className="mx-auto max-w-6xl px-6 py-20 sm:px-8 sm:py-24">
        <p className="ff-eyebrow">The Lab · Built by Sean</p>
        <h2 className="mt-2.5 max-w-[760px] font-display text-[clamp(30px,4vw,44px)] font-semibold tracking-[-0.02em]">
          Real systems I&apos;ve built with AI, and how they work.
        </h2>
        <p className="mt-4 max-w-[640px] text-[17px] leading-relaxed text-ink-muted">
          Each case shows the problem, the approach and the stack. Client and employer details are
          removed.
        </p>
        <div className="ff-reveal mt-11 grid grid-cols-1 gap-5 md:grid-cols-2">
          {labCases.map((c) => (
            <LabCard key={c.slug} item={c} />
          ))}
        </div>
        <Link href="/lab" className="mt-8 inline-block py-3 text-[15px] text-lilac hover:text-ink">
          Open the Lab →
        </Link>
      </div>
    </section>
  );
}
