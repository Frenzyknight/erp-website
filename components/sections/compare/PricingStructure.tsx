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
 * its start that is drawn from left to right, and the costs that fall due during it.
 * The last stretch has no end, so its line runs off into an arrowhead.
 */
function Stretch({
  from,
  delay,
  open = false,
  children,
}: {
  from: string;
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
        {/* The glow runs along the line once it is drawn, and is clipped to it. */}
        <span className="line-glow absolute inset-0" />
        <span
          className={`absolute left-0 size-2 scale-0 rounded-full bg-sky transition-[scale] duration-500 ease-swift group-data-[live=true]/view:scale-100 ${wait}`}
        />
        {open && (
          <span className="absolute right-0 size-2 rotate-45 border-t border-r border-white/40 opacity-0 transition-opacity delay-700 duration-500 group-data-[live=true]/view:opacity-100 motion-reduce:delay-0" />
        )}
      </div>
      <div className={`mt-5 flex flex-col gap-2 ${open ? "md:pl-4" : "md:pr-4"}`}>{children}</div>
    </div>
  );
}

/*
 * The name of what is charged, then Polaris, then the standard ERP. On a
 * phone the two answers' columns are narrow, and Polaris's is a navy panel,
 * as in the comparison table.
 */
const cols =
  "grid grid-cols-[minmax(0,1fr)_5.5rem_5.5rem] sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)] sm:gap-x-4";

/**
 * The costs of a Polaris ERP, drawn on a time line: the one that is paid once
 * before going live, then the two that come round every year. Each cost is a
 * bar that grows out from the left when the diagram comes into view, and a
 * button: the one that is chosen turns white, and what it covers is written
 * out underneath. Beside the diagram, the same things as a typical standard
 * ERP charges for them.
 *
 * The diagram is on navy and the standard ERP on the quiet surface, side by
 * side from "xl" and one above the other below that. On a phone the two
 * stretches of the time line are stacked as well, the bars do not open and
 * the explanation is left out, and the table keeps its columns, with a few
 * words to an answer.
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
        className="group/bar relative flex min-h-12 w-full items-center rounded-md px-4 py-3 text-left max-sm:pointer-events-none sm:min-h-14"
      >
        {/* The growth and the change of colour are on separate layers, so choosing a bar never waits for --at. */}
        <span
          aria-hidden
          className={`absolute inset-0 origin-left scale-x-0 transition-[scale] duration-700 ease-swift group-data-[live=true]/view:scale-x-100 ${wait}`}
        >
          {/* On a phone nothing is chosen, so every bar looks the same. */}
          <span
            className={`block size-full rounded-md transition-colors duration-300 ease-out ${
              on ? "bg-white/10 sm:bg-white" : "bg-white/10 group-hover/bar:bg-white/[0.18]"
            }`}
          />
        </span>
        <span
          className={`relative flex flex-1 flex-wrap items-center gap-x-3 gap-y-1.5 opacity-0 transition-opacity duration-500 ease-out group-data-[live=true]/view:opacity-100 ${wait}`}
        >
          <span className={`mono-label transition-colors duration-300 ${on ? "text-sky sm:text-blue" : "text-sky"}`}>
            {String(n + 1).padStart(2, "0")}
          </span>
          <span
            className={`flex-1 text-body font-medium transition-colors duration-300 ${
              on ? "text-white sm:text-navy" : "text-white"
            }`}
          >
            {cost.title}
          </span>
          {cost.note && (
            <span
              className={`rounded-sm px-2 py-1 text-sub font-medium transition-colors duration-300 ${
                on ? "bg-white/10 text-white sm:bg-tint sm:text-navy" : "bg-white/10 text-white"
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
          No per-user fees. <span className="text-sky">No surprises.</span>
        </h3>

        <div className="mt-6 grid gap-y-6 sm:mt-8 sm:gap-y-8 md:mt-10 md:mb-8 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
          <Stretch from="Kick-off" delay={150}>
            {bar(0)}
          </Stretch>
          <Stretch from="Go live, in about 3 months" delay={400} open>
            {bar(1)}
            {bar(2)}
          </Stretch>
        </div>

        {/* The three explanations lie on top of each other, so the panel is as tall as the longest and does not move when another is chosen. */}
        <div id={detailId} className="mt-8 grid border-t border-white/15 pt-6 max-sm:sr-only md:mt-auto">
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

      <div className="rounded-lg bg-surface p-5 sm:p-6 md:p-8 lg:p-10">
        <h3 className="text-h5 text-navy">Against a typical standard ERP</h3>

        <div className="relative mt-6 text-caption max-sm:pb-3">
          {/* The navy panel is laid out on the table's own columns, so it always sits exactly behind Polaris's. */}
          <div aria-hidden className={`pointer-events-none absolute inset-0 sm:hidden ${cols}`}>
            <span className="col-start-2 rounded-lg bg-navy" />
          </div>

          <div
            role="table"
            aria-label="What is paid for a Polaris Custom ERP and for a typical standard ERP"
            className="relative"
          >
            <div role="row" className={`${cols} font-medium text-muted sm:pb-3`}>
              <span role="columnheader">
                <span className="sr-only">What is charged</span>
              </span>
              <span
                role="columnheader"
                className="flex flex-col items-center gap-2 px-1 pt-4 pb-3 text-center text-micro text-white sm:block sm:p-0 sm:text-left sm:text-caption sm:text-navy"
              >
                <StarMark aria-hidden className="size-4 text-blue sm:hidden" />
                {polaris.short}
              </span>
              <span
                role="columnheader"
                className="self-end px-1 pb-3 text-center text-micro text-balance sm:self-auto sm:p-0 sm:text-left sm:text-caption"
              >
                {pricing.packaged.short}
              </span>
            </div>
            {pricing.rows.map((r) => (
              <div
                key={r.label}
                role="row"
                className={`${cols} sm:border-t sm:border-navy/10 sm:py-3.5`}
              >
                <span role="rowheader" className="border-t border-navy/10 py-3 pr-3 text-muted sm:border-0 sm:p-0">
                  {r.label}
                </span>
                <span
                  role="cell"
                  className="flex items-center justify-center border-t border-white/15 px-2 py-3 text-center text-sub font-medium text-balance text-white sm:block sm:border-0 sm:p-0 sm:text-left sm:text-caption sm:text-pretty sm:text-navy"
                >
                  <span className="sm:hidden">{r.short[0]}</span>
                  <span className="max-sm:hidden">{r.polaris}</span>
                </span>
                <span
                  role="cell"
                  className="flex items-center justify-center border-t border-navy/10 px-2 py-3 text-center text-sub text-balance text-slate sm:block sm:border-0 sm:p-0 sm:text-left sm:text-caption sm:text-pretty"
                >
                  <span className="sm:hidden">{r.short[1]}</span>
                  <span className="max-sm:hidden">{r.packaged}</span>
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
