export const company = {
  name: "Polaris Consulting",
  tagline: "Consulting for a Better Tomorrow",
  email: "info@polarisqti.com",
  phoneDisplay: "+91 97278 34759",
  phoneE164: "919727834759",
};

export const whatsappLink = (text?: string) =>
  `https://wa.me/${company.phoneE164}${text ? `?text=${encodeURIComponent(text)}` : ""}`;

export const navLinks = [
  { href: "/custom-erp", label: "Custom ERP" },
  { href: "/crm-agent", label: "CRM Agent" },
  { href: "/#consulting", label: "Consulting" },
  { href: "/custom-erp#pricing", label: "Pricing" },
];

/* A sentence between a pair of ** is the one to stress: the rest of the paragraph is set back a little from it. */
export const statements = {
  home: "**Most software forces your business to change how it works.** Your team keeps side sheets and chat groups, you pay for features no one uses, and managers still chase reports. **We start from the other end: your process first, then the software.**",
  erp: "Software that does not fit costs more than it saves. Teams work around it with side sheets and chat groups, and you pay for features nobody needs while the ones you do need are missing. Your business should not change to fit the software. The software should fit the business.",
};

export const process = [
  {
    title: "Understand",
    body: "We map how your teams work: processes, people, approvals and pain points. Nothing is designed before this is clear.",
  },
  {
    title: "Improve",
    body: "We remove unnecessary steps and define clear workflows first, so you never digitise a broken process.",
  },
  {
    title: "Build",
    body: "We build ERP modules around the improved process and shape reports so management sees what matters.",
  },
];

export type ModuleId =
  | "sales"
  | "purchase"
  | "inventory"
  | "production"
  | "quality"
  | "logistics"
  | "finance"
  | "hr"
  | "dashboards"
  | "custom";

export const erpModules: {
  id: ModuleId;
  name: string;
  outcome: string;
  features: string[];
}[] = [
  {
    id: "sales",
    name: "Sales & CRM",
    outcome: "Never lose a lead or an order.",
    features: ["Leads", "Customers", "Quotations", "Orders"],
  },
  {
    id: "purchase",
    name: "Purchase",
    outcome: "Approvals and spending under control.",
    features: ["Requests", "Approvals", "Purchase orders", "Vendors"],
  },
  {
    id: "inventory",
    name: "Inventory & Stores",
    outcome: "Right stock, less money blocked.",
    features: ["Stock", "Locations", "Material movement", "Tracking"],
  },
  {
    id: "production",
    name: "Production",
    outcome: "Fewer delays, better use of capacity.",
    features: ["Planning", "Work orders", "Production tracking"],
  },
  {
    id: "quality",
    name: "Quality",
    outcome: "Fewer rejections and returns.",
    features: ["Inspections", "Quality checks", "Records"],
  },
  {
    id: "logistics",
    name: "Logistics",
    outcome: "Dispatch and receiving, on time and on record.",
    features: ["Dispatch", "Receiving", "Delivery tracking"],
  },
  {
    id: "finance",
    name: "Finance & Accounts",
    outcome: "Cleaner books, faster collections.",
    features: ["Invoicing", "Receivables", "Payables", "Ledgers"],
  },
  {
    id: "hr",
    name: "HR & Payroll",
    outcome: "Accurate payroll, less admin.",
    features: ["Employees", "Attendance", "Leave", "Payroll"],
  },
  {
    id: "dashboards",
    name: "Dashboards & Reports",
    outcome: "A live view of the business.",
    features: ["MIS", "KPIs", "Management reports"],
  },
  {
    id: "custom",
    name: "Custom module",
    outcome: "For the requirements that are specific to your business.",
    features: ["Your workflows", "Your approvals", "Your reports"],
  },
];

/** How an option does on one point of the comparison. */
export type Mark = "yes" | "partly" | "no";

const answer = (mark: Mark, note: string, detail: string) => ({ mark, note, detail });

