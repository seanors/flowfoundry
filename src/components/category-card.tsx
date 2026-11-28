import Link from "next/link";
import {
  BookOpen,
  Bot,
  ClipboardList,
  Settings,
  Workflow,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { getCategoryAccent } from "@/lib/categoryColors";

const icons: Record<string, LucideIcon> = {
  ClipboardList,
  BookOpen,
  Zap,
  Settings,
  Workflow,
  Bot,
};

type CategoryCardProps = {
  name: string;
  description: string;
  slug: string;
  icon: string;
  count: number;
};

export function CategoryCard({
  name,
  description,
  slug,
  icon,
  count,
}: CategoryCardProps) {
  const Icon = icons[icon] ?? ClipboardList;
  const accent = getCategoryAccent(name);

  return (
    <Link href={`/categories/${slug}`} className="group block h-full">
      <article className="relative flex h-full flex-col overflow-hidden rounded-xl border border-white/8 bg-surface p-6 transition-all duration-200 group-hover:-translate-y-1 group-hover:shadow-lg group-hover:shadow-black/5">
        <span
          className={`absolute inset-x-0 top-0 h-1 ${accent.dotClass}`}
          aria-hidden="true"
        />
        <div
          className={`flex h-10 w-10 items-center justify-center rounded-lg ${accent.bgClass} ${accent.textClass}`}
        >
          <Icon className="h-5 w-5" aria-hidden="true" />
        </div>
        <h3 className="mt-4 text-lg font-medium text-forge-black">{name}</h3>
        <p className="mt-2 flex-1 text-sm leading-relaxed text-muted-foreground">
          {description}
        </p>
        <p className="mt-6 text-sm font-medium text-forge-black/60">
          {count} {count === 1 ? "workflow" : "workflows"}
        </p>
      </article>
    </Link>
  );
}