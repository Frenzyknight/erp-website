import { Fragment } from "react";
import {
  Cake,
  CalendarDays,
  Check,
  CheckCheck,
  Heart,
  IndianRupee,
  MessageCircleHeart,
  MessageSquareOff,
  MousePointer2,
  ReceiptText,
  Repeat,
  Send,
  Sparkles,
  Store,
  UserRound,
  Users,
} from "lucide-react";
import { Chip, Node, Stage, Tile, Wire, Wires, at, glow, line, pin, tick, u, wait } from "@/components/ui/Art";

/*
 * The illustrations for "Where you are today" on the CRM agent page.
 *
 * Three show what happens today, each on a pale card. They are quiet on
 * purpose: white sheets for what is there, dashed outlines for what is
 * missing, and blue only on the one thing that is tracked, the bill. The
 * fourth is the opportunity, and is lit, on navy, like the outcome cards
 * further down the page.
 *
 * They use the same made-up shop, customer and bill as the other pictures on
 * the site.
 */

type Art = { className?: string };

/** A dashed thread on a pale card, drifting towards its end. */
function Thread({ d }: { d: string }) {
  return (
    <path
      d={d}
      strokeWidth="1.25"
      strokeLinecap="round"
      strokeDasharray="3 5"
      className="animate-art-drift stroke-navy/30"
    />
  );
}

/* What the shop knows about each customer, and does not use: a birthday, a last visit, what they spend. */
const customers = [
  { y: 44, Known: Cake },
  { y: 100, Known: CalendarDays },
  { y: 156, Known: IndianRupee },
];

/** Manual WhatsApp: one message, written for nobody in particular and sent by hand to everyone, while what is known about each customer sits unused. */
export function ManualArt({ className }: Art) {
  return (
    <Stage light className={className}>
      <Wires>
        <Thread d="M196 100 H208" />
        {customers.map(({ y }) => (
          <Thread key={y} d={`M208 100 C228 100 218 ${y} 240 ${y} H300`} />
        ))}
        {/* Where the one message splits into three. */}
        <circle cx="208" cy="100" r="2.5" className="fill-mist" />
      </Wires>
      <div style={{ ...at(110, 100), width: u(172) }} className={`${pin} art-sheet flex flex-col gap-2.5 rounded-xl p-3`}>
        <div className="flex items-center gap-2">
          <span className="grid size-6 shrink-0 place-items-center rounded-full bg-line">
            <Users className="size-3.5" strokeWidth={1.75} />
          </span>
          <span className="font-semibold whitespace-nowrap">New broadcast</span>
        </div>
        <div className="flex flex-col gap-1.5 rounded-lg bg-surface p-2.5">
          <span className="whitespace-nowrap text-muted">Dear customer,</span>
          <span className={`${line} bg-navy/10`} />
          <span className={`${line} w-2/3 bg-navy/10`} />
        </div>
        <div className="flex items-center justify-between">
          <span className="rounded-full bg-line px-2 py-0.5 text-micro font-medium whitespace-nowrap text-muted">
            To: everyone
          </span>
          <span className="relative flex items-center gap-1 rounded-md bg-navy px-2 py-1 text-micro font-semibold text-white">
            <Send className="size-3" strokeWidth={2} />
            Send
            <MousePointer2
              style={wait(-1)}
              className="absolute -right-2.5 -bottom-3.5 size-4.5 animate-art-float fill-navy text-white"
              strokeWidth={1.5}
            />
          </span>
        </div>
      </div>
      {customers.map(({ y, Known }) => (
        <Fragment key={y}>
          {/* The same message, three times. */}
          <span style={at(262, y)} className={`${pin} art-sheet flex flex-col gap-1 rounded-lg rounded-bl-sm px-2 py-1.5`}>
            <span className={`${line} w-7 bg-navy/20`} />
            <span className={`${line} w-4 bg-navy/10`} />
          </span>
          <span style={at(318, y)} className={`${pin} art-sheet grid size-9 place-items-center rounded-full text-muted`}>
            <UserRound className="size-4.5" strokeWidth={1.5} />
          </span>
          <span
            style={at(376, y)}
            className={`${pin} art-ghost flex items-center gap-1.5 rounded-full px-2 py-1.5 text-faint`}
          >
            <Known className="size-3.5" strokeWidth={1.5} />
            <span className={`${line} w-4 bg-navy/10`} />
          </span>
        </Fragment>
      ))}
    </Stage>
  );
}