/*
 * The comparison. Polaris is always the first option. What is said of the
 * others is kept general on purpose: it describes the kind of product, not
 * any one vendor's pricing or timelines.
 *
 * Each answer is a mark, a note of a few words that is always shown beside
 * it, and the full sentence, which is only shown when the point is opened.
 * `short` is the name an option goes by where there is no room for `name`.
 */
export const comparison = {
  options: [
    { id: "polaris", name: "Polaris Custom ERP", short: "Polaris", examples: "Built around your process" },
    { id: "packaged", name: "Standard ERP", short: "Standard ERP", examples: "e.g. SAP Business One, Odoo" },
    {
      id: "sheets",
      name: "Accounting software + spreadsheets",
      short: "Tally + Excel",
      examples: "e.g. Tally with Excel",
    },
  ],
  rows: [
    {
      label: "Built around",
      polaris: answer("yes", "Your process", "Your process, mapped and improved before anything is built"),
      packaged: answer("no", "The vendor's process", "The vendor's standard process, which your teams adapt to"),
      sheets: answer("no", "Accounts only", "Accounts only. Operations live in sheets and chat groups"),
    },
    {
      label: "What you pay for",
      polaris: answer("yes", "Only the modules you use", "Only the modules your business runs on"),
      packaged: answer(
        "no",
        "Licences and unused add-ons",
        "User licences, plus modules and add-ons you may never use",
      ),
      sheets: answer("partly", "A low fee, manual hours", "A low licence fee, and hours of manual work every week"),
    },
    {
      label: "Approvals, production and quality",
      polaris: answer("yes", "Your own roles and steps", "Follow your own roles, steps and approvals"),
      packaged: answer(
        "partly",
        "Paid customisation",
        "Possible through paid customisation, which complicates upgrades",
      ),
      sheets: answer("no", "Tracked by hand", "Tracked by hand, if at all"),
    },
    {
      label: "Management reports",
      polaris: answer("yes", "Live dashboards", "Live dashboards built around the numbers you decide on"),
      packaged: answer("partly", "Standard reports", "Standard reports. Anything else needs a consultant"),
      sheets: answer("no", "Excel at month end", "Put together in Excel at month end"),
    },
    {
      label: "Time to go live",
      polaris: answer("yes", "About 3\u00a0months", "About 3\u00a0months from kick-off"),
      packaged: answer("no", "Long implementations", "Long implementations, especially with customisation"),
      sheets: answer("partly", "Immediate, accounts only", "Immediate, for accounting only"),
    },
    {
      label: "As you grow",
      polaris: answer("yes", "Add modules, same data", "Add modules when you need them, on the same data"),
      packaged: answer("partly", "Change requests", "Change requests through an implementation partner"),
      sheets: answer("no", "More sheets", "More sheets, more copies of the same data"),
    },
  ],
  /*
   * What each is paid for. Only the two ERPs are set against each other
   * here, and the packaged one is described as a kind of product, with no
   * vendor named. `short` is the pair of answers a phone shows instead.
   */
  pricing: {
    packaged: { name: "Typical standard ERP", short: "Standard ERP" },
    rows: [
      {
        label: "Development",
        polaris: "Custom, built around your process",
        packaged: "Standard, same for everyone",
        short: ["Custom", "Standard"],
      },
      {
        label: "Implementation charges",
        polaris: "None",
        packaged: "Charged separately",
        short: ["None", "Extra"],
      },
      {
        label: "Features you pay for",
        polaris: "Only what you use",
        packaged: "Full standard package, used or not",
        short: ["Only what you use", "Full package"],
      },
      {
        label: "Per-user fees",
        polaris: "None",
        packaged: "Charged per user, every month",
        short: ["None", "Every month"],
      },
      
      { label: "Annual maintenance (AMC)", polaris: "Yes", packaged: "Yes", short: ["Yes", "Yes"] },
      {
        label: "Cloud hosting",
        polaris: "Billed directly to you by the cloud provider, annually",
        packaged: "Usually bundled into subscription fees",
        short: ["Billed to you directly", "Bundled into fees"],
      },
    ],
  },
};

