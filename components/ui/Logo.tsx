import Link from "next/link";
import { logoArt, type LogoVariant } from "@/components/ui/logo-art";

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

/** Blue on light, white on navy, navy when the artwork has to be one colour and blue is not used. */
export type LogoTone = "blue" | "white" | "navy";

const toneClass: Record<LogoTone, string> = {
  blue: "text-blue",
  white: "text-white",
  navy: "text-navy",
};

export function LogoMark({ className = "size-6" }: { className?: string }) {
  return (
    <svg viewBox={MARK_BOX} aria-hidden className={className} fill="currentColor">
      <path d={MARK_PATHS.join("")} />
    </svg>
  );
}

/**
 * An approved logo. `horizontal` is the mark beside the name, `stacked` is the
 * mark above it, `wordmark` is the name alone, and `mark` is the compass alone.
 * The name is the locked wordmark, not type.
 */
export function LogoArt({
  variant,
  tone,
  className = "",
}: {
  variant: LogoVariant;
  tone: LogoTone;
  className?: string;
}) {
  if (variant === "mark") return <LogoMark className={`${toneClass[tone]} ${className}`} />;

  const art = logoArt[variant];
  const [, , width, height] = art.viewBox.split(" ");

  return (
    <svg
      viewBox={art.viewBox}
      aria-hidden
      fill="currentColor"
      style={{ aspectRatio: `${width} / ${height}` }}
      className={`block w-auto ${toneClass[tone]} ${className}`}
    >
      {art.paths.map((path, index) => (
        <path key={index} d={path.d} transform={path.transform} />
      ))}
    </svg>
  );
}

/**
 * The horizontal lockup in white. It only sits on navy: the navigation bar
 * and the footer.
 */
export function Logo() {
  return (
    <Link
      href="/"
      aria-label="Polaris Consulting home"
      className="flex shrink-0 items-center py-3 text-white transition-opacity duration-200 hover:opacity-80"
    >
      <LogoArt variant="horizontal" tone="white" className="h-5 md:h-6" />
    </Link>
  );
}