/** No message after the bill: the bill is made and ticked off, and the customer's chat with the shop stays empty. */
export function SilenceArt({ className }: Art) {
  return (
    <Stage light className={className}>
      <Wires>
        <Thread d="M166 100 H232" />
      </Wires>
      <div style={{ ...at(98, 100), width: u(136) }} className={`${pin} art-sheet flex flex-col gap-2.5 rounded-xl p-3`}>
        <span className="absolute -top-2 -right-2 grid size-5 place-items-center rounded-full bg-blue text-white ring-2 ring-surface">
          <Check className="size-3" strokeWidth={3} />
        </span>
        <div className="flex flex-col gap-0.5">
          <span className="font-semibold whitespace-nowrap">Invoice 1042</span>
          <span className="text-micro text-muted">Priya</span>
        </div>
        <div className="flex flex-col gap-2">
          {["w-14", "w-10", "w-12"].map((width) => (
            <span key={width} className="flex items-center justify-between">
              <span className={`${line} ${width} bg-navy/10`} />
              <span className={`${line} w-5 bg-navy/20`} />
            </span>
          ))}
        </div>
        <div className="flex items-center justify-between border-t border-line pt-2 text-micro">
          <span className="text-muted">Total</span>
          <span className="font-semibold">₹18,400</span>
        </div>
      </div>
      <div style={{ ...at(314, 100), width: u(164) }} className={`${pin} art-sheet flex flex-col overflow-hidden rounded-xl`}>
        <div className="flex items-center gap-2 border-b border-line px-3 py-2.5">
          <span className="grid size-6 shrink-0 place-items-center rounded-full bg-navy text-white">
            <Store className="size-3.5" strokeWidth={1.75} />
          </span>
          <span className="font-semibold whitespace-nowrap">Sharma Jewellers</span>
        </div>
        <div className="flex flex-col items-start gap-3 px-3 pt-3.5 pb-4">
          {/* Where the thank-you would be. */}
          <span className="art-ghost flex h-8 w-20 items-center justify-center gap-1 rounded-lg rounded-bl-sm">
            {[0, 1, 2].map((i) => (
              <span key={i} style={wait(i * 0.5)} className="size-1.5 animate-art-breathe rounded-full bg-mist" />
            ))}
          </span>
          <span className="self-center text-micro whitespace-nowrap text-muted">No messages yet</span>
        </div>
      </div>
    </Stage>
  );
}

const days = [
  { x: 96, y: 76, tilt: "-rotate-6", Day: Cake, name: "Birthday" },
  { x: 210, y: 66, tilt: "", Day: Sparkles, name: "Diwali" },
  { x: 324, y: 76, tilt: "rotate-6", Day: Heart, name: "Anniversary" },
];

