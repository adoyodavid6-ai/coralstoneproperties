import Link from "next/link";
import type { Guide } from "@/lib/guides";

export function GuideCards({ guides, level = "h3" }: { guides: Guide[]; level?: "h2" | "h3" }) {
  const Heading = level;
  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {guides.map((g) => (
        <li key={g.slug}>
          <Link
            href={`/guides/${g.slug}`}
            className="group block h-full rounded-2xl border border-line bg-surface-raised p-6 shadow-card transition-colors hover:border-accent"
          >
            <Heading className="font-serif text-lg font-semibold text-primary group-hover:text-accent">{g.title}</Heading>
            <p className="mt-2 text-sm leading-relaxed text-ink-soft">{g.description}</p>
          </Link>
        </li>
      ))}
    </ul>
  );
}
