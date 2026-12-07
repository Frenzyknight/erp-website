import {
  Cake,
  Check,
  CheckCheck,
  FileText,
  Gift,
  Heart,
  IndianRupee,
  KeyRound,
  MapPin,
  Megaphone,
  MessageSquareQuote,
  MessageSquareText,
  PackageCheck,
  PartyPopper,
  ReceiptText,
  Repeat,
  ShieldCheck,
  ShoppingBag,
  Star,
  Store,
  ThumbsUp,
  Timer,
  TrendingDown,
  Truck,
  UserRound,
  Wallet,
  Zap,
} from "lucide-react";
import { Chip, Node, Stage, Tile, Wire, Wires, at, glow, line, pin, tick, u, wait } from "@/components/ui/Art";

/*
 * The illustrations at the head of the outcome cards, one per outcome: four
 * for the custom ERP and four for the CRM agent. They sit on pale cards.
 *
 * Every drawing is built from the same few parts (see Art): white tiles and
 * chips, one blue tile for what the outcome is about, dashed wires that
 * sparks run along, and points of light where the backdrop's dots fall.
 */

/* Custom ERP */

const costs = [128, 108, 88, 68, 52, 38];

/** Lower costs: spending steps down bar by bar to the lit one, and what is saved drops into the wallet. */
export function CostArt() {
  return (
    <Stage light>
      <span style={{ left: u(84), top: u(172), width: u(252) }} className="absolute h-px bg-navy/15" />
      {costs.map((h, i) => (
        <span
          key={h}
          style={{ left: u(96 + i * 40), top: u(172 - h), width: u(28), height: u(h) }}
          className={`absolute rounded-t-md border-x border-t bg-linear-to-b ${
            i === costs.length - 1
              ? "border-blue from-blue to-blue/25 shadow-[0_0_calc(var(--u)*20)_color-mix(in_srgb,var(--color-blue)_25%,transparent)]"
              : "border-blue/20 from-blue/20 to-blue/0"
          }`}
        />
      ))}
      <Wires>
        <Wire d="M106 26 L258 100" spark={0.6} />
        <path
          d="M252.9 92.6 L258 100 L249 100.7"
          strokeWidth="1.25"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="stroke-navy/40"
        />
      </Wires>
      <Chip x={48} y={88} icon={<TrendingDown className="size-3.5" />} />
      <span
        style={{ ...at(322, 28), ...wait(-1.6) }}
        className={`${pin} grid size-6 animate-art-float place-items-center rounded-full bg-blue text-white`}
      >
        <IndianRupee className="size-3.5" strokeWidth={2.25} />
      </span>
      <Tile x={322} y={82} size="size-16" lit float={0}>
        <Wallet className="size-8" strokeWidth={1.5} />
      </Tile>
      <Node x={364} y={140} />
      <Node x={56} y={140} delay={1.2} />
      <Node x={392} y={56} delay={2.1} />
    </Stage>
  );
}

/** Faster operations: enquiry, quotation and order, each done, on one wire that climbs to the delivery. */
export function SpeedArt() {
  return (
    <Stage light>
      <Wires>
        <Wire d="M52 134 C96 134 96 114 140 114 S186 92 234 92 S296 72 344 72" spark={0.4} />
      </Wires>
      {/* The lines a fast thing leaves behind it. */}
      <span
        style={{ left: u(260), top: u(50), width: u(38) }}
        className="absolute h-px animate-art-breathe bg-linear-to-r from-blue/0 to-blue"
      />
      <span
        style={{ left: u(270), top: u(96), width: u(32), ...wait(1.5) }}
        className="absolute h-px animate-art-breathe bg-linear-to-r from-blue/0 to-blue"
      />
      <Tile x={52} y={134} size="size-11" badge={tick}>
        <MessageSquareText className="size-5" strokeWidth={1.5} />
      </Tile>
      <Tile x={140} y={114} size="size-12" badge={tick}>
        <FileText className="size-5.5" strokeWidth={1.5} />
      </Tile>
      <Tile x={234} y={92} size="size-13" badge={tick}>
        <PackageCheck className="size-6" strokeWidth={1.5} />
      </Tile>
      <Tile x={344} y={72} size="size-18" lit float={0} badge={<Zap className="size-2.5 text-sky" fill="currentColor" />}>
        <Truck className="size-9" strokeWidth={1.5} />
      </Tile>
      <Chip x={104} y={48} icon={<CheckCheck className="size-3.5" />} />
      <Chip x={316} y={160} icon={<Timer className="size-3.5" />} lines={["w-10", "w-5"]} />
      <Node x={28} y={56} />
      <Node x={196} y={168} delay={1.4} />
      <Node x={392} y={140} delay={0.7} />
    </Stage>
  );
}

