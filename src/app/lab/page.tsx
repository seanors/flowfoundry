import type { Metadata } from "next";
import { Footer } from "@/components/footer";
import { LabCard } from "@/components/lab-card";
import { Navbar } from "@/components/navbar";
import { labCases } from "@/data/lab";

const description =
  "Real systems built with AI: escalation automation, tax analytics, a meeting-to-knowledge pipeline and a personal styling app. Problem, approach and stack for each.";

export const metadata: Metadata = {
  title: "The Lab",
  description,
  openGraph: { title: "The Lab", description, url: "/lab", type: "website", siteName: "FlowFoundry" },
  twitter: { card: "summary_large_image", title: "The Lab", description },
  alternates: { canonical: "/lab" },
};

export default function LabPage() {
  return (
    <>
      <Navbar />
      <main className="ff-blueprint min-h-screen">
        <section className="mx-auto max-w-6xl px-6 py-16 sm:px-8 sm:py-24">
          <p className="ff-eyebrow ff-rise ff-d1">The Lab · Built by Sean</p>
          <h1 className="ff-rise ff-d2 mt-3 max-w-3xl font-display text-[clamp(36px,5vw,56px)] font-bold leading-[1.05] tracking-[-0.03em]">
            Real systems I&apos;ve built with AI.
          </h1>
          <p className="ff-rise ff-d3 mt-5 max-w-2xl text-lg leading-relaxed text-ink-muted">
            Every workflow in the library starts as something I needed at work or at home. These are
            the builds behind them: what the problem was, how it works, and what I learned. Client
            and employer details are removed.
          </p>
          <div className="ff-rise ff-d4 mt-12 grid grid-cols-1 gap-5 md:grid-cols-2">
            {labCases.map((c) => (
              <LabCard key={c.slug} item={c} />
            ))}
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
