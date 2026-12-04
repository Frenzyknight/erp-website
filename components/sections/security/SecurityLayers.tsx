"use client";

import { useId, useState, type CSSProperties } from "react";
import { BrickWallShield, Check, KeyRound, LockKeyhole, Plus, Server, X } from "lucide-react";
import { tagClass } from "@/components/ui/Chip";
import { Disclosure } from "@/components/ui/Disclosure";
import { Reveal } from "@/components/motion/Reveal";
import { erpSecurity } from "@/lib/content";

const { layers, assurances } = erpSecurity;
const icons = [KeyRound, BrickWallShield, Server];
const number = (i: number) => String(i + 1).padStart(2, "0");

/*
 * The diagram's one measure, in rem: how far it is from one layer's edge
 * down to the next, and from the top of the diagram to the outermost edge. A
 * request therefore meets the firewall after two of these, the software
 * after three and the data after four. It matches "pt-10" below.
 */
const step = 2.5;
/*
 * Where the requests come down: a line near the right-hand side, clear of the
 * layers' names. Between "lg" and "xl" the drawing is in a narrow column
 * again, so there it goes back to a phone's tighter spacing.
 */
const lane = "absolute top-0 right-14 sm:right-24 lg:max-xl:right-14";

/**
 * One request coming down the lane, and the mark that meets it where it
 * stops: a tick if it reaches the data, a cross if a layer turns it away.
 * `after` is how many seconds into the loop it sets off.
 */
function Request({ stops, after, passes = false }: { stops: number; after: number; passes?: boolean }) {
  const to = `${stops * step}rem`;
  const Icon = passes ? Check : X;
  return (
    <>
      <span
        style={{ "--to": to, animationDelay: `${after}s` } as CSSProperties}
        className={`absolute -top-1 -left-1 size-2 animate-art-request rounded-full ${
          passes ? "bg-sky shadow-[0_0_10px_2px_rgb(141_176_255/0.6)]" : "bg-white/60"
        }`}
      />
      <span
        style={{ top: `calc(${to} - 0.5rem)`, animationDelay: `${after}s` }}
        className={`absolute -left-2 grid size-4 animate-art-verdict place-items-center rounded-full ${
          passes ? "bg-sky text-navy" : "bg-navy text-white ring-1 ring-white/50"
        }`}
      >
        <Icon className="size-2.5" strokeWidth={2.5} />
      </span>
    </>
  );
}

/**
 * One layer of the diagram: an outline around everything it protects, with
 * its number and name set on the outline's top edge. The layer that is open
 * in the list is lit; pressing one opens it there. Only the innermost layer
 * under the pointer answers it, although the pointer is over the outer ones too.
 */
function Ring({
  n,
  active,
  onPick,
  children,
}: {
  n: number;
  active: number | null;
  onPick: (n: number) => void;
  children: React.ReactNode;
}) {
  const on = n === active;
  return (
    <div
      data-ring
      data-on={on}
      onClick={(e) => {
        e.stopPropagation();
        onPick(n);
      }}
      className="relative cursor-pointer rounded-lg border border-white/15 px-3 pt-10 pb-3 transition-[border-color,box-shadow] duration-300 ease-out data-[on=false]:[&:hover:not(:has([data-ring]:hover))]:border-white/45 data-[on=true]:border-sky data-[on=true]:shadow-[0_0_0_4px_rgb(141_176_255/0.14)] sm:px-5 sm:pb-5 lg:max-xl:px-3 lg:max-xl:pb-3"
    >
      {/* The name covers the edge behind it with a patch of the panel's own navy. */}
      <span
        className={`absolute top-0 left-2 flex -translate-y-1/2 items-center gap-2 bg-navy px-2 text-sub font-medium transition-colors duration-300 ease-out sm:left-3 sm:text-caption ${
          on ? "text-white" : "text-mist"
        }`}
      >
        <span className={`mono-label transition-colors duration-300 ${on ? "text-sky" : "text-mist"}`}>{number(n)}</span>
        {layers[n].short}
      </span>
      {children}
    </div>
  );
}

/**
 * The three layers, drawn and described.
 *
 * The drawing, on navy, is the data in the middle with the layers around it
 * as outlines one inside another: the software nearest the data, the
 * firewall around that, and the cloud account around everything. Requests
 * come down a dashed line from above, one after another. One gets all the
 * way to the data; the firewall turns one away, and the software another.
 * The four assurances sit under the drawing as tags.
 *
 * Beside it (under it below "lg") the layers are listed, and one is open at
 * a time for what it does. The open layer is the one lit in the drawing, and
 * pressing a layer in the drawing opens it in the list. The drawing only
 * repeats what the list says, so it is hidden from screen readers.
 */
