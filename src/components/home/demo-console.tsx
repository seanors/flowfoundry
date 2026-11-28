"use client";

import Link from "next/link";
import { useState } from "react";
import { Play } from "lucide-react";

export type Demo = {
  label: string;
  slug: string;
  prompt: string;
  tools: string[];
  /** Clearly labelled fictional sample output. */
  output: string;
};

/** "Try a workflow" console on the homepage. */
export function DemoConsole({ demos }: { demos: Demo[] }) {
  const [picked, setPicked] = useState(0);
  const [ran, setRan] = useState(false);

  const demo = demos[picked];

  return (
    <div className="ff-console-wrap ff-rise ff-d3 min-w-0 flex-[1_1_520px] shadow-[0_30px_80px_rgba(0,0,0,0.45)]">
      <div className="overflow-hidden rounded-[20px] bg-[rgba(19,17,28,0.94)]">
        <div className="flex items-center justify-between border-b border-line px-[18px] py-3.5 font-mono text-[13px]">
          <span className="text-ink-dim">try-a-workflow</span>
          <span className="text-xs text-lilac">live demo</span>
        </div>

        <div role="tablist" aria-label="Pick a workflow" className="flex flex-wrap gap-2 px-[18px] pt-4">
          {demos.map((d, i) => {
            const active = i === picked;
            return (
              <button
                key={d.slug}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setPicked(i);
                  setRan(false);
                }}
                className={
                  active
                    ? "min-h-11 rounded-full border border-lilac bg-lilac px-4 text-sm font-semibold text-foundry-white"
                    : "min-h-11 rounded-full border border-line bg-surface-raised px-4 text-sm font-medium text-ink-soft transition-colors hover:bg-[#2A2640]"
                }
              >
                {d.label}
              </button>
            );
          })}
        </div>

        <div className="p-[18px]">
          <p className="mb-2 font-mono text-xs text-ink-dim">PROMPT</p>
          <pre className="max-h-[190px] overflow-auto whitespace-pre-wrap rounded-xl border border-line-soft bg-foundry-white p-3.5 font-mono text-[13px] leading-relaxed text-ink-soft">
            {demo.prompt}
            <span className="ff-caret" aria-hidden="true" />
          </pre>

          <div className="mt-3.5 flex flex-wrap items-center justify-between gap-3">
            <span className="text-[13px] text-ink-dim">
              Works in {demo.tools.join(", ")}
              {" · "}
              <Link href={`/workflows/${demo.slug}`} className="text-lilac hover:text-ink">
                Full workflow
              </Link>
            </span>
            <button
              type="button"
              onClick={() => setRan(true)}
              className="inline-flex min-h-11 items-center gap-2 rounded-[10px] bg-brand-violet px-[18px] text-[15px] font-semibold text-white transition-shadow hover:shadow-[0_0_0_4px_rgba(167,139,250,0.25)]"
            >
              <Play className="h-4 w-4" aria-hidden="true" />
              {ran ? "Run again" : "Run"}
            </button>
          </div>

          <div aria-live="polite">
            {ran ? (
              <div key={`${picked}-out`} className="ff-out mt-4 border-t border-dashed border-line pt-4">
                <p className="mb-2 font-mono text-xs text-signal">SAMPLE OUTPUT · fictional project</p>
                <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed text-ink">{demo.output}</pre>
              </div>
            ) : (
              <p className="mt-4 text-[13px] text-ink-dim">
                Pick a task and press Run to see what the prompt produces.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
