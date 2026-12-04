import { Eyebrow, Section, columns } from "@/components/ui/Section";
import { ScrollText } from "@/components/motion/ScrollText";

/**
 * One large paragraph on navy, to the right of its label, that lights up word by word as the visitor scrolls.
 * A sentence wrapped in ** in `text` is stressed: it ends brighter than the rest.
 */
export function Statement({ label, text }: { label: string; text: string }) {
  return (
    <Section tone="navy">
      <div className={columns}>
        <div className="lg:col-span-4 lg:pt-3">
          <Eyebrow onDark>{label}</Eyebrow>
        </div>
        <div className="lg:col-span-8 lg:col-start-5">
          <ScrollText text={text} className="font-display text-h3 text-pretty text-white" />
        </div>
      </div>
    </Section>
  );
}
