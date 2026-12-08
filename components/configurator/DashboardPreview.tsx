"use client";

import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import { Check, LayoutDashboard, X } from "lucide-react";
import { ModuleIcon } from "@/components/ui/ModuleIcon";
import { erpModules, type ModuleId } from "@/lib/content";
import type { TeamSize } from "@/lib/configurator";

/*
 * A mock ERP screen: one card per selected module. The cards follow the shape
 * of a working dashboard — columns, a funnel, price bars, an ageing ring, a
 * drift plot, an inspection sheet — drawn in the Polaris colours, at the
 * sub and caption sizes, so the whole thing reads as a product screenshot.
 * Every figure is made up. Counts and money scale with team size; rates do not.
 * The three headline figures match the rest of the site.
 */

const scale: Record<TeamSize, number> = { "1-25": 0.3, "26-100": 1, "101-250": 2.2, "250+": 4.5 };
const ease = "easeOut" as const;

const n = (v: number, k: number) => Math.max(1, Math.round(v * k));

function indian(value: number) {
  const digits = String(Math.max(0, Math.round(value)));
  if (digits.length <= 3) return digits;
  const tail = digits.slice(-3);
  const head = digits.slice(0, -3).replace(/\B(?=(\d{2})+(?!\d))/g, ",");
  return `${head},${tail}`;
}

function inr(lakhs: number) {
  const sign = lakhs < 0 ? "−" : "";
  const v = Math.abs(lakhs);
  if (v >= 100) return `${sign}₹${(v / 100).toFixed(2)}\u00a0Cr`;
  if (v >= 1) {
    const rounded = Math.round(v * 10) / 10;
    const text = Number.isInteger(rounded) ? rounded.toFixed(0) : rounded.toFixed(1);
    return `${sign}₹${text}\u00a0L`;
  }
  return `${sign}₹${indian(v * 100000)}`;
}

const share = (part: number, whole: number) => `${Math.round((part / Math.max(whole, 1)) * 100)}%`;

function Pill({ children }: { children: React.ReactNode }) {
  return (
    <span className="rounded-full bg-surface px-2 py-0.5 text-micro font-medium text-muted">{children}</span>
  );
}

function AlertCount({ children }: { children: React.ReactNode }) {
  return (
    <span className="grid h-5 min-w-5 place-items-center rounded-full bg-danger-tint px-1.5 text-micro font-semibold text-danger">
      {children}
    </span>
  );
}

function Shell({
  id,
  title,
  meta,
  children,
}: {
  id: ModuleId;
  title: string;
  meta?: React.ReactNode;
  children: React.ReactNode;
}) {
  const name = erpModules.find((module) => module.id === id)?.name;
  return (
    <div className="flex h-full flex-col rounded-lg border border-line bg-white p-4">
      <div className="flex items-start gap-2">
        <ModuleIcon id={id} className="mt-0.5 size-3.5 shrink-0 text-blue" />
        <div className="min-w-0 flex-1">
          {/* The module list is hidden below lg, so the name has to live on the card there. */}
          <p className="truncate text-micro font-semibold text-blue lg:hidden">{name}</p>
          <p className="text-caption font-semibold text-pretty text-ink">{title}</p>
        </div>
        {meta && <div className="ml-auto flex shrink-0 items-center gap-1.5">{meta}</div>}
      </div>
      <div className="mt-4">{children}</div>
    </div>
  );
}

const revenueLines = [
  { label: "Revenue", monthly: 184, strong: true },
  { label: "Goods", monthly: 151, strong: false },
  { label: "Gross", monthly: 53, strong: true },
  { label: "Jobwork", monthly: 6.6, strong: false },
  { label: "Service", monthly: 4.6, strong: false },
  { label: "General", monthly: 9.2, strong: false },
  { label: "Net", monthly: 13.1, strong: true },
];

