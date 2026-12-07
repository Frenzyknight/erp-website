"use client";

import { useId, useState, type CSSProperties } from "react";
import { Plus } from "lucide-react";
import { StarMark } from "@/components/ui/Logo";
import { comparison, type Mark } from "@/lib/content";

const { options, rows } = comparison;
const [polaris, ...others] = options;

/*
 * The name of the point, then the three options. Every row is its own grid
 * with these columns, which is what lines them up. On a phone the options'
 * columns are only wide enough for a mark.
 */
const wide = "lg:grid lg:grid-cols-[minmax(0,1.1fr)_repeat(3,minmax(0,1fr))]";
const cols = `grid grid-cols-[minmax(0,1fr)_repeat(3,3.5rem)] ${wide}`;

const marks: Record<Mark, { label: string }> = {
  yes: { label: "Yes" },
  partly: { label: "Partly" },
  no: { label: "No" },
};

/* The marks are plain dots, on a phone and on a desktop, so the column of Polaris's stands out from a quiet table: full, half, empty. */
const dots: Record<Mark, string> = {
  yes: "bg-current",
  partly: "border-[1.5px] border-current bg-[linear-gradient(90deg,currentColor_50%,transparent_50%)]",
  no: "border-[1.5px] border-navy/25",
};

function Dot({ mark, className = "" }: { mark: Mark; className?: string }) {
  return <span className={`size-3 rounded-full text-blue ${dots[mark]} ${className}`} />;
}

/** What the three dots mean. */
function Key({ className = "", ...rest }: { className?: string; "aria-hidden"?: boolean }) {
  return (
    <span
      {...rest}
      className={`flex flex-wrap items-center gap-x-3 gap-y-1 text-micro text-muted lg:gap-x-4 lg:text-caption ${className}`}
    >
      {(["yes", "partly", "no"] as const).map((m) => (
        <span key={m} className="flex items-center gap-1.5">
          <Dot mark={m} />
          {marks[m].label}
        </span>
      ))}
    </span>
  );
}

/**
 * One point of the comparison: its name and, for each option, a mark and a
 * note of a few words. The whole row is a button that opens the full
 * sentences underneath, each under its own option.
 *
 * On a phone the row does not open. It is the name of the point, set small,
 * with Polaris's note under it as the row's heading, then the three dots.
 */
function Point({ row, n }: { row: (typeof rows)[number]; n: number }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const answers = [row.polaris, row.packaged, row.sheets];

  return (
    // The marks arrive one row after another, each row waiting a little longer than the one above.
    <li style={{ "--at": `${150 + n * 70}ms` } as CSSProperties}>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((o) => !o)}
        className={`group/point relative w-full text-left max-lg:pointer-events-none ${cols}`}
      >
        <span className="flex flex-col gap-0.5 border-t border-navy/10 py-3 pr-3 lg:px-6 lg:py-5">
          <span className="text-sub text-muted lg:text-body lg:font-medium lg:text-navy lg:transition-colors lg:duration-200 lg:ease-out lg:group-hover/point:text-blue">
            {row.label}
          </span>
          <span aria-hidden className="text-caption font-medium text-pretty text-navy lg:hidden">
            {row.polaris.note}
          </span>
        </span>

        {answers.map((a, i) => {
          const { label } = marks[a.mark];
          return (
            <span
              key={options[i].id}
              className={`flex items-center justify-center gap-3 border-t lg:items-start lg:justify-start lg:px-6 lg:py-5 ${
                i === 0 ? "border-white/15" : "border-navy/10"
              } ${i === 2 ? "lg:pr-14" : ""}`}
            >
              <span className="grid shrink-0 scale-50 place-items-center opacity-0 transition-[scale,opacity] delay-(--at) duration-500 ease-swift group-data-[live=true]/view:scale-100 group-data-[live=true]/view:opacity-100 motion-reduce:delay-0">
                <span aria-hidden className="grid size-6 place-items-center">
                  <Dot mark={a.mark} className="lg:size-3.5" />
                </span>
                <span className="sr-only">
                  {options[i].name}: {label}.
                </span>
              </span>
              <span className={`flex-1 text-body text-pretty max-lg:sr-only ${i === 0 ? "text-white" : "text-slate"}`}>
                {a.note}
              </span>
            </span>
          );
        })}

        <Plus
          aria-hidden
          strokeWidth={1.5}
          className={`absolute top-5 right-5 hidden size-5 text-muted transition-[rotate,color] duration-300 ease-swift group-hover/point:text-blue lg:block ${
            open ? "rotate-45" : ""
          }`}
        />
      </button>

      {/* A grid row can be animated between nothing and its content's own height, which a height cannot. */}
      <div
        id={id}
        className={`grid transition-[grid-template-rows] duration-500 ease-swift max-lg:hidden ${
          open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
        }`}
      >
        <div
          className={`overflow-hidden transition-[visibility,opacity] duration-500 ease-swift ${wide} ${
            open ? "visible opacity-100" : "invisible opacity-0"
          }`}
        >
          <span />
          {answers.map((a, i) => (
            // Each sentence starts under its note, clear of the mark.
            <p
              key={options[i].id}
              className={`pb-5 pl-[3.75rem] text-caption text-pretty ${
                i === 0 ? "text-white/75" : "text-muted"
              } ${i === 2 ? "pr-14" : "pr-6"}`}
            >
              {a.detail}
            </p>
          ))}
        </div>
      </div>
    </li>
  );
}

