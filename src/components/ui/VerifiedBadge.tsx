import type { VerificationKind, VerifiedBadgeInfo } from "@/lib/types";
import { REVIEWED_META, VERIFICATION_META } from "@/lib/labels";
import { formatDate } from "@/lib/format";
import { CheckShield } from "./icons";
import { cn } from "@/lib/cn";

/**
 * A single verified badge. Green = "safe/confirmed" and stays distinct from
 * brand plum (§4). Hover/focus reveals exactly what the badge guarantees.
 */
export function VerifiedBadge({
  kind,
  checkedOn,
  size = "md",
}: {
  kind: VerificationKind | "reviewed";
  /** ISO date of the check. Omit only where the badge is being explained, not awarded. */
  checkedOn?: string;
  size?: "sm" | "md";
}) {
  const reviewed = kind === "reviewed";
  const meta = reviewed ? REVIEWED_META : VERIFICATION_META[kind];
  const checked = checkedOn ? `Checked on ${formatDate(checkedOn)}.` : "";
  return (
    <span className="group/badge relative inline-flex">
      <span
        tabIndex={0}
        role="img"
        aria-label={`${meta.label}. ${meta.guarantee} ${checked}`.trim()}
        className={cn(
          "inline-flex items-center gap-1.5 rounded-full font-medium ring-1",
          reviewed
            ? "bg-surface-muted text-ink-soft ring-line-strong"
            : "bg-verified-soft text-verified ring-verified/20",
          size === "sm" ? "px-2 py-0.5 text-[11px]" : "px-2.5 py-1 text-xs",
        )}
      >
        {!reviewed && <CheckShield className={size === "sm" ? "h-3 w-3" : "h-3.5 w-3.5"} />}
        {meta.label}
      </span>
      {/* Tooltip */}
      <span
        role="tooltip"
        className="pointer-events-none absolute bottom-full left-1/2 z-[100] mb-2 w-60 -translate-x-1/2 rounded-xl bg-surface-dark px-3 py-2.5 text-left text-xs leading-relaxed text-white opacity-0 shadow-float ring-1 ring-white/10 transition-opacity duration-150 group-hover/badge:opacity-100 group-focus-within/badge:opacity-100"
      >
        <span className="mb-0.5 block font-semibold">{meta.label}</span>
        {meta.guarantee}
        {checked && <span className="mt-1 block font-medium">{checked}</span>}
      </span>
    </span>
  );
}

/** The verified strip shown on cards and PDPs. */
export function VerifiedStrip({
  badges,
  size = "md",
  max,
  vertical = false,
}: {
  badges: VerifiedBadgeInfo[];
  size?: "sm" | "md";
  max?: number;
  /** Stack badges one above the other instead of wrapping in a row. */
  vertical?: boolean;
}) {
  const shown = max ? badges.slice(0, max) : badges;
  const rest = badges.length - shown.length;
  return (
    <div
      className={cn(
        "flex gap-1.5",
        vertical ? "flex-col items-start" : "flex-wrap items-center",
      )}
    >
      {shown.map((b) => (
        <VerifiedBadge key={b.kind} kind={b.kind} checkedOn={b.verifiedOn} size={size} />
      ))}
      {rest > 0 && (
        <span className="text-xs font-medium text-ink-soft">+{rest} more</span>
      )}
    </div>
  );
}
