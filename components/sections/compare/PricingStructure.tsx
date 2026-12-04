"use client";

import { useId, useState, type CSSProperties } from "react";
import { StarMark } from "@/components/ui/Logo";
import { comparison, erpCosts } from "@/lib/content";

const { pricing } = comparison;
const polaris = comparison.options[0];

/* Anything that arrives when the diagram comes into view waits for --at, so its parts can follow one another. */
const wait = "delay-(--at) motion-reduce:delay-0";
const at = (ms: number) => ({ "--at": `${ms}ms` }) as CSSProperties;

/**
 * One stretch of the time line: what it starts from, a line with a dot at
 * its start that is drawn from left to right, and what is paid during it.
 * The last stretch has no end, so its line runs off into an arrowhead.
 */
function Stretch({
  from,
  paid,
  delay,
  open = false,
  children,
}: {
  from: string;
  paid: string;
  delay: number;
  open?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div style={at(delay)}>
      <p className="text-caption text-white">{from}</p>
      <div aria-hidden className="relative mt-3 flex h-2 items-center">
        <span
          className={`h-px w-full origin-left scale-x-0 bg-white/25 transition-[scale] duration-700 ease-swift group-data-[live=true]/view:scale-x-100 ${wait}`}
        />
        <span
          className={`absolute left-0 size-2 scale-0 rounded-full bg-sky transition-[scale] duration-500 ease-swift group-data-[live=true]/view:scale-100 ${wait}`}
        />
        {open && (
          <span className="absolute right-0 size-2 rotate-45 border-t border-r border-white/40 opacity-0 transition-opacity delay-700 duration-500 group-data-[live=true]/view:opacity-100 motion-reduce:delay-0" />
        )}
      </div>
      <p className={`mono-label mt-5 text-mist ${open ? "md:pl-4" : ""}`}>{paid}</p>
      <div className={`mt-3 flex flex-col gap-2 ${open ? "md:pl-4" : "md:pr-4"}`}>{children}</div>
    </div>
  );
}

/**
 * The three costs of a Polaris ERP, drawn on a time line: the one that is
 * paid once before going live, then the two that come round every year. Each
 * cost is a bar that grows out from the left when the diagram comes into
 * view, and a button: the one that is chosen turns white, and what it covers
 * is written out underneath. Beside the diagram, the same things as a typical
 * packaged ERP charges for them.
 *
 * The diagram is on navy and the packaged ERP on the quiet surface, side by
 * side from "xl" and one above the other below that. On a phone the two
 * stretches of the time line are stacked as well.
 */
export function PricingStructure() {
  const [chosen, setChosen] = useState(0);
  const detailId = useId();

  const bar = (n: number) => {
    const cost = erpCosts[n];
    const on = n === chosen;
    return (
      <button
        key={cost.title}
        type="button"
        aria-pressed={on}
        aria-controls={detailId}
        onClick={() => setChosen(n)}
        style={at(350 + n * 130)}
        className="group/bar relative flex min-h-14 w-full items-center rounded-md px-4 py-3 text-left"
      >
        {/* The growth and the change of colour are on separate layers, so choosing a bar never waits for --at. */}
        <span
          aria-hidden
          className={`absolute inset-0 origin-left scale-x-0 transition-[scale] duration-700 ease-swift group-data-[live=true]/view:scale-x-100 ${wait}`}
        >
          <span
            className={`block size-full rounded-md transition-colors duration-300 ease-out ${
              on ? "bg-white" : "bg-white/10 group-hover/bar:bg-white/[0.18]"
            }`}
          />
        </span>
        <span
          className={`relative flex flex-1 flex-wrap items-center gap-x-3 gap-y-1.5 opacity-0 transition-opacity duration-500 ease-out group-data-[live=true]/view:opacity-100 ${wait}`}
        >
          <span className={`mono-label transition-colors duration-300 ${on ? "text-blue" : "text-sky"}`}>
            {String(n + 1).padStart(2, "0")}
          </span>
          <span className={`flex-1 text-body font-medium transition-colors duration-300 ${on ? "text-navy" : "text-white"}`}>
            {cost.title}
          </span>
          {cost.note && (
            <span
              className={`rounded-sm px-2 py-1 text-sub font-medium transition-colors duration-300 ${
                on ? "bg-tint text-navy" : "bg-white/10 text-white"
              }`}
            >
              {cost.note}
            </span>
          )}
        </span>
      </button>
    );
  };

  return (
    <div className="grid gap-2 lg:gap-3 xl:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
      <div className="flex flex-col rounded-lg bg-navy p-6 md:p-8 lg:p-10" data-tone="dark">
        <p className="flex items-center gap-2.5 text-caption text-mist">
          <StarMark className="size-4 text-blue" />
          {polaris.name}
        </p>
        <h3 className="mt-4 max-w-[28rem] text-h4 text-balance text-white">
          No per-user fees. Three costs. <span className="text-sky">No surprises.</span>
        </h3>

        <div className="mt-8 grid gap-y-8 md:mt-10 md:mb-8 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
          <Stretch from="Kick-off" paid="One-time" delay={150}>
            {bar(0)}
          </Stretch>
          <Stretch from="Go live, in about 3 months" paid="Every year" delay={400} open>
            {bar(1)}
            {bar(2)}
          </Stretch>
        </div>

        {/* The three explanations lie on top of each other, so the panel is as tall as the longest and does not move when another is chosen. */}
        <div id={detailId} className="mt-8 grid border-t border-white/15 pt-6 md:mt-auto">
          {erpCosts.map((cost, n) => (
            <p
              key={cost.title}
              data-on={n === chosen}
              className="col-start-1 row-start-1 max-w-[40rem] text-body text-pretty text-white/80 transition-[opacity,translate,visibility] duration-200 ease-out data-[on=false]:invisible data-[on=false]:translate-y-1 data-[on=false]:opacity-0 data-[on=true]:delay-100 data-[on=true]:duration-500"
            >
              {cost.body}
            </p>
          ))}
        </div>
      </div>

      <div className="rounded-lg bg-surface p-6 md:p-8 lg:p-10">
        <h3 className="text-h5 text-navy">Against a typical packaged ERP</h3>

        {/* Three columns where there is room for them. On a phone the name of each row sits above its two answers. */}
        <div
          role="table"
          aria-label="What is paid for a Polaris Custom ERP and for a typical packaged ERP"
          className="mt-6 text-caption"
        >
          <div role="row" className="grid grid-cols-2 gap-x-4 pb-3 font-medium text-muted sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)]">
            <span role="columnheader" className="sr-only sm:not-sr-only">
              <span className="sr-only">What is charged</span>
            </span>
            <span role="columnheader" className="text-navy">
              {polaris.short}
            </span>
            <span role="columnheader">{pricing.packaged.short}</span>
          </div>
          {pricing.rows.map((r) => (
            <div
              key={r.label}
              role="row"
              className="grid grid-cols-2 gap-x-4 gap-y-1 border-t border-navy/10 py-3.5 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)]"
            >
              <span role="rowheader" className="col-span-2 text-muted sm:col-span-1">
                {r.label}
              </span>
              <span role="cell" className="font-medium text-pretty text-navy">
                {r.polaris}
              </span>
              <span role="cell" className="text-pretty text-slate">
                {r.packaged}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