/**
 * The three options side by side, point by point. Each answer is a mark and
 * a few words, so the table is read at a glance; a point opens for the full
 * sentences.
 *
 * From "lg" the options are columns on a pale band, and Polaris's column is
 * a navy panel standing through the band, a little taller than it at both
 * ends. On a phone the table keeps its columns and the navy panel, but the
 * options go by their short names. The marks are dots throughout, and the
 * key to them sits under the table, outside it.
 */
export function Scorecard() {
  return (
    <>
      <div className="relative lg:py-3">
        <div aria-hidden className="absolute inset-x-0 inset-y-3 hidden rounded-lg bg-surface lg:block" />
        {/* The navy panel is laid out on the table's own columns, so it always sits exactly behind Polaris's. */}
        <div aria-hidden className={`pointer-events-none absolute inset-0 ${cols}`}>
          <span className="col-start-2 rounded-lg bg-navy" />
        </div>

        <div className="relative">
          <div aria-hidden className={`lg:hidden ${cols}`}>
            <span />
            <span className="flex flex-col items-center gap-2 px-1 pt-4 pb-3 text-center text-micro font-medium text-white">
              <StarMark className="size-4 text-blue" />
              {polaris.short}
            </span>
            {others.map((o) => (
              <span
                key={o.id}
                className="self-end px-1 pb-3 text-center text-micro font-medium text-balance text-muted"
              >
                {o.short}
              </span>
            ))}
          </div>
          <div aria-hidden className={`max-lg:hidden ${cols}`}>
            <span />
            <div className="px-6 pt-8 pb-7">
              <StarMark className="size-6 text-blue" />
              <p className="mt-4 font-display text-h5 text-white">{polaris.name}</p>
              <p className="mt-1 text-caption text-mist">{polaris.examples}</p>
            </div>
            {others.map((o) => (
              <div key={o.id} className="self-end px-6 pb-7">
                <p className="font-display text-h5 text-balance text-navy">{o.name}</p>
                <p className="mt-1 text-caption text-muted">{o.examples}</p>
              </div>
            ))}
          </div>

          <ul className="pb-3">
            {rows.map((row, n) => (
              <Point key={row.label} row={row} n={n} />
            ))}
          </ul>
        </div>
      </div>
      {/* The key to the dots is under the table, at its right-hand end. */}
      <Key aria-hidden className="mt-4 justify-end lg:mt-5" />
    </>
  );
}
