"use client";

import { useId, useRef, useState } from "react";
import { useInView } from "motion/react";
import { Reveal } from "@/components/motion/Reveal";
import { PricingStructure } from "./PricingStructure";
import { Scorecard } from "./Scorecard";

const views = [
  { id: "pay", label: "What you pay" },
  { id: "works", label: "How it compares" },
] as const;
export type CompareView = (typeof views)[number]["id"];

/*
 * A view that is not showing is lifted out of the page's flow, so the
 * section is only ever as tall as the one that is. It leaves at once and
 * quickly; the other arrives a moment later and more slowly.
 */
const panel =
  "group/view transition-[opacity,translate,visibility] duration-200 ease-out data-[on=false]:invisible data-[on=false]:absolute data-[on=false]:inset-x-0 data-[on=false]:top-0 data-[on=false]:translate-y-2 data-[on=false]:opacity-0 data-[on=true]:delay-150 data-[on=true]:duration-500 data-[on=true]:ease-swift motion-reduce:data-[on=true]:delay-0";

/**
 * The switch and the two views it chooses between: what a Polaris ERP is
 * paid for, and how the three options compare. Only one is on the page at a
 * time, which is what keeps the section light.
 *
 * Each view draws itself in (its marks, its bars) when it is first scrolled
 * to, and again every time it is switched to. It does so by watching
 * `data-live` on the panel around it, which is only true for the view that
 * is showing, once the section has been seen.
 */
export function CompareViews({ defaultView = "pay" }: { defaultView?: CompareView }) {
  const [view, setView] = useState<CompareView>(defaultView);
  const name = useId();
  const ref = useRef<HTMLDivElement>(null);
  const seen = useInView(ref, { once: true, amount: 0.15 });

  return (
    <>
      <Reveal className="mt-10 md:mt-14">
        <fieldset className="sm:w-[24rem]">
          <legend className="sr-only">What to look at</legend>
          <div className="relative grid grid-cols-2 rounded-md bg-surface p-1">
            <span
              aria-hidden
              className={`absolute inset-y-1 left-1 w-[calc(50%-0.25rem)] rounded-sm bg-navy transition-transform duration-500 ease-swift ${
                view === "works" ? "translate-x-full" : ""
              }`}
            />
            {views.map((v) => (
              <label
                key={v.id}
                className="relative flex min-h-11 cursor-pointer items-center justify-center rounded-sm px-3 text-center text-caption font-medium text-navy transition-colors duration-300 ease-out hover:text-blue has-[:checked]:text-white has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-blue"
              >
                <input
                  type="radio"
                  name={name}
                  value={v.id}
                  checked={view === v.id}
                  onChange={() => setView(v.id)}
                  className="sr-only"
                />
                {v.label}
              </label>
            ))}
          </div>
        </fieldset>
      </Reveal>

      <Reveal className="mt-6 md:mt-8">
        <div ref={ref} className="relative">
          <div data-on={view === "pay"} data-live={seen && view === "pay"} className={panel}>
            <PricingStructure />
          </div>
          <div data-on={view === "works"} data-live={seen && view === "works"} className={panel}>
            <Scorecard />
          </div>
        </div>
      </Reveal>
    </>
  );
}