export function SecurityLayers() {
  const [active, setActive] = useState<number | null>(0);
  const id = useId();

  return (
    <div className="mt-10 grid gap-2 md:mt-14 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-3">
      <Reveal className="h-full">
        <div data-tone="dark" className="flex h-full flex-col rounded-lg bg-navy p-5 sm:p-8 lg:max-xl:p-6 xl:p-10">
          <div aria-hidden className="relative mx-auto w-full max-w-[32rem] pt-10">
            <span className={`${lane} h-40 border-l border-dashed border-white/25`} />
            <span className="absolute top-0 right-[4.5rem] -translate-y-1/2 text-sub text-mist sm:right-[7rem] lg:max-xl:right-[4.5rem]">
              Every request
            </span>

            <Ring n={2} active={active} onPick={setActive}>
              <Ring n={1} active={active} onPick={setActive}>
                <Ring n={0} active={active} onPick={setActive}>
                  <div className="flex items-center gap-3 rounded-md bg-white p-3 sm:p-4">
                    {/* The narrowest phones have no room for the icon beside the words. */}
                    <span className="grid size-10 shrink-0 place-items-center rounded-sm bg-tint text-blue max-[374px]:hidden">
                      <LockKeyhole className="size-5" strokeWidth={1.5} />
                    </span>
                    <span>
                      <span className="block text-body font-medium text-navy">Your data</span>
                      <span className="block text-sub text-pretty text-muted sm:text-caption">
                        Costs, prices, vendor rates and customer records
                      </span>
                    </span>
                  </div>
                </Ring>
              </Ring>
            </Ring>

            <span className={`${lane} pointer-events-none w-px`}>
              <Request stops={4} after={0} passes />
              <Request stops={2} after={3} />
              <Request stops={3} after={6} />
            </span>
          </div>

          <ul aria-label="What protects your data" className="mt-8 flex flex-wrap gap-1.5 lg:mt-auto lg:pt-10">
            {assurances.map((a) => (
              <li key={a} className={`${tagClass} bg-white/10 text-white`}>
                <Check aria-hidden className="size-4 shrink-0 text-sky" strokeWidth={1.5} />
                {a}
              </li>
            ))}
          </ul>
        </div>
      </Reveal>

      <Reveal delay={0.08} className="h-full">
        <ol className="h-full rounded-lg bg-white px-5 py-2 sm:px-8 sm:py-4 lg:px-10 lg:py-6">
          {layers.map((layer, i) => {
            const Icon = icons[i];
            const on = i === active;
            return (
              <li key={layer.title} className="border-t border-line first:border-t-0">
                <h3>
                  <button
                    type="button"
                    aria-expanded={on}
                    aria-controls={`${id}-${i}`}
                    onClick={() => setActive(on ? null : i)}
                    className="group flex w-full items-center gap-4 py-5 text-left"
                  >
                    <span
                      className={`grid size-11 shrink-0 place-items-center rounded-sm transition-colors duration-300 ease-out ${
                        on ? "bg-navy text-white" : "bg-surface text-navy group-hover:bg-line"
                      }`}
                    >
                      <Icon aria-hidden className="size-5" strokeWidth={1.5} />
                    </span>
                    <span className="flex-1">
                      <span aria-hidden className={`mono-label block transition-colors duration-300 ${on ? "text-blue" : "text-muted"}`}>
                        {number(i)}
                      </span>
                      <span className="mt-1 block text-h5 text-balance text-navy">{layer.title}</span>
                    </span>
                    <Plus
                      aria-hidden
                      strokeWidth={1.5}
                      className={`size-5 shrink-0 text-muted transition-[rotate,color] duration-300 ease-swift group-hover:text-blue ${
                        on ? "rotate-45" : ""
                      }`}
                    />
                  </button>
                </h3>
                {/* A grid row can be animated between nothing and its content's own height, which a height cannot. */}
                <div
                  id={`${id}-${i}`}
                  className={`grid transition-[grid-template-rows,opacity] duration-500 ease-swift ${
                    on ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                  }`}
                >
                  <div className={`overflow-hidden transition-[visibility] duration-500 ${on ? "visible" : "invisible"}`}>
                    {/* From "sm" the words start under the layer's name, clear of its icon. */}
                    <div className="pb-6 sm:pl-[3.75rem]">
                      <p className="max-w-[36rem] text-body text-pretty text-muted">{layer.body}</p>
                      {layer.detail && (
                        <div className="mt-2">
                          <Disclosure label="Technical detail">
                            <p className="mt-1 max-w-[36rem] rounded-sm bg-surface p-4 text-caption text-pretty text-slate">
                              {layer.detail}
                            </p>
                          </Disclosure>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      </Reveal>
    </div>
  );
}
