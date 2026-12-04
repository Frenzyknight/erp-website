"use client";

import { useId, useState, type CSSProperties } from "react";
import { Check, Minus, Plus, X, type LucideIcon } from "lucide-react";
import { StarMark } from "@/components/ui/Logo";
import { comparison, type Mark } from "@/lib/content";

const { options, rows } = comparison;
const [polaris, ...others] = options;

/* The name of the point, then the three options. Every row is its own grid with these columns, which is what lines them up. */
const cols = "lg:grid lg:grid-cols-[minmax(0,1.1fr)_repeat(3,minmax(0,1fr))]";

const marks: Record<Mark, { icon: LucideIcon; label: string; tone: string }> = {
  yes: { icon: Check, label: "Yes", tone: "bg-blue text-white" },
  partly: { icon: Minus, label: "Partly", tone: "bg-tint text-blue" },
  no: { icon: X, label: "No", tone: "bg-line text-muted" },
};

/**
 * One point of the comparison: its name and, for each option, a mark and a
 * note of a few words. The whole row is a button that opens the full
 * sentences underneath, each under its own option.
 *
 * From "lg" it is a row of the table. Narrower, the three options are listed
 * under the name, each with its short name at the end of its line.
 */
function Point({ row, n }: { row: (typeof rows)[number]; n: number }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const answers = [row.polaris, row.packaged, row.sheets];

  return (
    // The marks arrive one row after another, each row waiting a little longer than the one above.
    <li style={{ "--at": `${150 + n * 70}ms` } as CSSProperties} className="max-lg:border-t max-lg:border-line">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((o) => !o)}
        className={`group/point relative block w-full py-4 text-left lg:py-0 ${cols}`}
      >
        <span className="flex items-center justify-between gap-4 pb-2 text-body font-medium text-navy transition-colors duration-200 ease-out group-hover/point:text-blue lg:items-start lg:border-t lg:border-navy/10 lg:px-6 lg:py-5">
          {row.label}
          <Plus
            aria-hidden
            strokeWidth={1.5}
            className={`size-5 shrink-0 text-muted transition-transform duration-300 ease-swift lg:hidden ${open ? "rotate-45" : ""}`}
          />
        </span>

        {answers.map((a, i) => {
          const { icon: Icon, label, tone } = marks[a.mark];
          return (
            <span
              key={options[i].id}
              className={`flex items-center gap-3 py-1.5 lg:items-start lg:border-t lg:px-6 lg:py-5 ${
                i === 0 ? "lg:border-white/15" : "lg:border-navy/10"
              } ${i === 2 ? "lg:pr-14" : ""}`}
            >
              <span
                className={`grid size-6 shrink-0 scale-50 place-items-center rounded-full opacity-0 transition-[scale,opacity] delay-(--at) duration-500 ease-swift group-data-[live=true]/view:scale-100 group-data-[live=true]/view:opacity-100 motion-reduce:delay-0 ${tone}`}
              >
                <Icon aria-hidden className="size-3.5" strokeWidth={2} />
                <span className="sr-only">
                  {options[i].name}: {label}.
                </span>
              </span>
              <span
                className={`flex-1 text-body text-pretty ${
                  i === 0 ? "font-medium text-navy lg:font-normal lg:text-white" : "text-navy lg:text-slate"
                }`}
              >
                {a.note}
              </span>
              <span aria-hidden className="text-caption text-muted lg:hidden">
                {options[i].short}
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
        className={`grid transition-[grid-template-rows] duration-500 ease-swift ${
          open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
        }`}
      >
        <div
          className={`overflow-hidden transition-[visibility,opacity] duration-500 ease-swift ${cols} ${
            open ? "visible opacity-100" : "invisible opacity-0"
          }`}
        >
          <span className="max-lg:hidden" />
          {answers.map((a, i) => (
            // From "lg" each sentence starts under its note, clear of the mark.
            <p
              key={options[i].id}
              className={`pb-3 text-caption text-pretty last:pb-5 lg:pr-6 lg:pb-5 lg:pl-[3.75rem] ${
                i === 0 ? "text-navy lg:text-white/75" : "text-muted"
              } ${i === 2 ? "lg:pr-14" : ""}`}
            >
              <span className="font-medium text-navy lg:hidden">{options[i].short}: </span>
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
 * ends. Narrower, there are no columns: each point lists the three options
 * under its name.
 */
export function Scorecard() {
  return (
    <div className="relative lg:py-3">
      <div aria-hidden className="absolute inset-x-0 inset-y-3 hidden rounded-lg bg-surface lg:block" />
      {/* The navy panel is laid out on the table's own columns, so it always sits exactly behind Polaris's. */}
      <div aria-hidden className={`pointer-events-none absolute inset-0 hidden ${cols}`}>
        <span className="col-start-2 rounded-lg bg-navy" />
      </div>

      <div className="relative">
        <div aria-hidden className={`hidden ${cols}`}>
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

        <ul className="max-lg:border-b max-lg:border-line lg:pb-3">
          {rows.map((row, n) => (
            <Point key={row.label} row={row} n={n} />
          ))}
        </ul>
      </div>
    </div>
  );
}
