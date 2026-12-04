import { Section, SectionHeader } from "@/components/ui/Section";
import { SplitText } from "@/components/motion/SplitText";
import { SecurityLayers } from "@/components/sections/security/SecurityLayers";
import { erpSecurity } from "@/lib/content";

/**
 * How the ERP is kept safe. The heading with the short case for it beside
 * it, then the three layers as a drawing and a list side by side (see
 * SecurityLayers), and one closing line.
 */
export function Security() {
  return (
    <Section id="security" tone="surface" labelledBy="security-title">
      <SectionHeader
        id="security-title"
        align="side"
        title="Security in three layers."
        accent="three layers."
        body={erpSecurity.intro}
      />

      <SecurityLayers />

      <p className="mt-12 max-w-4xl font-display text-h4 text-balance text-navy md:mt-16">
        <SplitText text={erpSecurity.closing} accent="Your data is guarded at every layer." />
      </p>
    </Section>
  );
}
