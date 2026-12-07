import { Check } from "lucide-react";

/*
 * The parts the card illustrations are drawn with (see BenefitArt and
 * CompareArt).
 *
 * An illustration is drawn on a stage of 420 by 200 units that scales with
 * its card (see ".art" in globals.css). Things are placed by their centre, in
 * those units, and the wires between them are drawn in an SVG with the same
 * coordinates.
 *
 * The parts are made for navy, and redraw themselves for a stage on a pale
 * card (see `paper:` in globals.css).
 *
 * The illustrations are decoration: the card's own words say what they show,
 * so the whole stage is hidden from screen readers.
 */

/** A length in the stage's units. */
export const u = (n: number) => `calc(var(--u) * ${n})`;
/** Where something's centre sits on the stage. */
export const at = (x: number, y: number) => ({ left: u(x), top: u(y) });
/** How far into its loop a move starts. Negative values start it part-way through, to put two loops out of step. */
export const wait = (seconds: number) => ({ animationDelay: `${seconds}s` });

export const pin = "absolute -translate-x-1/2 -translate-y-1/2";
/** A bar standing in for a line of text. */
export const line = "h-1.5 rounded-full";
export const glow =
  "[filter:drop-shadow(0_0_calc(var(--u)*3)_var(--color-sky))] paper:[filter:drop-shadow(0_0_calc(var(--u)*3)_color-mix(in_srgb,var(--color-blue)_45%,transparent))]";

/**
 * The stage and the backdrop behind it. It is made for navy; `light` is for a
 * drawing on a pale card. Where the card gives it more height than the stage
 * needs, the stage stays in the middle and the backdrop fills the rest.
 */
export function Stage({
  light = false,
  className = "",
  children,
}: {
  light?: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div
      aria-hidden
      data-paper={light || undefined}
      className={`art relative flex flex-col justify-center overflow-hidden ${className}`}
    >
      <span
        className={`absolute inset-0 opacity-80 transition-opacity duration-500 ease-out group-hover/card:opacity-100 ${
          light ? "art-paper" : "art-backdrop"
        }`}
      />
      <div className={`relative mx-auto h-50 w-105 shrink-0 text-sub ${light ? "text-navy" : "text-white"}`}>
        {children}
      </div>
    </div>
  );
}

/** The layer the wires are drawn on. One unit here is one unit of the stage. */
export function Wires({ children }: { children: React.ReactNode }) {
  return (
    <svg viewBox="0 0 420 200" fill="none" className="absolute inset-0 size-full overflow-visible">
      {children}
    </svg>
  );
}

/** A dashed wire whose dashes drift towards its end. With `spark`, a light runs its length once a loop, starting that many seconds in. */
export function Wire({ d, spark }: { d: string; spark?: number }) {
  return (
    <>
      <path
        d={d}
        strokeWidth="1.25"
        strokeLinecap="round"
        strokeDasharray="3 5"
        className="animate-art-drift stroke-white/30 paper:stroke-navy/25"
      />
      {spark !== undefined && (
        <path
          d={d}
          pathLength={100}
          strokeWidth="2"
          strokeLinecap="round"
          style={wait(spark)}
          className="art-spark animate-art-spark stroke-sky paper:stroke-blue"
        />
      )}
    </>
  );
}

/** A point of light. Put it where two grid lines cross: at multiples of 28 both ways. */
export function Node({ x, y, delay = 0 }: { x: number; y: number; delay?: number }) {
  return <span style={{ ...at(x, y), ...wait(delay) }} className={`${pin} art-node size-8 animate-art-breathe`} />;
}

/**
 * A square of glass holding an icon. `lit` is for the one tile the drawing is
 * about. `float` makes it hover, and says how far into the loop it starts.
 * `badge` goes in the small disc on its corner.
 */
export function Tile({
  x,
  y,
  size,
  lit = false,
  float,
  badge,
  children,
}: {
  x: number;
  y: number;
  size: string;
  lit?: boolean;
  float?: number;
  badge?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <span
      style={{ ...at(x, y), ...(float === undefined ? {} : wait(float)) }}
      className={`${pin} grid place-items-center rounded-xl ${size} ${
        lit ? "art-lit" : "art-glass text-sky paper:text-blue"
      } ${float === undefined ? "" : "animate-art-float"}`}
    >
      {children}
      {badge && (
        <span
          className={`absolute -top-1.5 -right-1.5 grid size-4.5 place-items-center rounded-full text-micro font-semibold ring-2 ring-navy paper:ring-surface ${
            lit ? "bg-white text-navy paper:bg-navy paper:text-white" : "bg-sky text-navy paper:bg-blue paper:text-white"
          }`}
        >
          {badge}
        </span>
      )}
    </span>
  );
}

/** A small card: an icon in a disc and a couple of lines standing in for text. */
export function Chip({
  x,
  y,
  icon,
  lines = ["w-9", "w-6"],
}: {
  x: number;
  y: number;
  icon: React.ReactNode;
  lines?: string[];
}) {
  return (
    <span style={at(x, y)} className={`${pin} art-glass flex items-center gap-2 rounded-lg py-2 pr-3 pl-2`}>
      <span className="grid size-6 shrink-0 place-items-center rounded-full bg-sky/15 text-sky paper:bg-tint paper:text-blue">
        {icon}
      </span>
      <span className="flex flex-col gap-1.5">
        {lines.map((width, i) => (
          <span
            key={i}
            className={`${line} ${i ? "bg-white/15 paper:bg-navy/10" : "bg-white/30 paper:bg-navy/20"} ${width}`}
          />
        ))}
      </span>
    </span>
  );
}

/** The tick for a tile's badge. */
export const tick = <Check className="size-2.5" strokeWidth={3.5} />;