/** Special days missed: three days in the customer's year, each with no message under it, and time running past all of them. */
export function MissedArt({ className }: Art) {
  return (
    <Stage light className={className}>
      <Wires>
        <path d="M36 160 H384" strokeWidth="1.25" strokeLinecap="round" className="stroke-navy/15" />
        {days.map(({ x, y }) => (
          <Thread key={x} d={`M${x} ${y + 44} V146`} />
        ))}
        {/* Time, passing along the line. It rests before the line's start, out of sight. */}
        <path
          d="M36 160 H384"
          pathLength={100}
          strokeWidth="2"
          strokeLinecap="round"
          strokeDasharray="14 114"
          strokeDashoffset={16}
          className="animate-art-spark stroke-navy/40"
        />
      </Wires>
      {days.map(({ x, y, tilt, Day, name }, i) => (
        <Fragment key={name}>
          <span
            style={{ ...at(x, y), width: u(92), ...wait(i * -1.7) }}
            className={`${pin} ${tilt} art-sheet flex animate-art-float flex-col overflow-hidden rounded-xl`}
          >
            <span className="flex h-4.5 items-center justify-center gap-8 bg-line">
              <span className="size-1.5 rounded-full bg-navy/25" />
              <span className="size-1.5 rounded-full bg-navy/25" />
            </span>
            <span className="flex flex-col items-center gap-1.5 px-2 pt-2.5 pb-3">
              <Day className="size-7 text-muted" strokeWidth={1.5} />
              <span className="text-micro font-semibold whitespace-nowrap">{name}</span>
            </span>
          </span>
          <span
            style={at(x, 160)}
            className={`${pin} art-ghost grid size-7 place-items-center rounded-full bg-surface text-muted`}
          >
            <MessageSquareOff className="size-3.5" strokeWidth={1.5} />
          </span>
        </Fragment>
      ))}
    </Stage>
  );
}

/* How much the customer trusts the shop: it peaks at the sale and falls away as the days pass. */
const trust = "M36 164 C84 164 96 60 132 60 C190 60 230 150 384 158";

/** The opportunity: a message sent at the peak, just after the sale, which is read and brings the customer back. */
export function OpportunityArt({ className }: Art) {
  return (
    <Stage className={className}>
      <Wires>
        <defs>
          <linearGradient id="opportunity-trust" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" style={{ stopColor: "var(--color-sky)", stopOpacity: 0.4 }} />
            <stop offset="1" style={{ stopColor: "var(--color-sky)", stopOpacity: 0 }} />
          </linearGradient>
        </defs>
        <path d={`${trust} V164 Z`} fill="url(#opportunity-trust)" />
        <path d="M36 164 H384" strokeWidth="1" className="stroke-white/20" />
        <path d={trust} strokeWidth="1.75" strokeLinecap="round" className={`stroke-sky ${glow}`} />
        <path d="M132 60 V164" strokeWidth="1.25" strokeDasharray="3 5" strokeLinecap="round" className="stroke-white/30" />
        <Wire d="M132 60 C150 28 200 28 232 48" spark={0.4} />
        <Wire d="M294 52 C304 52 308 42 318 42" />
        <Wire d="M284 90 C290 104 294 106 302 106" />
      </Wires>
      {/* The moment of the sale, at the top of the curve. */}
      <span style={at(132, 60)} className={`${pin} size-9 animate-art-ring rounded-full border border-sky opacity-0`} />
      <span
        style={at(132, 60)}
        className={`${pin} size-2.5 rounded-full bg-white shadow-[0_0_calc(var(--u)*10)_var(--color-sky)]`}
      />
      <span
        style={at(132, 183)}
        className={`${pin} art-glass flex items-center gap-1.5 rounded-full py-1 pr-2.5 pl-2 text-micro font-semibold whitespace-nowrap`}
      >
        <ReceiptText className="size-3 text-sky" strokeWidth={2} />
        Sale
      </span>
      <Tile x={262} y={60} size="size-16" lit float={0} badge={tick}>
        <MessageCircleHeart className="size-8" strokeWidth={1.5} />
      </Tile>
      <span
        style={at(352, 42)}
        className={`${pin} art-glass flex items-center gap-1.5 rounded-full py-1.5 pr-3 pl-1.5 text-micro font-semibold whitespace-nowrap`}
      >
        <span className="grid size-4.5 place-items-center rounded-full bg-sky text-navy">
          <CheckCheck className="size-3" strokeWidth={2.5} />
        </span>
        Read
      </span>
      <Chip x={346} y={106} icon={<Repeat className="size-3.5" />} />
      <Node x={56} y={28} />
      <Node x={28} y={112} delay={1.4} />
      <Node x={392} y={140} delay={0.7} />
    </Stage>
  );
}
