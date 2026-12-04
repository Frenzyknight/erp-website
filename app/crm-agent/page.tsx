import type { Metadata } from "next";
import { FootfallArt, LoyaltyArt, RepeatArt, ReviewsArt } from "@/components/ui/BenefitArt";
import { PageHero } from "@/components/sections/PageHero";
import { CrmCompare } from "@/components/sections/crm/CrmCompare";
import { CrmShowcase } from "@/components/sections/CrmShowcase";
import { CrmWorkflow } from "@/components/sections/crm/CrmWorkflow";
import { Benefits } from "@/components/sections/Benefits";
import { CrmRollout } from "@/components/sections/crm/CrmRollout";
import { Contact } from "@/components/sections/Contact";
import { crm } from "@/lib/content";

export const metadata: Metadata = {
  title: "Post-Sales CRM Agent",
  description:
    "Automate post-billing thank-yous, birthday and festival greetings, targeted offers and feedback on WhatsApp through the official WhatsApp Business API. Connects to your existing billing software.",
};

const gainArt = [RepeatArt, LoyaltyArt, FootfallArt, ReviewsArt];

export default function CrmAgentPage() {
  return (
    <>
      <PageHero
        label="Post-Sales CRM Agent"
        title="Turn every sale into a lasting customer relationship."
        accent="a lasting customer relationship."
        body="Our agent connects to your billing software and keeps the conversation going on WhatsApp: automatically, personally and on time."
        primary={{ href: "#contact", label: "Get a demo" }}
        secondary={{ href: "#how-it-works", label: "See how it works" }}
        look="loop"
        words={["Automatic", "Personal", "On time"]}
      />
      <CrmCompare />
      <CrmShowcase
        label="The solution"
        title="One agent for everything after the sale."
        accent="everything after the sale."
        body="It runs on the official WhatsApp Business API and uses the customer data you already have."
        items={crm.solution}
      />
      <CrmWorkflow />
      <Benefits
        id="crm-gains-title"
        title="More repeat purchases, more footfall, better reviews."
        accent="better reviews."
        items={crm.gains.map((g, i) => ({ ...g, art: gainArt[i] }))}
      />
      <CrmRollout />
      <Contact
        title="See how the agent would work for your business."
        accent="for your business."
        body="Tell us which billing software you use and we will show you how the agent would work for your business."
        defaultInterest="crm"
        formTitle="Get a demo"
        submitLabel="Request my demo"
        // An ERP blueprint built elsewhere on the site has nothing to do with a demo of the agent.
        blueprint={false}
      />
    </>
  );
}