/*
 * Each figure is what another company reported, not a Polaris result, so it is
 * always shown with where it comes from. Lower costs cites two McKinsey
 * findings: a median inventory improvement among companies using advanced
 * planning systems, and annual savings from digital procurement. The
 * planning-cycle figure is from a survey of NetSuite's distribution customers,
 * published by NetSuite. The PwC figures are from its case study of
 * Ramkrishna Forgings.
 */
const pwcCaseStudy = {
  source: "PwC case study",
  href: "https://www.pwc.in/case-studies/from-system-downtime-to-digital-excellence-an-end-to-end-erp-transformation.html",
};

const mckinseyResearch = "McKinsey research";

export const erpBenefits = [
  {
    title: "Lower costs",
    body: "Less rework, tighter stock and controlled purchasing.",
    stats: [
      {
        value: "11-15%",
        label: "lower inventory with integrated planning",
        source: mckinseyResearch,
        href: "https://www.mckinsey.com/capabilities/quantumblack/our-insights/reinventing-business-planning-with-agentic-ai",
      },
      {
        value: "Up to 10%",
        label: "procurement savings from digital purchasing",
        source: mckinseyResearch,
        href: "https://www.mckinsey.com/business-functions/operations/our-insights/shifting-the-dial-in-procurement",
      },
    ],
    footnote:
      "Sources: McKinsey analysis of ~100 companies using advanced planning systems (median inventory improvement); McKinsey research on digital procurement (annual savings range). Individual results vary.",
  },
  {
    title: "Faster operations",
    body: "One connected flow from enquiry to delivery, with no chasing.",
    stat: {
      value: "20\u201330%",
      label: "shorter planning cycles",
      source: "NetSuite customer survey",
      href: "https://www.netsuite.com/portal/resource/articles/erp/wholesale-distributors-boost-core-kpis-with-cloud-systems.shtml",
    },
  },
  {
    title: "Full control",
    body: "Clear roles, approvals and records in a single system.",
    stat: { value: "15%", label: "more accurate budgeting", ...pwcCaseStudy },
  },
  {
    title: "Clear visibility",
    body: "The numbers you need to decide, live and in one place.",
    stat: { value: "70%", label: "shorter month-end close", ...pwcCaseStudy },
  },
];

/*
 * The three things a custom ERP is paid for, in the order they fall due: the
 * first once, while the ERP is built, and the other two every year from the
 * day it goes live. `note` is a tag for anything else worth saying at a glance.
 */
export const erpCosts: { title: string; note?: string; body: string }[] = [
  {
    title: "Custom development",
    note: "One-time",
    body: "We build the software around your process, and you pay only for the features you need. There are no implementation charges and no per-user fees, so adding people to the system doesn\u2019t add to your bill.",
  },
  {
    title: "Annual maintenance (AMC)",
    note: "~10% of the cost",
    body: "Once you\u2019re live, a yearly maintenance contract covers support, fixes and upkeep, so the system keeps working as your business does.",
  },
  {
    title: "Cloud hosting",
    note: "Billed to you directly",
    body: "Hosting is billed by the cloud provider straight to you, once a year. You see exactly what you\u2019re paying for, and we add no markup.",
  },
];