function Columns({ items }: { items: { label: string; value: number; display: string; strong?: boolean }[] }) {
  const max = Math.max(...items.map((item) => item.value), 1);
  return (
    <div className="pt-5">
      <div className="flex h-16 items-end gap-1.5 border-b border-line">
        {items.map((item, i) => {
          const pct = Math.max(8, Math.round((item.value / max) * 100));
          return (
            <div key={item.label} className="relative h-full min-w-0 flex-1">
              <motion.div
                initial={{ height: 0 }}
                animate={{ height: `${pct}%` }}
                transition={{ duration: 0.45, delay: i * 0.03, ease }}
                className="absolute inset-x-0 bottom-0 flex justify-center"
              >
                <span className="absolute bottom-full left-1/2 mb-1 -translate-x-1/2 text-micro font-semibold leading-none whitespace-nowrap text-slate">
                  {item.display}
                </span>
                <div className={`h-full w-full max-w-8 rounded-t-[3px] ${item.strong ? "bg-blue" : "bg-sky"}`} />
              </motion.div>
            </div>
          );
        })}
      </div>
      <div className="mt-1.5 flex gap-1.5">
        {items.map((item) => (
          <span key={item.label} className="min-w-0 flex-1 truncate text-center text-micro text-muted">
            {item.label}
          </span>
        ))}
      </div>
    </div>
  );
}

function Donut({
  segments,
  children,
}: {
  segments: { value: number; color: string }[];
  children: React.ReactNode;
}) {
  const r = 15.5;
  const c = 2 * Math.PI * r;
  const total = segments.reduce((sum, seg) => sum + seg.value, 0) || 1;
  let offset = 0;
  return (
    <div className="relative size-[5.25rem] shrink-0">
      <svg viewBox="0 0 42 42" className="size-full -rotate-90" aria-hidden>
        <circle cx="21" cy="21" r={r} fill="none" stroke="var(--color-tint)" strokeWidth="5" />
        {segments.map((seg, i) => {
          const raw = (seg.value / total) * c;
          const len = Math.max(raw - (raw > 3 ? 1 : 0), 0.6);
          const node = (
            <circle
              key={i}
              cx="21"
              cy="21"
              r={r}
              fill="none"
              stroke={seg.color}
              strokeWidth="5"
              strokeDasharray={`${len} ${c - len}`}
              strokeDashoffset={-offset}
            />
          );
          offset += raw;
          return node;
        })}
      </svg>
      <div className="absolute inset-0 grid place-items-center px-1 text-center">{children}</div>
    </div>
  );
}

const funnelWidths = [100, 86, 70, 54, 40];

function bandClip(top: number, bottom: number) {
  const insetTop = (100 - top) / 2;
  const insetBottom = (100 - bottom) / 2;
  return `polygon(${insetTop}% 0, ${100 - insetTop}% 0, ${100 - insetBottom}% 100%, ${insetBottom}% 100%)`;
}

const priceMoves = [
  { label: "Steel coils", lakhs: 4.2 },
  { label: "Packaging", lakhs: 1.6 },
  { label: "Bearings", lakhs: 1.1 },
  { label: "Lubricant", lakhs: 0.42 },
  { label: "Welding wire", lakhs: -0.35 },
];

const ageBands = [
  { label: "0–30 days", lakhs: 18, color: "var(--color-sky)", swatch: "bg-sky" },
  { label: "31–60 days", lakhs: 46, color: "var(--color-blue)", swatch: "bg-blue" },
  { label: "61–90 days", lakhs: 22, color: "var(--color-navy)", swatch: "bg-navy" },
  { label: "90+ days", lakhs: 27, color: "var(--color-danger)", swatch: "bg-danger" },
];

const stockLines = [
  { name: "Steel coils", parts: [10, 48, 22, 20], total: 52 },
  { name: "Finished", parts: [44, 32, 16, 8], total: 34 },
  { name: "Packaging", parts: [8, 22, 28, 42], total: 16 },
  { name: "Spares", parts: [6, 12, 18, 64], total: 11 },
];