/** Full control: one system, standing on its records, that roles, approvals and documents all report to. */
export function ControlArt() {
  return (
    <Stage light>
      <Wires>
        {/* Three plates seen from above, the top one lit. Drawn from the lowest up. */}
        {[24, 12, 0].map((drop, i) => (
          <path
            key={drop}
            d={`M210 ${118 + drop} L286 ${142 + drop} L210 ${166 + drop} L134 ${142 + drop} Z`}
            strokeWidth="1.5"
            strokeLinejoin="round"
            style={{ fill: `color-mix(in srgb, var(--color-blue) ${[4, 8, 16][i]}%, white)` }}
            className={["stroke-blue/20", "stroke-blue/35", "stroke-blue"][i]}
          />
        ))}
        <Wire d="M116 62 C146 62 146 80 174 80" spark={0.3} />
        <Wire d="M299 56 C272 56 272 76 246 76" spark={1.8} />
        <Wire d="M308 134 C296 134 296 142 286 142" />
        <Wire d="M86 134 C112 134 112 142 134 142" />
      </Wires>
      {/* The light the shield throws down onto the top plate. */}
      <span
        style={{ ...at(210, 130), width: u(88), height: u(44) }}
        className={`${pin} animate-art-breathe bg-linear-to-b from-blue/30 to-blue/0 [clip-path:polygon(24%_0,76%_0,100%_100%,0_100%)]`}
      />
      <Tile x={210} y={82} size="size-18" lit float={0}>
        <ShieldCheck className="size-9" strokeWidth={1.5} />
      </Tile>
      <Chip x={72} y={62} icon={<UserRound className="size-3.5" />} />
      <span
        style={at(344, 56)}
        className={`${pin} art-glass flex items-center gap-1.5 rounded-full py-1.5 pr-3 pl-1.5 text-micro font-semibold whitespace-nowrap`}
      >
        <span className="grid size-4.5 place-items-center rounded-full bg-blue text-white">
          <Check className="size-3" strokeWidth={3} />
        </span>
        Approved
      </span>
      <Chip x={352} y={134} icon={<FileText className="size-3.5" />} lines={["w-9", "w-5"]} />
      <Tile x={66} y={134} size="size-10">
        <KeyRound className="size-4.5" strokeWidth={1.5} />
      </Tile>
      <Node x={28} y={28} />
      <Node x={392} y={168} delay={1.1} />
    </Stage>
  );
}

const levels = [44, 70, 56, 92, 64, 110, 84, 120, 76, 98, 128, 88, 104, 60, 80];

/** The chart the lens passes over: once dim, and once lit to show through the lens. */
function Levels({ lit = false }: { lit?: boolean }) {
  return levels.map((h, i) => (
    <span
      key={i}
      style={{ left: u(42 + i * 23), top: u(166 - h), width: u(14), height: u(h) }}
      className={`absolute rounded-t-sm ${lit ? "bg-linear-to-b from-sky to-blue" : "bg-navy/10"}`}
    />
  ));
}

