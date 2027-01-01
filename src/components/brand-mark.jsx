import { cn } from "@/lib/utils";

/**
 * Inline version of favicon.svg: a rounded tile with a 3x2 grid of squares.
 * Rendered in currentColor so it adapts to the active theme.
 */
export function BrandMark({ className }) {
  return (
    <span
      className={cn(
        "flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm",
        className
      )}
    >
      <svg viewBox="0 0 32 32" className="size-5" aria-hidden="true">
        <g fill="currentColor">
          <rect x="7" y="7" width="5" height="5" rx="1.2" />
          <rect x="13.5" y="7" width="5" height="5" rx="1.2" />
          <rect x="7" y="13.5" width="5" height="5" rx="1.2" />
          <rect x="20" y="13.5" width="5" height="5" rx="1.2" />
          <rect x="13.5" y="20" width="5" height="5" rx="1.2" />
          <rect x="20" y="20" width="5" height="5" rx="1.2" opacity="0.55" />
        </g>
      </svg>
    </span>
  );
}