const driftRows = [
  { id: "WO-1042", plan: 18, now: 84, late: "6d" },
  { id: "WO-1043", plan: 26, now: 72, late: "4d" },
  { id: "WO-1044", plan: 22, now: 54, late: "2d" },
  { id: "WO-1045", plan: 34, now: 50, late: "1d" },
];

const lots = [
  { id: "HL-18", checks: [true, true, true], stage: "Passed", held: false },
  { id: "HL-19", checks: [true, false, true], stage: "Held", held: true },
  { id: "HL-20", checks: [true, true, true], stage: "Passed", held: false },
  { id: "HL-21", checks: [true, true, false], stage: "Held", held: true },
];

const checkHeads = [
  { short: "In", name: "Inspection" },
  { short: "Chk", name: "Check" },
  { short: "Rec", name: "Record" },
];

const lotGrid = "grid grid-cols-[minmax(0,1fr)_1.75rem_1.75rem_1.75rem_3.5rem] items-center gap-x-1.5";

const receivables = [
  { label: "Not due", lakhs: 10.1, color: "var(--color-mist)", swatch: "bg-mist" },
  { label: "1–30 days", lakhs: 10.4, color: "var(--color-sky)", swatch: "bg-sky" },
  { label: "31–60 days", lakhs: 6.2, color: "var(--color-blue)", swatch: "bg-blue" },
  { label: "61–90 days", lakhs: 1.6, color: "var(--color-navy)", swatch: "bg-navy" },
  { label: "90+ days", lakhs: 0.4, color: "var(--color-danger)", swatch: "bg-danger" },
];

const balances = [
  { name: "Kothari Metals", lakhs: 8.4 },
  { name: "Surat Sheets", lakhs: 5.1 },
  { name: "Pune Forgings", lakhs: 3.2 },
];

const trips = [
  { ref: "DN-2041", place: "Pune", status: "Dispatched", lakhs: 6.4, done: true },
  { ref: "DN-2042", place: "Surat", status: "Loading", lakhs: 2.1, done: false },
  { ref: "GRN-0618", place: "Steel coils", status: "Received", lakhs: 4.2, done: true },
];

function Meter({ value, className }: { value: number; className: string }) {
  return (
    <div className="h-2 overflow-hidden rounded-full bg-tint">
      <motion.div
        initial={{ width: 0 }}
        animate={{ width: `${value}%` }}
        transition={{ duration: 0.4, ease }}
        className={`h-full rounded-full ${className}`}
      />
    </div>
  );
}

function Mark({ ok }: { ok: boolean }) {
  const Icon = ok ? Check : X;
  return (
    <span
      className={`grid size-4 place-items-center justify-self-center rounded-full ${
        ok ? "bg-blue text-white" : "bg-white text-danger ring-1 ring-danger/30"
      }`}
    >
      <Icon className="size-2.5" strokeWidth={2.75} />
    </span>
  );
}

