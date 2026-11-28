import Image from "next/image";
import Link from "next/link";

export function FounderSection() {
  return (
    <section id="about" className="scroll-mt-20 border-t border-line-soft">
      <div className="ff-reveal mx-auto flex max-w-6xl flex-wrap items-center gap-12 px-6 py-20 sm:px-8 sm:py-24">
        <Image
          src="/founder.jpg"
          alt="Sean Rosas, founder of FlowFoundry"
          width={220}
          height={220}
          className="h-[220px] w-[220px] rounded-3xl border border-line object-cover"
        />
        <div className="min-w-0 flex-[1_1_480px]">
          <blockquote className="font-display text-[clamp(24px,3vw,34px)] font-medium leading-snug tracking-[-0.01em]">
            “I don&apos;t want you impressed by AI. I want you finding the one workflow that gives you
            some time back for the things that really matter to you.”
          </blockquote>
          <p className="mt-5 text-base text-ink-muted">
            Sean Rosas · Global tax operations lead. Builds with Claude, Power Automate and Notion.
            Works in English, Spanish and Portuguese.
          </p>
          <Link href="/about" className="mt-4 inline-block py-3 text-[15px] text-lilac hover:text-ink">
            Read the story →
          </Link>
        </div>
      </div>
    </section>
  );
}