/** Clear visibility: the numbers are all there but dim, and a lens moving across them lights up whatever it is over. */
export function VisibilityArt() {
  return (
    <Stage light>
      <span style={{ left: u(28), top: u(166), width: u(364) }} className="absolute h-px bg-navy/15" />
      <Levels />
      {/* The lit copy, clipped to the lens. "art-focus" moves the clip as "art-pan" moves the lens. */}
      <div
        style={{ clipPath: `circle(${u(54)} at ${u(150)} ${u(98)})` }}
        className="absolute inset-0 animate-art-focus"
      >
        <Levels lit />
      </div>
      <span style={at(150, 98)} className={`${pin} size-27 animate-art-pan`}>
        <span className="absolute inset-0 rounded-full border-2 border-blue bg-blue/5 shadow-[0_0_calc(var(--u)*28)_color-mix(in_srgb,var(--color-blue)_25%,transparent),inset_0_0_calc(var(--u)*16)_color-mix(in_srgb,var(--color-blue)_15%,transparent)]" />
        {/* The handle leaves the rim at its lower right. */}
        <span className="absolute top-[85.4%] left-[85.4%] h-1.5 w-7 origin-left -translate-y-1/2 rotate-45 rounded-full bg-blue" />
        <span className="art-glass absolute -top-3.5 left-[72%] flex items-center gap-1.5 rounded-full px-2.5 py-1 text-micro font-semibold whitespace-nowrap">
          <span className="relative flex size-1.5">
            <span className="absolute inset-0 animate-ping rounded-full bg-blue" />
            <span className="relative size-1.5 rounded-full bg-blue" />
          </span>
          Live
        </span>
      </span>
      <Node x={56} y={56} />
      <Node x={364} y={28} delay={1.3} />
    </Stage>
  );
}

/* CRM agent */

const loop = "M60 102 a150 60 0 1 1 300 0 a150 60 0 1 1 -300 0";

/** More repeat purchases: the same customer's first, second and third order on one loop, each bigger than the last. */
export function RepeatArt() {
  return (
    <Stage light>
      <Wires>
        <path
          d={loop}
          strokeWidth="1.25"
          strokeLinecap="round"
          strokeDasharray="3 5"
          className="animate-art-drift stroke-navy/25"
        />
        <path
          d={loop}
          pathLength={100}
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeDasharray="9 91"
          className={`animate-art-orbit stroke-blue ${glow}`}
        />
      </Wires>
      <Tile x={60} y={102} size="size-10" badge="1">
        <ShoppingBag className="size-4.5" strokeWidth={1.5} />
      </Tile>
      <Tile x={296} y={53} size="size-12" badge="2">
        <ShoppingBag className="size-5.5" strokeWidth={1.5} />
      </Tile>
      <Tile x={306} y={148} size="size-14" badge="3">
        <ShoppingBag className="size-6.5" strokeWidth={1.5} />
      </Tile>
      <Tile x={210} y={102} size="size-17" lit float={0}>
        <Repeat className="size-8" strokeWidth={1.5} />
      </Tile>
      <Chip x={52} y={34} icon={<ReceiptText className="size-3.5" />} />
      <Node x={392} y={112} />
      <Node x={84} y={168} delay={1.5} />
    </Stage>
  );
}

const occasions = [Cake, Gift, PartyPopper];

/** Stronger loyalty: a greeting sent on the right day, by name, and the customer's heart for it. */
export function LoyaltyArt() {
  return (
    <Stage light>
      {occasions.map((Icon, i) => (
        <span
          key={i}
          style={at(74 + i * 36, 32)}
          className={`${pin} grid size-7 place-items-center rounded-full ${i ? "art-glass text-blue" : "bg-blue text-white"}`}
        >
          <Icon className="size-3.5" strokeWidth={i ? 1.5 : 2} />
        </span>
      ))}
      <div
        style={{ left: u(58), top: u(58), width: u(212) }}
        className="art-glass absolute flex flex-col gap-2.5 rounded-xl rounded-bl-sm p-3.5"
      >
        <div className="flex items-center gap-2.5">
          <span className="grid size-8 shrink-0 place-items-center rounded-full bg-tint text-blue">
            <Cake className="size-4" strokeWidth={1.5} />
          </span>
          <span className="flex flex-col gap-1.5">
            <span className="font-semibold whitespace-nowrap">Happy birthday, Priya</span>
            <span className={`${line} w-20 bg-navy/15`} />
          </span>
        </div>
        <span className={`${line} bg-navy/10`} />
        <span className="flex items-center justify-end gap-1.5">
          <span className={`${line} w-6 bg-navy/10`} />
          <CheckCheck className="size-3.5 text-blue" />
        </span>
      </div>
      <Heart style={{ ...at(352, 36), ...wait(-2) }} className={`${pin} size-4 animate-art-float text-blue`} fill="currentColor" />
      <Heart style={{ ...at(372, 86), ...wait(-3.4) }} className={`${pin} size-3 animate-art-float text-blue/40`} fill="currentColor" />
      <Tile x={298} y={68} size="size-17" lit float={0}>
        <Heart className="size-8" fill="currentColor" strokeWidth={1.5} />
      </Tile>
      <span
        style={at(328, 156)}
        className={`${pin} flex items-center gap-2 rounded-xl rounded-br-sm bg-blue px-3 py-2 text-white`}
      >
        <Heart className="size-3.5" fill="currentColor" />
        <span className={`${line} w-12 bg-white/40`} />
      </span>
      <Node x={28} y={168} />
      <Node x={392} y={140} delay={1.2} />
    </Stage>
  );
}

