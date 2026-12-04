import type { ComponentType } from "react";
import { ArrowUpRight } from "lucide-react";
import { Carousel } from "@/components/ui/Carousel";
import { Section, SectionHeader } from "@/components/ui/Section";
import { Reveal } from "@/components/motion/Reveal";

/** A figure someone else has published, with what it measures and where it comes from. */
type Stat = { value: string; label: string; source: string; href: string };

/**
 * The outcomes as illustrated cards on navy, two across: each card is headed
 * by its own illustration (see BenefitArt), with its name and one line under
 * it. Swiped through one at a time on a phone.
 *
 * A card may carry a figure that backs its claim. On a wide card it stands
 * beside the words, and on a narrow one under them. The figure is never ours,
 * so it always carries a link to whoever published it, and `note` under the
 * cards says so in words.
 */
export function Benefits({
  id,
  label,
  title,
  accent,
  items,
  note,
}: {
  id: string;
  label?: string;
  title: string;
  /** A phrase from the title to set in the accent colour. */
  accent?: string;
  items: { art: ComponentType; title: string; body: string; stat?: Stat }[];
  /** A line under the cards, for saying where their figures come from. */
  note?: string;
}) {
  return (
    <Section tone="navy" labelledBy={id}>
      <SectionHeader id={id} label={label} title={title} accent={accent} align="left" onDark />

      <Carousel
        as="ul"
        label={title}
        until="sm"
        onDark
        className="mt-12 md:mt-20"
        track="sm:grid sm:grid-cols-2 sm:gap-2 lg:gap-3"
      >
        {items.map(({ art: Art, title, body, stat }, i) => (
          <li key={title}>
            <Reveal delay={i * 0.06} className="h-full">
              <div className="group/card @container flex h-full flex-col overflow-hidden rounded-xl border border-white/10 bg-linear-to-b from-white/[0.08] to-white/[0.03] transition-colors duration-300 ease-out hover:border-sky/40">
                <Art />

                <div className="flex flex-1 flex-col gap-5 p-5 md:p-6 @lg:flex-row @lg:gap-6">
                  <div className="@lg:flex-1">
                    <h3 className="text-h5 text-balance text-white">{title}</h3>
                    <p className="mt-2 max-w-[26rem] text-body text-pretty text-white/70">{body}</p>
                  </div>

                  {stat && (
                    <div className="mt-auto border-t border-white/15 pt-5 @lg:mt-0 @lg:w-[42%] @lg:border-t-0 @lg:border-l @lg:pt-0 @lg:pl-6">
                      <p className="font-display text-h3 text-white tabular-nums">{stat.value}</p>
                      {/* Room for two lines, so the rule above every figure in a row of narrow cards falls at the same height. */}
                      <p className="mt-1 text-caption text-pretty text-white/70 sm:min-h-10 @lg:min-h-0">{stat.label}</p>
                      <a
                        href={stat.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-3 inline-flex min-h-6 items-center gap-1 text-sub font-medium text-sky underline decoration-current/30 underline-offset-4 transition-colors duration-200 ease-out hover:text-white hover:decoration-current"
                      >
                        {stat.source}
                        <ArrowUpRight aria-hidden className="size-3.5" strokeWidth={1.5} />
                        <span className="sr-only"> (opens in a new tab)</span>
                      </a>
                    </div>
                  )}
                </div>
              </div>
            </Reveal>
          </li>
        ))}
      </Carousel>

      {note && (
        <Reveal delay={0.2}>
          <p className="mt-6 max-w-[44rem] text-caption text-pretty text-white/55">{note}</p>
        </Reveal>
      )}
    </Section>
  );
}
