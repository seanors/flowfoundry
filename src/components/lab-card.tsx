import Link from "next/link";
import { labStatusColor, type LabCase } from "@/data/lab";

export function LabCard({ item }: { item: LabCase }) {
  return (
    <Link
      href={`/lab/${item.slug}`}
      className="ff-card flex min-w-0 flex-col gap-[18px] rounded-[18px] border border-line bg-surface p-7"
    >
      <div className="flex items-center justify-between gap-3">
        <span className="font-mono text-xs uppercase text-ink-dim">
          {item.number} · {item.kind}
        </span>
        <span className={`text-xs font-semibold ${labStatusColor[item.status]}`}>● {item.status}</span>
      </div>
      <h3 className="font-display text-2xl font-semibold leading-tight">{item.title}</h3>
      <dl className="grid gap-3 text-[15px] leading-relaxed">
        <div>
          <dt className="text-[13px] text-ink-dim">Problem</dt>
          <dd className="mt-0.5 text-ink-soft">{item.problem}</dd>
        </div>
        <div>
          <dt className="text-[13px] text-ink-dim">Approach</dt>
          <dd className="mt-0.5 text-ink-soft">{item.approach}</dd>
        </div>
      </dl>
      <div className="mt-auto flex flex-wrap gap-2 font-mono text-xs text-ink-soft">
        {item.stack.map((s) => (
          <span key={s} className="rounded-md border border-line px-2.5 py-1.5">
            {s}
          </span>
        ))}
      </div>
    </Link>
  );
}
