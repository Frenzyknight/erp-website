import Link from "next/link";
import {
  ArrowRight,
  Boxes,
  ChartColumn,
  ClipboardList,
  Factory,
  SearchCheck,
  ShoppingCart,
  Workflow,
  type LucideIcon,
} from "lucide-react";
import { Carousel } from "@/components/ui/Carousel";
import { Section, SectionHeader, columns } from "@/components/ui/Section";
import { Reveal } from "@/components/motion/Reveal";
import { consultingServices } from "@/lib/content";

/* One icon per service, in the order the services are listed. */
const icons: LucideIcon[] = [Workflow, ClipboardList, Boxes, Factory, ShoppingCart, SearchCheck, ChartColumn];

const row = "flex h-full gap-4";

/* The block that asks for the first conversation: white on the sheet, so it stands apart from the services. */
const invitation = (
  <Link
    href="#contact"
    className={`${row} group items-center justify-between rounded-lg border border-line bg-white p-5 text-blue shadow-card transition-colors duration-200 ease-out hover:border-blue/40 hover:text-blue-deep`}
  >
    <span className="font-display text-h5">Start with a gap assessment.</span>
    <ArrowRight
      aria-hidden
      strokeWidth={1.5}
      className="size-5 shrink-0 transition-transform duration-300 ease-swift group-hover:translate-x-1"
    />
  </Link>
);

/**
 * The heading on the left, staying on screen from "lg" while the list beside
 * it scrolls. The seven services run in two columns, set apart by space,
 * and an eighth block, on white, asks for the first conversation.
 * On a phone the services are swiped through two at a time.
 */
export function Consulting() {
  return (
    <Section id="consulting" tone="surface" labelledBy="consulting-title">
      <div className={columns}>
        <div className="lg:col-span-4">
          <div className="lg:sticky lg:top-[calc(var(--header-h)+2rem)]">
            <SectionHeader
              id="consulting-title"
              label="Consulting"
              title="Not ready for software yet? Start with the process."
              accent="Start with the process."
              body="Many engagements begin here. We review how the work gets done, remove what slows it down, and prepare the business for what comes next."
              align="left"
              size="h3"
            />
          </div>
        </div>

        <div className="lg:col-span-7 lg:col-start-6">
          <Carousel
            as="ul"
            label="Consulting services"
            until="sm"
            rows={2}
            gap="loose"
            track="max-sm:gap-y-8 sm:grid sm:grid-cols-2 sm:gap-x-8 sm:gap-y-10"
          >
            {consultingServices.map((s, i) => {
              const Icon = icons[i];
              return (
                <li key={s.title}>
                  <Reveal delay={(i % 2) * 0.06} className={row}>
                    {/* Centred on the heading's first line, whose height changes with the screen. */}
                    <Icon aria-hidden className="mt-0.5 size-5 shrink-0 text-blue lg:mt-1" strokeWidth={1.5} />
                    <div>
                      <h3 className="text-h5 text-balance text-navy">{s.title}</h3>
                      <p className="mt-2 text-body text-pretty text-slate">{s.body}</p>
                    </div>
                  </Reveal>
                </li>
              );
            })}

            <li className="max-sm:hidden">
              <Reveal delay={0.06} className="h-full">
                {invitation}
              </Reveal>
            </li>
          </Carousel>

          {/* On a phone the invitation stays put under the slides, so it is never the last thing to be swiped to. */}
          <Reveal className="mt-8 sm:hidden">{invitation}</Reveal>
        </div>
      </div>
    </Section>
  );
}
