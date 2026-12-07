import { Hero } from "@/components/sections/Hero";
import { Compare } from "@/components/sections/Compare";
import { Statement } from "@/components/sections/Statement";
import { Results } from "@/components/sections/Results";
import { Process } from "@/components/sections/Process";
import { Configurator } from "@/components/configurator/Configurator";
import { Consulting } from "@/components/sections/Consulting";
import { Contact } from "@/components/sections/Contact";
import { statements } from "@/lib/content";

/*
 * The problem first, then how we work, the results and the comparison, then consulting.
 * The sections alternate between navy and light sheets: the stylesheet rounds each sheet where it meets navy.
 */
export default function HomePage() {
  return (
    <>
      <Hero />
      <Statement label="The problem" text={statements.home} />
      <Process />
      <Results
        id="benefits-title"
        title="Less stock tied up, faster approvals, live management reports."
        accent="live management reports."
      />
      <Compare />
      <Configurator />
      <Consulting />
      <Contact />
    </>
  );
}