export const erpSecurity = {
  intro:
    "Your ERP holds your costs, prices, vendor rates and customer records. We protect it with three layers: safe software, a firewall in front of it, and a secured server underneath.",
  /* Listed from the inside out: the software is nearest the data. `short` is the name a layer goes by in the diagram. */
  layers: [
    {
      title: "Safe software",
      short: "Safe software",
      body: "Every page and every request re-checks who is asking, on the server. Vendors only ever see their own records. Every change is logged in an audit trail.",
      detail:
        "Passwords are hashed with bcrypt. Data is encrypted in transit with TLS 1.2+ and HSTS, and at rest with AES-256 for the database, file storage and backups. Keys and secrets are never stored in the source code.",
    },
    {
      title: "Firewall",
      short: "Firewall",
      body: "A web application firewall with DDoS protection filters all traffic before it reaches the software. The database has no public address, so only the application can reach it.",
    },
    {
      title: "Secure hosting on your own account",
      short: "Your cloud account",
      body: "The system runs on a third-party cloud server that you own and pay for directly. The provider secures the data centre, hardware and network, and your data stays in your account.",
    },
  ],
  closing: "Safe software, a protected front door and a secured foundation. Your data is guarded at every layer.",
};

export const consultingServices = [
  { title: "Process improvement", body: "Review processes, remove unnecessary steps and reduce delays." },
  { title: "SOPs and work instructions", body: "Create clear and standard ways of doing work." },
  { title: "Inventory and material planning", body: "Improve stock levels, material planning and movement." },
  {
    title: "Production and operations",
    body: "Improve production planning, manpower, capacity and shop-floor processes.",
  },
  {
    title: "Purchase and procurement",
    body: "Improve purchasing, approvals, vendor management and planning.",
  },
  { title: "Gap assessments", body: "Find process, system and operational gaps and define improvements." },
  { title: "Reports and dashboards", body: "Give management better information to track the business." },
];

export const crm = {
  today: [
    {
      title: "Manual WhatsApp",
      body: "Poor targeting and little use of the customer data you already have.",
    },
    {
      title: "No message after the bill",
      body: "The first step in building a relationship with the customer never happens.",
    },
    {
      title: "Special days missed",
      body: "Festivals, birthdays and anniversaries pass without a word.",
    },
  ],
  opportunity: [
    "Most revenue growth comes from repeat customers, not new ones.",
    "WhatsApp is where your customers already are, and where they actually read messages.",
    "The moment after a sale is when trust is highest, so it is the best time to engage.",
  ],
  solution: [
    {
      title: "Bulk and automated messaging",
      body: "Reach your entire customer base in minutes through the official WhatsApp Business API.",
    },
    {
      title: "Greetings and post-billing texts",
      body: "A personalised thank-you goes out with every bill. Birthday, anniversary and festival greetings follow on time, with the customer's name and your branding.",
    },
    {
      title: "Targeted offers and campaigns",
      body: "Group customers by purchase history, spend or last visit, schedule campaigns, and see exactly who received, read and responded.",
    },
  ],
  workflow: [
    { title: "Billing software", body: "A bill is generated" },
    { title: "Data sync", body: "Customer and bill data synced" },
    { title: "Polaris agent", body: "Segments, triggers, templates" },
    { title: "WhatsApp API", body: "Approved templates sent" },
    { title: "Customer", body: "Delivered, read, tracked" },
  ],
  gains: [
    { title: "More repeat purchases", body: "Higher lifetime value from the customers you already have." },
    { title: "Stronger loyalty", body: "A more personal brand that customers remember." },
    { title: "More footfall", body: "Targeted campaigns that bring customers back in." },
    { title: "Better reviews", body: "Feedback and review requests that build your reputation." },
  ],
  features: [
    "Post-bill messaging",
    "Smart greetings",
    "Bulk campaigns",
    "Customer segmentation",
    "Feedback forms",
    "Review booster",
    "Approved message templates",
    "Campaign scheduling",
  ],
  implementation: [
    { title: "Discovery and data review", phase: "Development" },
    { title: "WhatsApp Business API setup and template approval", phase: "Development" },
    { title: "Integration with billing and customer data", phase: "Development" },
    { title: "Automation setup", phase: "Development" },
    { title: "Testing and team training", phase: "Training and deployment" },
    { title: "Go live and monitoring", phase: "Training and deployment" },
  ],
};