/** More footfall: a campaign goes out, and customers from all around make their way back to the shop. */
export function FootfallArt() {
  return (
    <Stage light>
      <span style={at(318, 100)} className={`${pin} size-44 rounded-full border border-navy/10`} />
      <span style={at(318, 100)} className={`${pin} size-32 rounded-full border border-blue/20`} />
      <span style={at(318, 100)} className={`${pin} size-32 animate-art-ring rounded-full border border-blue opacity-0`} />
      <span
        style={{ ...at(318, 100), ...wait(2.25) }}
        className={`${pin} size-32 animate-art-ring rounded-full border border-blue opacity-0`}
      />
      <Wires>
        <Wire d="M80 44 C170 44 190 92 282 96" spark={0.2} />
        <Wire d="M62 104 C140 104 200 100 282 100" spark={1.5} />
        <Wire d="M88 164 C170 164 190 108 282 104" spark={2.8} />
      </Wires>
      {[
        [62, 44],
        [44, 104],
        [70, 164],
      ].map(([x, y]) => (
        <span key={y} style={at(x, y)} className={`${pin} art-glass grid size-9 place-items-center rounded-full text-blue`}>
          <UserRound className="size-4.5" strokeWidth={1.5} />
        </span>
      ))}
      <Chip x={196} y={36} icon={<Megaphone className="size-3.5" />} />
      <Tile x={318} y={100} size="size-18" lit float={0} badge={<MapPin className="size-3 text-sky" strokeWidth={2.5} />}>
        <Store className="size-9" strokeWidth={1.5} />
      </Tile>
      <Node x={392} y={28} />
      <Node x={196} y={168} delay={1.6} />
    </Stage>
  );
}

/** Better reviews: a customer's review with its five stars lighting up one after another. */
export function ReviewsArt() {
  return (
    <Stage light>
      {/* The review before this one, behind it. */}
      <span
        style={{ ...at(176, 106), width: u(208), height: u(104) }}
        className={`${pin} art-glass -rotate-6 rounded-xl opacity-50`}
      />
      <div style={{ ...at(198, 100), width: u(216) }} className={`${pin} art-glass flex flex-col gap-2.5 rounded-xl p-3.5`}>
        <div className="flex items-center gap-2.5">
          <span className="grid size-7 shrink-0 place-items-center rounded-full bg-tint text-blue">
            <UserRound className="size-3.5" strokeWidth={1.5} />
          </span>
          <span className="flex flex-col gap-1.5">
            <span className={`${line} w-16 bg-navy/20`} />
            <span className={`${line} w-10 bg-navy/10`} />
          </span>
        </div>
        <div className="flex gap-1 text-blue">
          {[0, 1, 2, 3, 4].map((i) => (
            <Star
              key={i}
              style={wait(0.4 + i * 0.18)}
              className={`size-5 animate-art-twinkle ${glow}`}
              fill="currentColor"
              strokeWidth={1.5}
            />
          ))}
        </div>
        <span className={`${line} bg-navy/10`} />
        <span className={`${line} w-2/3 bg-navy/10`} />
      </div>
      <Tile x={330} y={56} size="size-16" lit float={0}>
        <ThumbsUp className="size-8" strokeWidth={1.5} />
      </Tile>
      <Chip x={354} y={148} icon={<MessageSquareQuote className="size-3.5" />} lines={["w-8", "w-5"]} />
      <Node x={56} y={28} />
      <Node x={28} y={140} delay={1.3} />
    </Stage>
  );
}
