import { ButtonLink } from "@/components/ui/Button";
import { Section, SectionHeader } from "@/components/ui/Section";
import { Reveal } from "@/components/motion/Reveal";
import { CompareViews, type CompareView } from "@/components/sections/compare/CompareViews";

/**
 * The comparison and the pricing, as one section with a switch between the
 * two: how a Polaris ERP compares with the alternatives, and what it is paid
 * for. The homepage opens it on the comparison. The ERP page uses it as its
 * pricing section, so there it opens on the costs.
 */
export function Compare({
  id = "compare",
  title = "Custom ERP, off-the-shelf ERP, or Tally and Excel?",
  accent = "Custom ERP,",
  body = "How the three compare, and what you pay for each.",
  defaultView,
  more = { href: "/custom-erp#modules", label: "See the ten modules" },
}: {
  id?: string;
  title?: string;
  /** A phrase from the title to set in the accent colour. */
  accent?: string;
  body?: string;
  /** The view the section opens on. */
  defaultView?: CompareView;
  /** The second button under the views. */
  more?: { href: string; label: string };
}) {
  return (
    <Section id={id} labelledBy={`${id}-title`}>
      <SectionHeader id={`${id}-title`} align="side" title={title} accent={accent} body={body} />
      <CompareViews defaultView={defaultView} />
      <Reveal className="mt-8 flex flex-col gap-2 sm:flex-row md:mt-10">
        <ButtonLink href="#contact">Book a free process review</ButtonLink>
        <ButtonLink href={more.href} variant="plain">
          {more.label}
        </ButtonLink>
      </Reveal>
    </Section>
  );
}
