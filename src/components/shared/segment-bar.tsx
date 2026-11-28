import { cn } from "@/lib/utils";

const DEFAULT_COLORS = ["var(--ramp-1)", "var(--ramp-2)", "var(--ramp-3)", "var(--ramp-4)", "var(--ramp-5)"];

export type Segment = { label: string; value: number; color?: string };

/** Stacked proportion bar with a legend underneath. */
export function SegmentBar({
  segments,
  formatValue = (v) => String(v),
  label = "Fordeling",
  className,
}: {
  segments: Segment[];
  formatValue?: (value: number) => string;
  /** Accessible name for the bar. */
  label?: string;
  className?: string;
}) {
  const total = segments.reduce((s, x) => s + x.value, 0);
  const colored = segments.map((s, i) => ({ ...s, color: s.color ?? DEFAULT_COLORS[i % DEFAULT_COLORS.length] }));

  return (
    <div className={cn("flex flex-col gap-4", className)}>
      <div
        className="flex h-2.5 w-full gap-0.5 overflow-hidden rounded-full bg-secondary"
        role="img"
        aria-label={label}
      >
        {total > 0 &&
          colored
            .filter((s) => s.value > 0)
            .map((s) => (
              <div
                key={s.label}
                title={`${s.label}: ${formatValue(s.value)}`}
                className="h-full first:rounded-l-full last:rounded-r-full"
                style={{ width: `${(s.value / total) * 100}%`, background: s.color }}
              />
            ))}
      </div>
      <ul className="grid gap-x-6 gap-y-2 sm:grid-cols-2">
        {colored.map((s) => (
          <li key={s.label} className="flex items-center justify-between gap-3 text-sm">
            <span className="flex min-w-0 items-center gap-2">
              <span aria-hidden className="size-2 shrink-0 rounded-[2px]" style={{ background: s.color }} />
              <span className="truncate text-muted-foreground">{s.label}</span>
            </span>
            <span className="font-mono text-xs tabular-nums text-foreground">
              {formatValue(s.value)}
              {total > 0 && <span className="ml-2 text-muted-foreground">{Math.round((s.value / total) * 100)}%</span>}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
