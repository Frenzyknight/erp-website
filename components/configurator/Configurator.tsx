"use client";

import { useLenis } from "lenis/react";
import { AnimatePresence, motion } from "motion/react";
import { LoaderCircle } from "lucide-react";
import { ButtonLabel, buttonClass } from "@/components/ui/Button";
import { Section, SectionHeader } from "@/components/ui/Section";
import { Reveal } from "@/components/motion/Reveal";
import { Controls } from "@/components/configurator/Controls";
import { DashboardPreview } from "@/components/configurator/DashboardPreview";
import { setBlueprint, useBlueprint } from "@/lib/blueprint-store";
import { estimateWeeks, summarise } from "@/lib/configurator";
import { whatsappLink } from "@/lib/content";
import { useHydrated } from "@/lib/hooks";

/**
 * A navy band with a centred heading, holding three light cards: the controls, the live preview, and the plan with its two actions.
 * Until the page's scripts have taken hold the controls cannot respond, so they are set back and the preview says it is loading.
 */
export function Configurator() {
  const bp = useBlueprint();
  const lenis = useLenis();
  const ready = useHydrated();
  const count = bp.modules.length;
  const plan =
    count === 0
      ? "Pick a module to see your plan"
      : `${count} ${count === 1 ? "module" : "modules"}, live in about ${estimateWeeks(bp)}\u00a0weeks`;

  const sendToForm = () => {
    // Marks the blueprint as chosen, so the enquiry form attaches it.
    setBlueprint((b) => b);
    const focusName = () => document.getElementById("enquiry-name")?.focus({ preventScroll: true });
    if (lenis) {
      lenis.scrollTo("#contact", { onComplete: focusName });
    } else {
      document.getElementById("contact")?.scrollIntoView();
      focusName();
    }
  };

  return (
    <Section id="build" tone="navy" labelledBy="build-title">
      <SectionHeader
        id="build-title"
        title="Build your ERP"
        accent="your ERP"
        body={
          <>
            Pick your industry and the modules you need.
            <span className="max-sm:hidden"> The preview updates as you go.</span>
          </>
        }
        align="center"
        onDark
      />

      {/* Side by side only from "xl": any narrower and the preview is too tight to read. */}
      <Reveal delay={0.09} className="mt-12 grid grid-cols-1 gap-2 md:mt-16 lg:gap-3 xl:grid-cols-[22rem_minmax(0,1fr)]">
        <div
          aria-busy={!ready}
          className={`transition-opacity duration-300 ease-out xl:sticky xl:top-24 xl:self-start ${
            ready ? "" : "pointer-events-none opacity-60"
          }`}
        >
          <Controls bp={bp} />
        </div>

        <div className="space-y-2 lg:space-y-3">
          {/* A phone has no room for the screens, and the module buttons already show what is chosen, so it has no preview. */}
          <div className="relative rounded-lg bg-line p-1.5 max-sm:hidden">
            <DashboardPreview modules={bp.modules} size={bp.size} />
            {!ready && (
              <p className="absolute top-4 right-4 flex items-center gap-2 rounded-sm bg-white px-2.5 py-1.5 text-sub font-medium text-muted shadow-card">
                <LoaderCircle aria-hidden className="size-3.5 animate-spin" strokeWidth={1.5} />
                Loading preview
              </p>
            )}
          </div>

          <div className="flex flex-col gap-6 rounded-lg bg-white p-6 md:p-8 lg:flex-row lg:items-center lg:justify-between">
            <div aria-live="polite">
              {/* Each change to the plan rises into place, so the new figure is noticed. */}
              <p className="overflow-hidden font-display text-h5 text-navy tabular-nums">
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.span
                    key={plan}
                    className="block"
                    initial={{ y: "60%", opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: "-60%", opacity: 0 }}
                    transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                  >
                    {plan}
                  </motion.span>
                </AnimatePresence>
              </p>
              <p className="mt-2 text-caption text-muted">
                An indicative estimate. Your final plan is set after discovery.
              </p>
            </div>
            <div className="flex shrink-0 flex-col gap-2 sm:flex-row">
              <a
                href={whatsappLink(`Hi Polaris, here is my ERP plan:\n${summarise(bp)}`)}
                target="_blank"
                rel="noopener noreferrer"
                className={buttonClass("light", "sm:flex-1 lg:flex-none")}
              >
                <ButtonLabel>Send on WhatsApp</ButtonLabel>
              </a>
              <button
                type="button"
                onClick={sendToForm}
                disabled={count === 0}
                className={buttonClass("primary", "sm:flex-1 lg:flex-none")}
              >
                <ButtonLabel>Add this plan to my enquiry</ButtonLabel>
              </button>
            </div>
          </div>
        </div>
      </Reveal>
    </Section>
  );
}