function Widget({ id, k }: { id: ModuleId; k: number }) {
  switch (id) {
    case "dashboards":
      return (
        <Shell id={id} title="Where revenue went" meta={<><Pill>12 mo</Pill><Pill>Cr</Pill></>}>
          <div className="grid grid-cols-3 gap-3 border-b border-line pb-3">
            {[
              { label: "Revenue this month", value: inr(184 * k) },
              { label: "Open orders", value: String(n(146, k)) },
              { label: "On-time delivery", value: "96.2%" },
            ].map((item) => (
              <div key={item.label} className="min-w-0">
                <p className="truncate text-micro text-muted">{item.label}</p>
                <p className="mt-0.5 text-caption font-semibold whitespace-nowrap text-ink">{item.value}</p>
              </div>
            ))}
          </div>
          <Columns
            items={revenueLines.map((line) => ({
              label: line.label,
              value: line.monthly,
              display: ((line.monthly * 12 * k) / 100).toFixed(1),
              strong: line.strong,
            }))}
          />
        </Shell>
      );
    case "sales": {
      const enquiry = n(128, k);
      const quoted = n(46, k);
      const accepted = n(31, k);
      const ordered = n(19, k);
      const steps = [
        { label: "Enquiry", count: enquiry, note: "last 90 days", tone: "bg-navy text-white" },
        { label: "Quoted", count: quoted, note: `${share(quoted, enquiry)} of enquiries`, tone: "bg-blue text-white" },
        { label: "Accepted", count: accepted, note: `${share(accepted, quoted)} of quotes`, tone: "bg-sky text-navy" },
        {
          label: "Ordered",
          count: ordered,
          note: `${share(ordered, accepted)} of accepted`,
          tone: "bg-blue-deep text-white",
        },
      ];
      return (
        <Shell id={id} title="Enquiry to order" meta={<Pill>90 days</Pill>}>
          <div className="grid max-w-md grid-cols-[minmax(0,1fr)_7.25rem] items-center gap-3">
            <div className="flex flex-col">
              {steps.map((step, i) => (
                <div
                  key={step.label}
                  className={`flex h-8 items-center justify-center text-micro font-semibold ${i === 0 ? "" : "-mt-px"} ${step.tone}`}
                  style={{ clipPath: bandClip(funnelWidths[i], funnelWidths[i + 1]) }}
                >
                  {step.count}
                </div>
              ))}
            </div>
            <ul>
              {steps.map((step) => (
                <li key={step.label} className="flex h-8 flex-col justify-center">
                  <p className="truncate text-micro font-semibold text-ink">{step.label}</p>
                  <p className="truncate text-micro text-muted">{step.note}</p>
                </li>
              ))}
            </ul>
          </div>
        </Shell>
      );
    }
    case "purchase": {
      const net = priceMoves.reduce((sum, row) => sum + row.lakhs, 0);
      const max = Math.max(...priceMoves.map((row) => Math.abs(row.lakhs)));
      return (
        <Shell id={id} title="Price moves" meta={<Pill>This month</Pill>}>
          <p className="text-micro text-muted">
            <span className="font-semibold text-ink">{inr(net * k)}</span> net movement on the lines that changed.
          </p>
          <ul className="mt-3 space-y-2.5">
            {priceMoves.map((row) => {
              const negative = row.lakhs < 0;
              return (
                <li key={row.label} className="grid grid-cols-[minmax(0,0.85fr)_1.2fr_auto] items-center gap-2">
                  <span className="truncate text-micro text-slate">{row.label}</span>
                  <Meter value={Math.max(10, (Math.abs(row.lakhs) / max) * 100)} className={negative ? "bg-danger" : "bg-blue"} />
                  <span
                    className={`shrink-0 text-right text-micro font-semibold whitespace-nowrap ${
                      negative ? "text-danger" : "text-ink"
                    }`}
                  >
                    {inr(row.lakhs * k)}
                  </span>
                </li>
              );
            })}
          </ul>
        </Shell>
      );
    }
    case "inventory": {
      const ageTotal = ageBands.reduce((sum, band) => sum + band.lakhs, 0);
      const past90 = Math.round((ageBands[3].lakhs / ageTotal) * 100);
      return (
        <Shell id={id} title="How old the stock is" meta={<Pill>90 days</Pill>}>
          <div className="flex items-center gap-3">
            <Donut segments={ageBands.map((band) => ({ value: band.lakhs, color: band.color }))}>
              <p className="text-caption font-semibold leading-none text-ink">{past90}%</p>
            </Donut>
            <ul className="min-w-0 flex-1 space-y-1">
              {ageBands.map((band) => (
                <li key={band.label} className="flex items-center justify-between gap-2 text-micro">
                  <span className="flex min-w-0 items-center gap-1.5 text-muted">
                    <span className={`size-1.5 shrink-0 rounded-full ${band.swatch}`} />
                    <span className="truncate">{band.label}</span>
                  </span>
                  <span className="shrink-0 font-semibold text-ink">{inr(band.lakhs * k)}</span>
                </li>
              ))}
            </ul>
          </div>
          <ul className="mt-4 space-y-2">
            {stockLines.map((line) => {
              const parts = line.parts.reduce((sum, part) => sum + part, 0);
              return (
                <li key={line.name} className="grid grid-cols-[4.75rem_minmax(0,1fr)_auto] items-center gap-2">
                  <span className="truncate text-micro text-slate">{line.name}</span>
                  <div className="flex h-2 overflow-hidden rounded-full">
                    {line.parts.map((part, i) => (
                      <span
                        key={ageBands[i].label}
                        className={ageBands[i].swatch}
                        style={{ width: `${(part / parts) * 100}%` }}
                      />
                    ))}
                  </div>
                  <span className="text-micro font-semibold text-ink">{inr(line.total * k)}</span>
                </li>
              );
            })}
          </ul>
          <p className="mt-2 text-micro text-muted">{past90}% of the value has been sitting for more than 90 days.</p>
        </Shell>
      );
    }
    case "production":
      return (
        <Shell id={id} title="Schedule drift" meta={<AlertCount>{driftRows.length}</AlertCount>}>
          <ul className="space-y-2.5">
            {driftRows.map((row) => (
              <li key={row.id} className="grid grid-cols-[4.25rem_minmax(0,1fr)_1.5rem] items-center gap-2">
                <span className="truncate font-mono text-micro text-slate">{row.id}</span>
                <div className="relative h-3">
                  <span className="absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-line" />
                  <motion.span
                    initial={{ width: 0 }}
                    animate={{ width: `${row.now - row.plan}%` }}
                    transition={{ duration: 0.45, ease }}
                    className="absolute top-1/2 h-0.5 -translate-y-1/2 rounded-full bg-danger/70"
                    style={{ left: `${row.plan}%` }}
                  />
                  <span
                    className="absolute top-1/2 size-2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-danger bg-white"
                    style={{ left: `${row.plan}%` }}
                  />
                  <span
                    className="absolute top-1/2 size-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-danger"
                    style={{ left: `${row.now}%` }}
                  />
                </div>
                <span className="text-right text-micro font-semibold text-danger">{row.late}</span>
              </li>
            ))}
          </ul>
          <p className="mt-3 flex items-center gap-3 text-micro text-muted">
            <span className="flex items-center gap-1.5">
              <span className="size-2 rounded-full border border-danger bg-white" />
              Plan
            </span>
            <span className="flex items-center gap-1.5">
              <span className="size-2 rounded-full bg-danger" />
              Now
            </span>
          </p>
        </Shell>
      );
    case "quality": {
      const held = lots.filter((lot) => lot.held).length;
      return (
        <Shell id={id} title="Inspection records" meta={<AlertCount>{held}</AlertCount>}>
          <p className="text-micro text-muted">
            <span className="font-semibold text-ink">{held} lots</span> held before they can move to dispatch.
          </p>
          <div className="mt-3">
            <div className={`${lotGrid} px-2 text-micro text-muted`}>
              <span>Lot</span>
              {checkHeads.map((head) => (
                <span key={head.short} className="text-center" title={head.name}>
                  {head.short}
                </span>
              ))}
              <span className="text-right">Stage</span>
            </div>
            <ul className="mt-1.5 space-y-1">
              {lots.map((lot) => (
                <li key={lot.id} className={`${lotGrid} rounded-md px-2 py-1.5 ${lot.held ? "bg-danger-tint" : ""}`}>
                  <span className="truncate font-mono text-micro text-ink">{lot.id}</span>
                  {lot.checks.map((ok, i) => (
                    <Mark key={checkHeads[i].short} ok={ok} />
                  ))}
                  <span
                    className={`justify-self-end rounded-full px-1.5 py-0.5 text-micro font-semibold whitespace-nowrap ${
                      lot.held ? "bg-white text-danger" : "text-muted"
                    }`}
                  >
                    {lot.stage}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </Shell>
      );
    }
    case "finance": {
      const overdue = receivables.filter((row) => row.label !== "Not due").reduce((sum, row) => sum + row.lakhs, 0);
      const largest = Math.max(...balances.map((row) => row.lakhs));
      return (
        <Shell id={id} title="Owed to us" meta={<Pill>Today</Pill>}>
          <div className="flex items-center gap-3">
            <Donut segments={receivables.map((row) => ({ value: row.lakhs, color: row.color }))}>
              <div>
                <p className="text-micro font-semibold leading-none text-ink">{inr(overdue * k)}</p>
                <p className="mt-0.5 text-micro leading-none text-danger">overdue</p>
              </div>
            </Donut>
            <ul className="min-w-0 flex-1 space-y-1">
              {receivables.map((row) => (
                <li key={row.label} className="flex items-center justify-between gap-2 text-micro">
                  <span className="flex min-w-0 items-center gap-1.5 text-muted">
                    <span className={`size-1.5 shrink-0 rounded-full ${row.swatch}`} />
                    <span className="truncate">{row.label}</span>
                  </span>
                  <span className="shrink-0 font-semibold text-ink">{inr(row.lakhs * k)}</span>
                </li>
              ))}
            </ul>
          </div>
          <ul className="mt-4 space-y-2 border-t border-line pt-3">
            {balances.map((row) => (
              <li key={row.name} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1">
                <span className="truncate text-micro text-slate">{row.name}</span>
                <span className="text-right text-micro font-semibold whitespace-nowrap text-ink">{inr(row.lakhs * k)}</span>
                <div className="col-span-2">
                  <Meter value={(row.lakhs / largest) * 100} className="bg-blue" />
                </div>
              </li>
            ))}
          </ul>
        </Shell>
      );
    }
    case "hr": {
      const present = n(142, k);
      const leave = n(5, k);
      const absent = n(3, k);
      const total = present + leave + absent;
      const rows = [
        { label: "Present", value: present, color: "var(--color-blue)", swatch: "bg-blue" },
        { label: "Leave", value: leave, color: "var(--color-sky)", swatch: "bg-sky" },
        { label: "Absent", value: absent, color: "var(--color-danger)", swatch: "bg-danger" },
      ];
      return (
        <Shell id={id} title="Attendance today" meta={<Pill>Today</Pill>}>
          <div className="flex items-center gap-3">
            <Donut segments={rows.map((row) => ({ value: row.value, color: row.color }))}>
              <p className="text-caption font-semibold leading-none text-ink">{share(present, total)}</p>
            </Donut>
            <ul className="min-w-0 flex-1 space-y-1.5">
              {rows.map((row) => (
                <li key={row.label} className="flex items-center justify-between gap-2 text-micro">
                  <span className="flex items-center gap-1.5 text-muted">
                    <span className={`size-1.5 rounded-full ${row.swatch}`} />
                    {row.label}
                  </span>
                  <span className="font-semibold text-ink">{row.value}</span>
                </li>
              ))}
            </ul>
          </div>
          <p className="mt-3 text-micro text-muted">Payroll is ready for this month.</p>
        </Shell>
      );
    }
    case "logistics":
      return (
        <Shell id={id} title="Dispatch and receiving" meta={<Pill>Today</Pill>}>
          <ul className="space-y-3">
            {trips.map((trip) => (
              <li key={trip.ref} className="flex items-center gap-2.5">
                <span className={`size-1.5 shrink-0 rounded-full ${trip.done ? "bg-blue" : "bg-sky"}`} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-micro font-semibold text-ink">{trip.place}</p>
                  <p className="truncate font-mono text-micro text-muted">{trip.ref}</p>
                </div>
                <div className="text-right">
                  <p className="text-micro font-semibold text-ink">{inr(trip.lakhs * k)}</p>
                  <p className={`text-micro ${trip.done ? "text-muted" : "text-blue"}`}>{trip.status}</p>
                </div>
              </li>
            ))}
          </ul>
        </Shell>
      );
    case "custom":
      return (
        <Shell id={id} title="Your custom module">
          <div className="space-y-2 rounded-md border border-dashed border-mist p-3">
            {[72, 54, 38].map((width) => (
              <div key={width} className="h-2 rounded-full bg-tint" style={{ width: `${width}%` }} />
            ))}
          </div>
          <p className="mt-2 text-micro text-muted">Designed around your requirement.</p>
        </Shell>
      );
  }
}

export function DashboardPreview({ modules, size }: { modules: ModuleId[]; size: TeamSize }) {
  const k = scale[size];
  const selected = erpModules.filter((module) => modules.includes(module.id));
  const widgets = [...selected].sort((a, b) => Number(b.id === "dashboards") - Number(a.id === "dashboards"));
  // The revenue card is always full width. If the remaining cards are an odd
  // number, the last one is too, so the grid never ends on an empty slot.
  const tiles = widgets.filter((module) => module.id !== "dashboards").length;
  const isWide = (id: ModuleId, index: number) =>
    id === "dashboards" || (tiles % 2 === 1 && index === widgets.length - 1);

  return (
    <div className="overflow-hidden rounded-sm bg-surface tabular-nums">
      <div className="flex items-center gap-1.5 border-b border-line bg-white px-4 py-3">
        <span className="size-2.5 rounded-full bg-blue" />
        <span className="size-2.5 rounded-full bg-line" />
        <span className="size-2.5 rounded-full bg-line" />
        <span className="ml-3 text-sub font-semibold text-ink">Your ERP</span>
        <span className="ml-auto text-sub text-muted">
          {selected.length} of {erpModules.length} modules
        </span>
      </div>

      <LayoutGroup>
        {/* The module list joins from lg: below that, each card carries its own name. */}
        <div className="grid min-h-[16rem] grid-cols-1 sm:min-h-[26rem] lg:grid-cols-[12rem_minmax(0,1fr)]">
          <aside className="hidden border-r border-line bg-white p-2.5 lg:block">
            <ul className="space-y-0.5">
              <AnimatePresence initial={false}>
                {selected.map((module) => (
                  <motion.li
                    key={module.id}
                    layout
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -8 }}
                    transition={{ duration: 0.2, ease }}
                    className="flex items-center gap-2.5 px-2 py-2 text-sub font-medium text-ink"
                  >
                    <ModuleIcon id={module.id} className="size-3.5 shrink-0 text-blue" />
                    <span className="truncate">{module.name}</span>
                  </motion.li>
                ))}
              </AnimatePresence>
            </ul>
          </aside>

          <div className="relative p-3 sm:p-4">
            {selected.length === 0 && (
              <div className="absolute inset-0 grid place-items-center p-6 text-center">
                <div>
                  <LayoutDashboard aria-hidden className="mx-auto size-6 text-muted" strokeWidth={1.5} />
                  <p className="mt-3 text-caption text-muted">Pick a module to start building your ERP.</p>
                </div>
              </div>
            )}
            <ul className="grid gap-3 sm:grid-cols-2">
              <AnimatePresence mode="popLayout" initial={false}>
                {widgets.map((module, i) => (
                  <motion.li
                    key={module.id}
                    layout
                    initial={{ opacity: 0, scale: 0.94 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.94 }}
                    transition={{ duration: 0.2, ease }}
                    className={isWide(module.id, i) ? "sm:col-span-2" : ""}
                  >
                    <Widget id={module.id} k={k} />
                  </motion.li>
                ))}
              </AnimatePresence>
            </ul>
          </div>
        </div>
      </LayoutGroup>
    </div>
  );
}
