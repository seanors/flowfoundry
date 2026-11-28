import Link from "next/link";
import FlowFoundryLogo from "@/components/FlowFoundryLogo";

const navLinks = [
  { label: "Library", href: "/explore" },
  { label: "The Lab", href: "/lab" },
  { label: "Resources", href: "/resources" },
  { label: "Submit an idea", href: "/submit" },
  { label: "Newsletter", href: "/newsletter" },
  { label: "About", href: "/about" },
] as const;

export function Footer() {
  return (
    <footer className="border-t border-line-soft px-6 py-10 sm:px-8">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-3">
          <Link href="/" aria-label="FlowFoundry home" className="text-ink">
            <FlowFoundryLogo height={26} />
          </Link>
          <p className="text-sm text-ink-dim">
            © {new Date().getFullYear()} FlowFoundry. Practical AI workflows, forged from real work.
          </p>
        </div>
        <nav aria-label="Footer" className="flex flex-wrap gap-x-5 gap-y-1">
          {navLinks.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              className="py-2 text-sm text-ink-dim transition-colors hover:text-ink"
            >
              {link.label}
            </Link>
          ))}
        </nav>
      </div>
    </footer>
  );
}
