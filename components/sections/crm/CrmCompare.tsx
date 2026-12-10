import { CheckCheck, Repeat, Timer } from "lucide-react";
import { Carousel } from "@/components/ui/Carousel";
import { ManualArt, MissedArt, OpportunityArt, SilenceArt } from "@/components/ui/CompareArt";
import { Section, SectionHeader } from "@/components/ui/Section";
import { Reveal } from "@/components/motion/Reveal";
import { crm } from "@/lib/content";

/* One drawing for each thing that happens today, and one sign for each reason the opportunity is there, in the order they are written. */
const todayArt = [ManualArt, SilenceArt, MissedArt];
const reasonIcons = [Repeat, CheckCheck, Timer];

/**
 * Today on the left, the opportunity on the right. Today is three pale cards,
 * each headed by a quiet drawing of what goes wrong (see CompareArt): two side
 * by side, and the last one wide, with its drawing beside its words. The
 * opportunity is one navy card standing beside all three, lit, with its
 * reasons under its drawing.
 *
 * Between "md" and "lg" the opportunity lies across the foot instead, with
 * its drawing beside its reasons. On a phone the three cards are swiped
 * through and the opportunity sits under them.
 */
export function CrmCompare() {
  return (
    <Section labelledBy="crm-compare-title">
      <SectionHeader
        id="crm-compare-title"
        label="Where you are today"
        title="The sale is tracked. What comes after isn’t."
        accent="What comes after isn’t."
        body="Customer data and billing already run well. Post-sales engagement on WhatsApp is still manual, untracked and easy to forget."
      />

      <div className="mt-12 grid gap-8 md:mt-20 md:gap-2 lg:grid-cols-3 lg:gap-3">
        <Carousel
          as="ul"
          label="Today"
          className="lg:col-span-2"
          // Whatever height the opportunity adds goes to the wide card, whose drawing has room to sit in.
          track="md:grid md:h-full md:grid-cols-2 md:grid-rows-[auto_1fr] md:gap-2 lg:gap-3"
        >
          {crm.today.map((t, i) => {
            const Art = todayArt[i];
            const wide = i === crm.today.length - 1;
            return (
              <li key={t.title} className={wide ? "md:col-span-2" : ""}>
                <Reveal delay={i * 0.06} className="h-full">
                  <div
                    className={`group/card flex h-full flex-col overflow-hidden rounded-xl bg-surface ${
                      wide ? "md:flex-row-reverse" : ""
                    }`}
                  >
                    <Art className={wide ? "md:w-[58%] md:shrink-0" : ""} />
                    <div className={`flex-1 p-5 md:p-6 ${wide ? "md:flex md:flex-col md:justify-end" : ""}`}>
                      <h3 className="text-h5 text-balance text-navy">{t.title}</h3>
                      <p className="mt-2 max-w-[26rem] text-body text-pretty text-muted">{t.body}</p>
                    </div>
                  </div>
                </Reveal>
              </li>
            );
          })}
        </Carousel>

        <Reveal delay={0.18} className="h-full">
          <div className="group/card flex h-full flex-col overflow-hidden rounded-xl bg-navy md:max-lg:flex-row">
            <OpportunityArt className="md:max-lg:w-1/2 md:max-lg:shrink-0 lg:flex-1" />
            <div className="p-5 md:p-6 md:max-lg:flex md:max-lg:flex-1 md:max-lg:flex-col md:max-lg:justify-center">
              <h3 className="text-h4 text-white">The opportunity</h3>
              <ul className="mt-6 space-y-5 md:mt-8">
                {crm.opportunity.map((o, i) => {
                  const Icon = reasonIcons[i];
                  return (
                    <li key={o} className="flex gap-4">
                      <span className="grid size-9 shrink-0 place-items-center rounded-lg border border-white/10 bg-white/[0.06] text-highlight">
                        <Icon aria-hidden className="size-4.5" strokeWidth={1.5} />
                      </span>
                      <p className="text-body text-pretty text-white">{o}</p>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
        </Reveal>
      </div>
    </Section>
  );
}
