import { BRAND } from "@/lib/config/site";

/**
 * The TravelMedSignpost mark: a signpost with two arrow boards in front of a globe, in the
 * app's tropical palette (lagoon teal, deep sea, coral, sand).
 */
export function LogoMark({ className = "size-9" }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true" focusable="false">
      <rect width="40" height="40" rx="11" fill="rgb(var(--c-primary))" />
      <circle cx="20" cy="21" r="12" fill="rgb(var(--c-navy))" />
      <path
        d="M8.5 21h23M20 9c-4 3.5-4 20.5 0 24M20 9c4 3.5 4 20.5 0 24"
        stroke="rgb(var(--c-sky-soft))"
        strokeWidth="1.3"
        fill="none"
        opacity="0.7"
      />
      <rect x="18.6" y="8" width="2.8" height="25" rx="1.4" fill="#ffffff" />
      <path d="M21 11h10l3 3-3 3H21z" fill="rgb(var(--c-sun))" />
      <path d="M19 19H9l-3 3 3 3h10z" fill="rgb(var(--c-pop))" />
    </svg>
  );
}

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <LogoMark />
      {!compact && (
        <span className="font-display text-[15px] font-extrabold tracking-[-0.03em] text-ink min-[360px]:text-[17px] sm:text-[19px]">
          TravelMed<span className="text-primary">Signpost</span>
          <span className="sr-only"> ({BRAND.tagline})</span>
        </span>
      )}
    </span>
  );
}
