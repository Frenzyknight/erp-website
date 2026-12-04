"use client";

import { useEffect, useRef, useState } from "react";
import { Eye, PiggyBank, ShieldCheck, Zap, type LucideIcon } from "lucide-react";
import { Carousel } from "@/components/ui/Carousel";
import { Section, SectionHeader, columns } from "@/components/ui/Section";
import { Reveal } from "@/components/motion/Reveal";
import { ControlScene, CostScene, FlowScene, VisibilityScene } from "@/components/ui/ResultScenes";
import { erpBenefits } from "@/lib/content";

const icons: LucideIcon[] = [PiggyBank, Zap, ShieldCheck, Eye];
const scenes = [CostScene, FlowScene, ControlScene, VisibilityScene];

/**
 * The four outcomes. On the left their names are set large and stay on screen
 * while the right side scrolls: one picture per outcome inside a hairline, then
 * its sentence. The name of the outcome on screen
 * is dark and the others are faint; each name jumps to its picture. Below
 * "lg" the list of names is dropped and the outcomes stack, and on a phone
 * they are swiped through one at a time.
 */
export function Results({
  id,
  label,
  title,
  accent,
}: {
  id: string;
  label?: string;
  title: string;
  /** A phrase from the title to set in the accent colour. */
  accent?: string;
}) {
  const [active, setActive] = useState(0);
  const blocks = useRef<(HTMLElement | null)[]>([]);

  // The outcome crossing the middle of the screen is the active one.
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(Number((entry.target as HTMLElement).dataset.index));
        }
      },
      { rootMargin: "-45% 0px -45% 0px" },
    );
    blocks.current.forEach((el) => el && observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return (
    <Section labelledBy={id}>
      <SectionHeader id={id} label={label} title={title} accent={accent} />

      <div className={`${columns} mt-14 md:mt-24`}>
        <nav aria-label="Outcomes" className="hidden lg:col-span-5 lg:block">
          <ol className="sticky top-[calc(var(--header-h)+2rem)]">
            {erpBenefits.map((b, i) => (
              <li key={b.title}>
                <a
                  href={`#${id}-${i}`}
                  aria-current={i === active ? "true" : undefined}
                  className={`block py-0.5 font-display text-h4 transition-colors duration-300 ease-out ${
                    i === active ? "text-navy" : "text-faint hover:text-muted"
                  }`}
                >
                  {b.title}
                </a>
              </li>
            ))}
          </ol>
        </nav>

        <Carousel
          label={title}
          gap="loose"
          className="lg:col-span-6 lg:col-start-7"
          track="md:flex md:flex-col md:gap-24"
        >
          {erpBenefits.map((b, i) => {
            const Icon = icons[i];
            const Scene = scenes[i];
            return (
              <article
                key={b.title}
                id={`${id}-${i}`}
                data-index={i}
                data-active={i === active ? "" : undefined}
                ref={(el) => {
                  blocks.current[i] = el;
                }}
              >
                <Reveal>
                  <div className="overflow-hidden rounded-lg border border-line">
                    <Scene />
                  </div>
                  {/* From "lg" the list beside the pictures names each outcome, so the card does not repeat it. */}
                  <p className="mt-5 flex items-center gap-2 text-caption font-medium text-navy md:mt-6 lg:hidden">
                    <Icon aria-hidden className="size-4 shrink-0" strokeWidth={1.5} />
                    {b.title}
                  </p>
                  <h3 className="mt-3 max-w-[21em] text-h5 text-pretty text-navy lg:mt-6">{b.body}</h3>
                </Reveal>
              </article>
            );
          })}
        </Carousel>
      </div>
    </Section>
  );
}
