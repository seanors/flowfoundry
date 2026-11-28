import Link from "next/link";
import FlowFoundryLogo from "@/components/FlowFoundryLogo";

const navLinks = [
  { label: "Library", href: "/explore" },
  { label: "The Lab", href: "/lab" },
  { label: "This week", href: "/#new" },
  { label: "Resources", href: "/resources" },
  { label: "About", href: "/about" },
] as const;

export function Navbar() {
  return (
    <header className="sticky top-0 z-50 border-b border-line-soft bg-foundry-white/80 backdrop-blur-md">
      <nav
        aria-label="Main"
        className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-2 px-6 py-3 sm:px-8"
      >
        <Link href="/" className="inline-flex items-center py-1.5 text-ink" aria-label="FlowFoundry home">
          <FlowFoundryLogo height={28} />
        </Link>
        <div className="flex flex-wrap items-center gap-x-1 gap-y-1">
          {navLinks.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              className="rounded-lg px-3 py-2.5 text-[15px] text-ink-muted transition-colors hover:text-ink"
            >
              {link.label}
            </Link>
          ))}
          <Link
            href="/newsletter"
            className="ml-2 rounded-xl bg-ink px-4 py-2.5 text-[15px] font-semibold text-foundry-white transition-opacity hover:opacity-90"
          >
            Get Monday&apos;s workflow
          </Link>
        </div>
      </nav>
    </header>
  );
}
