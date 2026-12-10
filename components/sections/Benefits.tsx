import type { ComponentType } from "react";
import { ArrowUpRight } from "lucide-react";
import { Carousel } from "@/components/ui/Carousel";
import { Section, SectionHeader } from "@/components/ui/Section";
import { Reveal } from "@/components/motion/Reveal";

/** A figure someone else has published, with what it measures and where it comes from. */
type Stat = { value: string; label: string; source: string; href: string };

const linkClass =
  "mt-3 inline-flex min-h-6 items-center gap-1 text-sub font-medium text-highlight-ink underline decoration-current/30 underline-offset-4 transition-colors duration-200 ease-out hover:text-navy hover:decoration-current focus-visible:outline-blue";

/** One published figure: the number, what it measures, and a link to the source. */
function BenefitStat({ stat, paired }: { stat: Stat; paired: boolean }) {
  return (
    <div>
      <p className="font-display text-h3 whitespace-nowrap text-navy tabular-nums">{stat.value}</p>
      {/* Room for two lines on a single figure, so the rule above every figure in a row of narrow cards falls at the same height. */}
      <p className={`mt-1 text-caption text-pretty text-muted ${paired ? "" : "sm:min-h-10 @lg:min-h-0"}`}>
        {stat.label}
      </p>
      <a href={stat.href} target="_blank" rel="noopener noreferrer" className={linkClass}>
        {stat.source}
        <ArrowUpRight aria-hidden className="size-3.5" strokeWidth={1.5} />
        <span className="sr-only">{paired ? ` for ${stat.value}` : ""} (opens in a new tab)</span>
      </a>
    </div>
  );
}

/**
 * The outcomes as pale illustrated cards on navy, two across: each card is headed
 * by its own illustration (see BenefitArt), with its name and one line under
 * it. Swiped through one at a time on a phone.
 *
 * A card may carry one figure, or several stacked, that back its claim. On a
 * wide card they stand beside the words, and on a narrow one under them. A
 * figure is never ours, so it always carries a link to whoever published it.
 * `note`, and any card `footnote`, sit under the cards and say where the
 * figures come from.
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
  items: {
    art: ComponentType;
    title: string;
    body: string;
    stat?: Stat;
    /** When a card has more than one figure, they stack in this order. */
    stats?: Stat[];
    /** A source line for this card, shown with `note` under the cards. */
    footnote?: string;
  }[];
  /** A line under the cards, for saying where their figures come from. */
  note?: string;
}) {
  const footnotes = items.flatMap((item) => (item.footnote ? [item.footnote] : []));

  return (
    <Section tone="navy" labelledBy={id}>
      <SectionHeader id={id} label={label} title={title} accent={accent} align="left" onDark />

      <Carousel
        as="ul"
        label={title}
        until="sm"
        className="mt-12 md:mt-20"
        track="sm:grid sm:grid-cols-2 sm:gap-2 lg:gap-3"
      >
        {items.map(({ art: Art, title, body, stat, stats }, i) => {
          const figures = stats ?? (stat ? [stat] : []);
          const paired = figures.length > 1;

          return (
            <li key={title}>
              <Reveal delay={i * 0.06} className="h-full">
                <div className="group/card @container flex h-full flex-col overflow-hidden rounded-xl bg-surface [&>.art]:pt-4 md:[&>.art]:pt-8">
                  <Art />

                  <div className="flex flex-1 flex-col gap-5 px-5 pt-6 pb-8 md:px-6 md:pt-8 md:pb-10 @lg:flex-row @lg:gap-6">
                    <div className="@lg:flex-1">
                      <h3 className="text-h5 text-balance text-navy">{title}</h3>
                      <p className="mt-2 max-w-[26rem] text-body text-pretty text-muted">{body}</p>
                    </div>

                    {figures.length > 0 && (
                      <div
                        className={`mt-auto flex flex-col border-t border-line pt-5 @lg:mt-0 @lg:border-t-0 @lg:border-l @lg:pt-0 @lg:pl-6 ${
                          paired ? "gap-6 @lg:w-[46%] @lg:gap-7" : "@lg:w-[42%]"
                        }`}
                      >
                        {figures.map((figure) => (
                          <BenefitStat key={figure.href} stat={figure} paired={paired} />
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </Reveal>
            </li>
          );
        })}
      </Carousel>

      {(note || footnotes.length > 0) && (
        <Reveal delay={0.2}>
          <div className="mt-6 max-w-[44rem] space-y-2">
            {note && <p className="text-caption text-pretty text-white/55">{note}</p>}
            {footnotes.map((text) => (
              <p key={text} className="text-caption text-pretty text-white/55">
                {text}
              </p>
            ))}
          </div>
        </Reveal>
      )}
    </Section>
  );
}
