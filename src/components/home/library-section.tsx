"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { WorkflowCard } from "@/components/workflow-card";
import { categories } from "@/data/categories";
import { workflows } from "@/data/workflows";
import { getCategoryAccent } from "@/lib/categoryColors";
import { matchesQuery } from "@/lib/search";

const blurbs: Record<string, string> = {
  "project-management": "plans, status, risks",
  "knowledge-management": "SOPs, notes, research",
  productivity: "email, planning, writing",
  operations: "processes, reporting",
  automation: "Zapier, Make, n8n",
  "ai-agents": "research, support, review",
};

const examples = ["Create a project plan", "Summarize meeting notes", "Build an SOP", "Automate reporting"];

export function LibrarySection() {
  const [query, setQuery] = useState("");
  const results = useMemo(() => matchesQuery(query), [query]);
  const searching = query.trim().length > 0;

  return (
    <section id="library" className="scroll-mt-20">
      <div className="mx-auto max-w-6xl px-6 py-20 sm:px-8 sm:py-24">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="ff-eyebrow">The Library</p>
            <h2 className="mt-2.5 font-display text-[clamp(30px,4vw,44px)] font-semibold tracking-[-0.02em]">
              Start from the problem.
            </h2>
          </div>
          <form
            role="search"
            onSubmit={(e) => e.preventDefault()}
            className="flex min-w-[260px] flex-[0_1_440px] gap-2"
          >
            <label htmlFor="library-search" className="sr-only">
              Search workflows
            </label>
            <input
              id="library-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="What are you trying to get done?"
              className="h-12 min-w-0 flex-1 rounded-xl border border-line bg-surface px-4 text-[15px] text-ink placeholder:text-ink-dim focus:border-lilac focus:outline-none focus:ring-2 focus:ring-lilac/25"
            />
            <button
              type="submit"
              aria-label="Search"
              className="flex h-12 w-12 items-center justify-center rounded-xl bg-ink text-foundry-white"
            >
              <Search className="h-[18px] w-[18px]" aria-hidden="true" />
            </button>
          </form>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {examples.map((ex) => (
            <button
              key={ex}
              type="button"
              onClick={() => setQuery(ex)}
              className="min-h-11 rounded-full border border-line bg-surface px-4 text-sm text-ink-soft transition-colors hover:border-lilac hover:text-ink"
            >
              {ex}
            </button>
          ))}
        </div>

        {searching ? (
          <div className="mt-10" aria-live="polite">
            <p className="text-sm font-medium text-ink-dim">
              {results.length === 0
                ? `No workflows match "${query.trim()}"`
                : `${results.length} ${results.length === 1 ? "result" : "results"} for "${query.trim()}"`}
            </p>
            {results.length > 0 && (
              <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
                {results.map((w) => (
                  <WorkflowCard
                    key={w.id}
                    title={w.title}
                    category={w.category}
                    benefit={w.timeSaved}
                    tools={w.tools}
                    href={`/workflows/${w.slug}`}
                  />
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="ff-reveal mt-9 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((c) => {
              const count = workflows.filter((w) => w.category === c.name).length;
              const accent = getCategoryAccent(c.name);
              return (
                <Link
                  key={c.slug}
                  href={`/categories/${c.slug}`}
                  className="ff-card flex flex-col gap-2.5 rounded-2xl border border-line bg-surface p-6"
                >
                  <span className={`h-2.5 w-2.5 rounded-[3px] ${accent.dotClass}`} aria-hidden="true" />
                  <span className="font-display text-xl font-semibold">{c.name}</span>
                  <span className="text-sm text-ink-dim">
                    {count} workflows · {blurbs[c.slug] ?? c.description}
                  </span>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
