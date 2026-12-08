import Link from "next/link";

/** The box the mark is drawn in: 32 by 32, centred on the origin, with the ring's outer edge 15 from the centre. */
export const MARK_BOX = "-16 -16 32 32";

/**
 * The Polaris mark: a compass needle running corner to corner through a ring,
 * which breaks to let it through. The two halves of the ring, then the needle,
 * each drawn as its own closed shape.
 */
export const MARK_PATHS = [
  "M9.613 -11.515A15 15 0 0 0 -11.515 9.613L-9.324 5.509A10.83 10.83 0 0 1 5.509 -9.324Z",
  "M-9.613 11.515A15 15 0 0 0 11.515 -9.613L9.324 -5.509A10.83 10.83 0 0 1 -5.509 9.324Z",
  "M10.957 -10.957L3.33 3.33L-10.957 10.957L-3.33 -3.33Z",
];

export function LogoMark({ className = "size-6" }: { className?: string }) {
  return (
    <svg viewBox={MARK_BOX} aria-hidden className={className} fill="currentColor">
      <path d={MARK_PATHS.join("")} />
    </svg>
  );
}

/**
 * The mark, then the name as a wordmark in the display face. It only ever
 * sits on navy (the navigation bar and the footer), so both are white.
 */
export function Logo() {
  return (
    <Link
      href="/"
      aria-label="Polaris Consulting home"
      className="flex shrink-0 items-center gap-2 py-3 text-white transition-opacity duration-200 hover:opacity-80"
    >
      <LogoMark className="size-5 md:size-6" />
      <span className="font-display text-md tracking-[-0.02em] whitespace-nowrap md:text-[1.25rem]">
        Polaris Consulting
      </span>
    </Link>
  );
}
