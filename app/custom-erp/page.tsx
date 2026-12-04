import type { Metadata } from "next";
import { ControlArt, CostArt, SpeedArt, VisibilityArt } from "@/components/ui/BenefitArt";
import { PageHero } from "@/components/sections/PageHero";
import { Statement } from "@/components/sections/Statement";
import { ModulesGrid } from "@/components/sections/ModulesGrid";
import { Benefits } from "@/components/sections/Benefits";
import { Compare } from "@/components/sections/Compare";
import { Security } from "@/components/sections/Security";
import { Configurator } from "@/components/configurator/Configurator";
import { Contact } from "@/components/sections/Contact";
import { erpBenefits, statements } from "@/lib/content";

export const metadata: Metadata = {
  title: "Custom ERP",
  description:
    "Custom ERP modules for Sales & CRM, Purchase, Inventory, Production, Quality, Logistics, Finance, HR and Dashboards, built around how your organisation works. Live in about 3 months, for less than a standard ERP.",
};

const benefitArt = [CostArt, SpeedArt, ControlArt, VisibilityArt];

export default function CustomErpPage() {
  return (
    <>
      <PageHero
        label="Custom ERP"
        title="An ERP designed around how your organisation actually works."
        accent="how your organisation actually works."
        body="We fix the process first, then build only the modules your business runs on."
        primary={{ href: "#contact", label: "Book a free process review" }}
        secondary={{ href: "#build", label: "Build your ERP" }}
        look="wheel"
        words={["Process", "Modules", "One flow"]}
      />
      <Statement label="The problem" text={statements.erp} />
      <ModulesGrid />
      <Benefits
        id="erp-benefits-title"
        title="Lower costs, faster operations, and the numbers when you need them."
        accent="the numbers when you need them."
        items={erpBenefits.map((b, i) => ({ ...b, art: benefitArt[i] }))}
        note="The figures are what other companies reported after their own ERP projects, each linked to where it was published. What changes for you depends on your processes."
      />
      <Compare
        id="pricing"
        title="What it costs, and how it compares."
        accent="how it compares."
        body="A simple pricing structure, set against the alternatives."
        defaultView="pay"
        more={{ href: "#build", label: "Build your ERP" }}
      />
      <Security />
      <Configurator />
      <Contact />
    </>
  );
}
