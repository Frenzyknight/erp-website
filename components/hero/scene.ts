/*
 * The picture behind a page's headline, drawn with WebGL.
 *
 * Twelve ribbons stand at rest in the page's own picture (its "look"), some
 * with bars of light running along them. As the film plays they go one at a
 * time until one is left. That one wraps itself round into the ring of the
 * Polaris mark, and the others come back to draw the compass needle that
 * runs through it, two layers deep.
 *
 * On the home page the hoops are reeled in, front to back, as the camera
 * sweeps across them. On the other pages the ribbons first unroll into
 * straight strips, side by side like the lanes of a road. The camera travels
 * along the road as the lanes fall away from the outside in, one from the
 * left and then one from the right, and follows the lane that is left.
 *
 * Every arrangement lies flat in a plane facing +z, so a ribbon is described
 * by the heading of its centre line at each point along its length. Blending
 * the headings, and walking the line out again from its middle, bends a
 * ribbon from one shape into the next the way a strip of card would bend.
 */

/**
 * The picture the ribbons rest in. "hoops" is a row of standing hoops, for
 * the homepage. "wheel" is one ring cut into eight parts with a light passed
 * from part to part, for the ERP and its eight modules. "loop" is a figure of
 * eight that the light never leaves, for the agent that keeps a customer
 * coming back.
 */
export type HeroLook = "hoops" | "wheel" | "loop";

export type HeroScene = {
  resize(width: number, height: number, dpr: number): void;
  /**
   * `time` in seconds; `film` from 0 (the look at rest) to 1 (the mark); `sway` is the pointer, -1 to 1 on each axis.
   * `home` from 0 to 1 takes the picture from wherever the film has left it straight back to the look at rest,
   * without passing through the rest of the film on the way.
   */
  render(time: number, film: number, swayX: number, swayY: number, home?: number): void;
  /** Where the mark's lowest point falls in the last picture drawn, as a fraction of the height from the top. */
  markFoot(): number;
  /** Milliseconds the picture at rest takes to draw at its present size, found by drawing it a few times and waiting for each to finish. */
  cost(): Promise<number>;
  /** Thins out the bloom, for a device that turns out to be slow. */
  simplify(): void;
  dispose(): void;
};

const SIDES = 4;
const LAYERS = 3;
const RIBBONS = SIDES * LAYERS;
const SEGMENTS = 128;
const RINGS = SEGMENTS + 1;
/* Each cross-section is a rectangle with two vertices to a face, so every face keeps its own flat normal. */
const RING_VERTS = 8;
const CAP_VERTS = 8;
const RIBBON_VERTS = RINGS * RING_VERTS + CAP_VERTS;
/* Position, normal, and the distance across the surface from the lit edge. */
const DYNAMIC = 7;
const TAU = Math.PI * 2;
const FAR_FROM_EDGE = 99;

/*
 * A ribbon at rest. `heading` is the direction of its centre line at each
 * cross-section, `length` how long the line is, and `middle` where its halfway
 * point stands. `lift` moves each cross-section forward or back, for a ribbon
 * that has to pass over itself. `hw` is half the width of the band and `ht`
 * half its thickness. `light` gives it bars of light: where the first one
 * starts and how far it travels a second, then half its length and the
 * distance to the next one, all measured in lengths of the ribbon. A `ghost`
 * has no width at rest, so the look can show fewer ribbons than the mark
 * needs: it grows out of nothing as it unrolls, to the strip `hw` and `ht` give.
 */
type Shape = {
  heading: Float32Array;
  length: number;
  middle: [number, number, number];
  lift?: Float32Array;
  hw: number;
  ht: number;
  light?: [number, number, number, number];
  ghost?: boolean;
};
type Band = Pick<Shape, "hw" | "ht" | "light" | "ghost">;

/* Part of a circle around (x, y), or all of it: `sweep` is the angle it covers, and `at` where its middle sits, clockwise from the top. */
function arc(x: number, y: number, z: number, r: number, band: Band, sweep = TAU, at = 0): Shape {
  const heading = new Float32Array(RINGS);
  for (let n = 0; n < RINGS; n++) heading[n] = sweep * (0.5 - n / SEGMENTS) - at;
  return { heading, length: sweep * r, middle: [x + r * Math.sin(at), y + r * Math.cos(at), z], ...band };
}

/*
 * Any closed curve in the plane, given as a point for each `t` from 0 to 1.
 * It is walked at even steps of length, so a ribbon keeps an even speed along it.
 * `lift` gives how far forward the ribbon stands at each `t`.
 */
function trace(point: (t: number) => [number, number], z: number, lift: (t: number) => number, band: Band): Shape {
  const FINE = 4096;
  const travelled = new Float64Array(FINE + 1);
  let previous = point(0);
  for (let k = 1; k <= FINE; k++) {
    const p = point(k / FINE);
    travelled[k] = travelled[k - 1] + Math.hypot(p[0] - previous[0], p[1] - previous[1]);
    previous = p;
  }
  const length = travelled[FINE];

  const heading = new Float32Array(RINGS);
  const lifts = new Float32Array(RINGS);
  let middle = previous;
  let k = 0;
  let last = 0;
  for (let n = 0; n < RINGS; n++) {
    const target = (n / SEGMENTS) * length;
    while (k < FINE - 1 && travelled[k + 1] < target) k++;
    const t = (k + (target - travelled[k]) / (travelled[k + 1] - travelled[k])) / FINE;
    const [ax, ay] = point(t - 0.5 / FINE);
    const [bx, by] = point(t + 0.5 / FINE);
    // Each heading is kept within half a turn of the one before, so the line never spins on the spot.
    let h = Math.atan2(by - ay, bx - ax);
    if (n > 0) h -= TAU * Math.round((h - last) / TAU);
    heading[n] = last = h;
    lifts[n] = lift(t);
    if (n === SEGMENTS / 2) middle = point(t);
  }
  // Whole turns are taken off, so the middle of the line has the shortest way round to lie flat.
  const turns = TAU * Math.round(heading[SEGMENTS / 2] / TAU);
  for (let n = 0; n < RINGS; n++) heading[n] -= turns;
  return { heading, length, middle: [middle[0], middle[1], z], lift: lifts, ...band };
}

/*
 * The hoops. `x`, `y` and `z` place the centre, `r` is the radius, `hw` half
 * the width of the band and `ht` half its thickness. `light` gives a hoop
 * bars of light: where on the hoop the first one starts, how many turns they
 * make a second, and how many of them chase each other around, evenly spaced.
 * Only five show at rest, across the right two thirds of the screen, so the
 * headline has open dark beside it. The ghosts wait behind them.
 *
 * Every hoop keeps to its own depth, z ± hw, clear of all the others, so none
 * can pass through another however they bend on the way to the strips.
 */
const HOOPS: {
  x: number;
  y: number;
  z: number;
  r: number;
  hw: number;
  ht: number;
  light?: [number, number, number];
  ghost?: boolean;
}[] = [
  { x: 1.4, y: -0.6, z: 1.7, r: 3.8, hw: 0.55, ht: 0.07, light: [0.36, 0.075, 3] },
  { x: 1.0, y: 0.4, z: 0.4, r: 3.4, hw: 0.4, ht: 0.06, light: [0.82, 0.092, 2] },
  { x: 4.0, y: -0.9, z: -0.65, r: 2.5, hw: 0.5, ht: 0.06, ghost: true },
  { x: 2.6, y: 0.2, z: 3.85, r: 3.1, hw: 0.45, ht: 0.07, light: [0.1, 0.06, 3] },
  { x: 5.0, y: -0.5, z: -2.1, r: 3.6, hw: 0.8, ht: 0.08, ghost: true },
  { x: 4.5, y: -1.0, z: -3.55, r: 3.2, hw: 0.5, ht: 0.07, ghost: true },
  { x: 3.5, y: 0.2, z: -4.3, r: 2.0, hw: 0.12, ht: 0.05, ghost: true },
  { x: 2.0, y: -0.6, z: 3.0, r: 3.0, hw: 0.3, ht: 0.06, light: [0.2, 0.11, 2] },
  { x: 3.3, y: 0.0, z: 4.8, r: 3.6, hw: 0.4, ht: 0.07 },
  { x: 6.5, y: -1.5, z: -5.55, r: 4.6, hw: 0.9, ht: 0.09, ghost: true },
  { x: 4.0, y: -1.4, z: -6.65, r: 3.0, hw: 0.1, ht: 0.05, ghost: true },
  { x: 5.5, y: 0.3, z: -7.4, r: 3.6, hw: 0.45, ht: 0.07, ghost: true },
];

const hoops = () =>
  HOOPS.map(({ x, y, z, r, hw, ht, light, ghost }) =>
    arc(x, y, z, r, { hw, ht, ghost, light: light && [light[0], light[1], 1.4 / (TAU * r), 1 / light[2]] }),
  );

/*
 * The wheel. Eight flat plates make one ring, with a gap between each and
 * every other one set a little forward, so they read as separate pieces that
 * fit. Bars of light share the ring's rim, each handed from one plate to the
 * next. A hub and two fine rings stand inside it, and one more behind.
 */
const WHEEL = { x: 3.0, y: 1.5, r: 3.5, parts: 8, gap: 0.22, bars: 4, speed: 0.45, size: 0.7 };
const wheel = () => {
  const { x, y, parts, gap, bars, speed, size } = WHEEL;
  // Every radius is the wheel's own times `size`, so the whole wheel is drawn smaller about its centre.
  const r = WHEEL.r * size;
  const turn = TAU / parts;
  const ring = Array.from({ length: parts }, (_, k) =>
    arc(
      x,
      y,
      k % 2 ? 0.28 : 0,
      r,
      { hw: 0.15, ht: 0.46, light: [-k, speed, 0.42, parts / bars] },
      turn - gap / r,
      // Measured either way from the top, so no plate has more than half a turn to make when it unrolls.
      k * turn - (k > parts / 2 ? TAU : 0),
    ),
  );
  return [
    ...ring,
    arc(x, y, 0.1, 2.35 * size, { hw: 0.3, ht: 0.05, light: [0.2, -0.085, 1.4 / (TAU * 2.35 * size), 1 / 2] }),
    arc(x, y, 0.5, 0.95 * size, { hw: 0.2, ht: 0.33, light: [0.6, 0.12, 1.2 / (TAU * 0.95 * size), 1] }),
    arc(x, y, 0.2, 1.65 * size, { hw: 0.06, ht: 0.05 }),
    arc(x, y, -1.5, 5.1 * size, { hw: 0.12, ht: 0.05 }),
  ];
};

/*
 * The loop. A figure of eight lying a little off level, made of flat lanes
 * side by side like a running track, with two fine outlines of the same
 * figure standing behind it. Where the figure crosses itself one pass is
 * lifted and the other lowered, so the lanes go over and under like a road
 * at a bridge, and a bar of light can run the whole figure and never stop.
 *
 * For each lane, from one side of the track to the other: how wide it is,
 * how far forward it stands, and its bars of light, given as for a hoop.
 */
const LOOP = { x: 2.8, y: 1.7, half: 5.6, tilt: -0.14, bridge: 0.55, gap: 0, depth: 0.13 };
const LANES: { w: number; z: number; light?: [number, number, number] }[] = [
  { w: 0.26, z: 0, light: [0.1, 0.05, 3] },
  { w: 0.08, z: 0.3 },
  { w: 0.16, z: 0.1 },
  { w: 0.34, z: 0.2, light: [0.55, 0.062, 2] },
  { w: 0.08, z: 0 },
  { w: 0.22, z: 0.3, light: [0.3, 0.044, 3] },
  { w: 0.12, z: 0.1 },
  { w: 0.08, z: 0.25 },
  { w: 0.2, z: 0.05, light: [0.8, 0.07, 2] },
  { w: 0.1, z: 0.3 },
];
const ECHOES = [
  { scale: 1.24, z: -1.6, hw: 0.22 },
  { scale: 1.5, z: -3.2, hw: 0.1 },
];
const loop = () => {
  const { x, y, half, tilt, bridge, gap, depth } = LOOP;
  // The figure starts and ends at its left-hand tip, so the middle of each lane is the right-hand tip.
  const angle = (t: number) => Math.PI + TAU * t;
  const figure = (u: number) => {
    const s = Math.sin(u);
    const c = Math.cos(u);
    const k = half / (1 + s * s);
    return [k * c, k * s * c];
  };
  const cosT = Math.cos(tilt);
  const sinT = Math.sin(tilt);
  /* The figure at `scale`, moved `d` to the left of the way it runs. */
  const lane = (d: number, scale: number, z: number, band: Band) =>
    trace(
      (t) => {
        const u = angle(t);
        const [px, py] = figure(u);
        const [ax, ay] = figure(u - 1e-4);
        const [bx, by] = figure(u + 1e-4);
        const run = Math.hypot(bx - ax, by - ay);
        const lx = px * scale - ((by - ay) / run) * d;
        const ly = py * scale + ((bx - ax) / run) * d;
        return [x + lx * cosT - ly * sinT, y + lx * sinT + ly * cosT];
      },
      z,
      (t) => bridge * scale * Math.sin(angle(t)),
      band,
    );

  let d = -(LANES.reduce((sum, l) => sum + l.w, 0) + gap * (LANES.length - 1)) / 2;
  const track = LANES.map(({ w, z, light }) => {
    const shape = lane(d + w / 2, 1, z, { hw: depth, ht: w / 2 });
    d += w + gap;
    if (light) shape.light = [light[0], light[1], 1.6 / shape.length, 1 / light[2]];
    return shape;
  });
  return [...track, ...ECHOES.map(({ scale, z, hw }) => lane(0, scale, z, { hw, ht: 0.05 }))];
};

/*
 * The camera's path through the film: how far along the film, then the
 * angle it has swung round from straight in front, its height as an angle,
 * its distance, the point it looks at, its roll, and its field of view.
 * Every look opens on its own shot and then joins its film's path. Both end
 * looking below the mark, so the mark stands high with room under it for the name.
 *
 * This is the path along the road. The camera swings round to look down the
 * strips as they unroll, travels along them above the middle lane while the
 * others fall away, then swings back out in front of the last one as it
 * wraps the ring, and draws back.
 */
const ROAD = [
  [0.0, 58, 3, 12.0, 1.0, 1.4, 0.0, 0, 34],
  [0.15, 62, 10, 12.0, 1.0, 1.1, 0.4, -4, 36],
  [0.29, 89, 28, 12.5, 1.0, 0.3, 0.6, -2, 40],
  [0.5, 90, 19, 9.0, 4.0, 0.4, 0.6, 0, 42],
  [0.62, 84, 14, 8.0, 5.0, 0.6, 0.6, -2, 42],
  [0.74, 46, 12, 9.5, 2.2, 0.95, 0.6, -6, 38],
  [0.87, 20, 5, 11.0, 1.0, 1.05, 0.6, -2, 34],
  [1.0, 10, -3, 11.5, 1.0, 0.75, 0.6, 0, 32],
];

/*
 * The camera's path through the home page's film, given as above. It sweeps
 * low across the front of the hoops as they go, banking as it turns, then
 * swings up and round the last one as it wraps the ring, and draws back.
 */
const FLIGHT = [
  [0.0, 58, 3, 12.0, 1.0, 1.4, 0.0, 0, 34],
  [0.16, 40, 0, 10.0, 2.4, 0.4, 1.8, -8, 38],
  [0.32, 16, 6, 8.5, 2.2, 0.6, 1.2, -16, 42],
  [0.48, -10, 14, 9.0, 1.4, 1.2, 0.6, -18, 42],
  [0.64, -32, 16, 9.5, 1.0, 1.4, 0.5, -10, 40],
  [0.82, -18, 6, 10.5, 1.0, 1.0, 0.6, -3, 35],
  [1.0, -8, -3, 11.5, 1.0, 0.75, 0.6, 0, 32],
];

/*
 * For each look: its ribbons at rest, its opening shot, and where on the
 * screen the glow behind it sits. `fit` is how far back the camera stands
 * for a tall, narrow screen: 1 keeps the whole width of the picture in view,
 * and less lets it run off the sides. The hoops may; a figure has to be seen whole.
 *
 * A look with a `trail` plays the home page's film instead of unrolling into
 * strips. It lists the look's ribbons in the parts they play: first the hoop
 * that wraps the ring, then three that go and never come back, then the ones
 * that come back as the needle's layers, in the order they are drawn.
 * The other looks are cast the same way from the lanes their strips lie in.
 */
const LOOKS: Record<
  HeroLook,
  { shapes: () => Shape[]; shot: number[]; glow: [number, number]; fit: number; trail?: number[] }
> = {
  hoops: { shapes: hoops, shot: FLIGHT[0], glow: [0.68, 0.5], fit: 0.55, trail: [1, 3, 7, 0, 8, 2, 4, 5, 6, 9, 10, 11] },
  wheel: { shapes: wheel, shot: [0.0, 32, 6, 14.5, 0.3, 1.25, 0.0, 0, 34], glow: [0.66, 0.55], fit: 1 },
  loop: { shapes: loop, shot: [0.0, 28, 10, 15.0, 1.0, 1.0, 0.0, 0, 34], glow: [0.62, 0.55], fit: 1.15 },
};

/*
 * The parts the ribbons play in the film along the road, found from the
 * lanes their strips lie in: the ribbons are stacked in the same order as
 * strips as they are at rest, back to front, which from where the camera
 * travels is left to right. The lanes fall away from the outside in, one
 * from the left and then one from the right, so the one left is in the
 * middle of the road. `parts` lists the ribbons as a look's `trail` does:
 * the first eight to fall come back as the needle's layers, in that
 * order, and the last three never do. `falls` is each part's turn to fall,
 * and `side` the side of the road it falls to.
 */
function castRoad(shapes: Shape[]) {
  const lanes = shapes.map((_, i) => i).sort((a, b) => shapes[a].middle[2] - shapes[b].middle[2]);
  const turns: number[] = [];
  let left = 0;
  let right = lanes.length - 1;
  while (left < right) {
    turns.push(lanes[left++]);
    if (left < right) turns.push(lanes[right--]);
  }
  const lead = lanes[left];
  const layers = RIBBONS - SIDES;
  const parts = [lead, ...turns.slice(layers), ...turns.slice(0, layers)];
  const falls = parts.map((k) => turns.indexOf(k));
  const side = parts.map((k) => (lanes.indexOf(k) < left ? -1 : 1));
  return { lanes, lead, parts, falls, side };
}

/*
 * The strips run along x, side by side like the lanes of a road, in the
 * order `lanes` gives. The `lead` is the lane the film follows to the mark,
 * so it is broad enough to follow, and the road is centred on it.
 */
const STRIP_LENGTH = 46;
const STRIP_GAP = 0.2;
const LEAD_WIDTH = 0.22;
function layStrips(shapes: Shape[], lanes: number[], lead: number) {
  // A strip is as wide as its ribbon is at rest, measured whichever way the ribbon is broader, and never thick.
  const strips = shapes.map((s, i) => ({
    x: 0,
    y: 0,
    z: 0,
    hw: Math.max(i === lead ? LEAD_WIDTH : 0.09, Math.max(s.hw, s.ht) * 0.8),
    ht: Math.min(s.ht, s.hw, 0.09),
  }));
  let z = 0;
  lanes.forEach((i, rank) => {
    const strip = strips[i];
    strip.z = z + strip.hw;
    z += strip.hw * 2 + STRIP_GAP;
    strip.x = 3 + ((rank * 5) % 4) - 1.5;
    strip.y = 0.3 + (((rank * 7) % 5) - 2) * 0.16;
  });
  const centre = strips[lead].z - 0.6;
  for (const strip of strips) strip.z -= centre;
  return strips;
}
type Strip = ReturnType<typeof layStrips>[number];

/*
 * The mark: a compass needle running corner to corner through a ring, which
 * breaks to let it through. `x`, `y` and `z` place its centre and `size` is
 * the outer radius of the ring; the rest is measured in those radii.
 * `inner` is the ring's inner edge. The needle runs from lower left to upper
 * right: `tip` is how far it reaches along that line and `side` how far
 * across it, and the ring keeps `clear` of it all round. The ring stands at
 * the back. The needle is cut in two layers, the outer one `band` wide with
 * `gap` before the inner, and each stands `step` further forward than the
 * one behind it.
 */
const MARK = {
  x: 1.0,
  y: 1.4,
  z: 0.6,
  size: 1.9,
  inner: 0.722,
  tip: 1.033,
  side: 0.314,
  clear: 0.075,
  band: 0.13,
  gap: 0.02,
  back: 0.3,
  front: 0.12,
  step: 0.2,
};

/* The needle's corners, clockwise from its upper right tip, in the ring's radii. */
const NEEDLE = [
  [MARK.tip, MARK.tip],
  [MARK.side, -MARK.side],
  [-MARK.tip, -MARK.tip],
  [-MARK.side, MARK.side],
].map(([x, y]) => [x * Math.SQRT1_2, y * Math.SQRT1_2]);

/*
 * Side `s` of the needle, counted clockwise from the one that runs down from
 * its upper right tip, about the mark's centre. It is straight, so its
 * heading is the same all along it. For each cross-section: how much room
 * there is behind it before the lines from the centre out to the side's two
 * ends, which is where a layer has to stop so the sides meet without overlapping.
 */
function measureNeedleSide(s: number) {
  const [ax, ay] = NEEDLE[s];
  const [bx, by] = NEEDLE[(s + 1) % SIDES];
  const length = Math.hypot(bx - ax, by - ay);
  const tx = (bx - ax) / length;
  const ty = (by - ay) / length;
  // The sides run clockwise, so in is to the right of the way each one runs.
  const inX = ty;
  const inY = -tx;
  // How far in from (x, y) the line from the centre through (dx, dy) lies, or never if it lies the other way.
  const behind = (x: number, y: number, dx: number, dy: number) => {
    const t = (dy * x - dx * y) / (dx * inY - dy * inX);
    return t >= 0 ? t : Infinity;
  };
  const heading = new Float32Array(RINGS).fill(Math.atan2(ty, tx));
  const room = new Float32Array(RINGS);
  for (let n = 0; n < RINGS; n++) {
    const x = ax + (bx - ax) * (n / SEGMENTS);
    const y = ay + (by - ay) * (n / SEGMENTS);
    room[n] = Math.max(0, Math.min(behind(x, y, ax, ay), behind(x, y, bx, by)));
  }
  return { heading, room, length, middle: [(ax + bx) / 2, (ay + by) / 2] };
}

/*
 * The ring as one ribbon, for the last ribbon to wrap. It runs clockwise
 * along the ring's outer edge, from the break at the lower left round to the
 * same break, so its middle is in the break at the upper right. From that
 * edge it reaches in to the ring's inner edge, or to the gap round the
 * needle where that comes first, and through the breaks it has no width.
 *
 * The cross-sections are spread so one falls on every corner where the ring
 * is cut, which keeps the cuts straight and their corners sharp. Each corner
 * on the outer edge has two, a step of no length apart: one ends the ring at
 * its full depth and the other has none, so the ribbon is gone through the
 * break. `steps` is the distance from each cross-section to the next, and
 * `depth` the half depth at each.
 */
function measureRim() {
  const { x, y, size, inner, tip, side, clear, front, back } = MARK;
  // The needle grown by the gap round it is the same shape a little larger, since every side of it touches one circle.
  const touch = (tip * side) / Math.hypot(tip, side);
  const a = touch / (tip * (touch + clear));
  const b = touch / (side * (touch + clear));
  // How far out the cut reaches, `off` round the ring from the needle's line.
  const cut = (off: number) => 1 / (a * Math.cos(off) + b * Math.sin(off));
  // Where the cut meets the ring's edge at radius `r`, as an angle round the ring from the needle's line.
  const corner = (r: number) => Math.atan2(b, a) - Math.acos(1 / (r * Math.hypot(a, b)));
  const outerCorner = corner(1);
  const innerCorner = corner(inner);

  // Half the ring, from one break to the other, in stretches that each end on a corner: half the break,
  // the step of no length, the cut, the ring, the cut, the step of no length, and half the next break.
  const stretches = [outerCorner, 0, innerCorner - outerCorner, Math.PI - 2 * innerCorner, innerCorner - outerCorner, 0, outerCorner];
  const solid = [false, true, true, true, true, false, false];
  const half = SEGMENTS / 2;
  const counts = stretches.map((s) => (s ? Math.max(1, Math.round((s / Math.PI) * (half - 2))) : 1));
  counts[3] += half - counts.reduce((sum, c) => sum + c, 0);

  const heading = new Float32Array(RINGS);
  const inward = new Float32Array(RINGS);
  const depth = new Float32Array(RINGS);
  const steps = new Float32Array(SEGMENTS);
  let n = 0;
  let turned = 0;
  // `turn` is how far round from the start, clockwise.
  const place = (turn: number, full: boolean) => {
    const off = Math.min(turn % Math.PI, Math.PI - (turn % Math.PI));
    heading[n] = Math.PI * 0.75 - turn;
    inward[n] = (1 - Math.min(1, Math.max(inner, cut(off)))) * size;
    depth[n] = full ? (front + back) / 2 : 0;
  };
  place(0, false);
  for (let h = 0; h < 2; h++) {
    stretches.forEach((stretch, k) => {
      for (let c = 1; c <= counts[k]; c++) {
        // A step of no length is kept just above nothing, since steps are blended by their logs.
        steps[n] = Math.max(1e-6, 2 * size * Math.sin(stretch / counts[k] / 2));
        n++;
        place(turned + (stretch * c) / counts[k], solid[k]);
      }
      turned += stretch;
    });
  }
  return {
    heading,
    inward,
    depth,
    steps,
    middle: [x + size * Math.SQRT1_2, y + size * Math.SQRT1_2] as const,
    z: MARK.z + (front - back) / 2,
  };
}

/*
 * Lays a centre line out from its middle, a step at a time along its
 * headings. The middle must already be in `x` and `y`. `step` is the length
 * of every step, or of each, from one cross-section to the next.
 */
function walk(heading: ArrayLike<number>, step: number | ArrayLike<number>, x: Float32Array, y: Float32Array) {
  const middle = SEGMENTS / 2;
  for (let n = middle + 1; n < RINGS; n++) {
    const h = (heading[n - 1] + heading[n]) / 2;
    const s = typeof step === "number" ? step : step[n - 1];
    x[n] = x[n - 1] + Math.cos(h) * s;
    y[n] = y[n - 1] + Math.sin(h) * s;
  }
  for (let n = middle - 1; n >= 0; n--) {
    const h = (heading[n + 1] + heading[n]) / 2;
    const s = typeof step === "number" ? step : step[n];
    x[n] = x[n + 1] - Math.cos(h) * s;
    y[n] = y[n + 1] - Math.sin(h) * s;
  }
}

/* A value from one of a ribbon's lists of cross-sections, `f` of the way along it. */
function sample(values: ArrayLike<number>, f: number) {
  const x = Math.min(SEGMENTS, Math.max(0, f * SEGMENTS));
  const k = Math.min(SEGMENTS - 1, Math.floor(x));
  return values[k] + (values[k + 1] - values[k]) * (x - k);
}

/* Everything about a ribbon that does not change from frame to frame. */
type Ribbon = {
  rest: Shape;
  strip: Strip;
  needleMiddle: [number, number, number];
  /* Natural logs, so a ribbon's length changes by even proportions as it moves between shapes. */
  logLength: [number, number, number];
  needleHeading: Float32Array;
  needleOuter: Float32Array;
  needleInner: Float32Array;
  /* How much room each cross-section of the needle has to spare (none or less where the layer has run out), and the layer's half depth. */
  needleSpare: Float32Array;
  needleHalfDepth: number;
  /* Its own delay, so the ribbons unroll one after another. */
  delay: number;
};

/*
 * A ribbon's place in `shapes` is the part it plays in the mark. `ids` gives
 * each its place in the look instead, which sets the order they unroll in.
 * The first four are never part of the needle, since one wraps the ring and
 * the others never come back, so the needle's layers start with the fifth.
 */
function describeRibbons(shapes: Shape[], strips: Strip[], ids: number[]): Ribbon[] {
  const sides = Array.from({ length: SIDES }, (_, s) => measureNeedleSide(s));
  return shapes.map((rest, i) => {
    const strip = strips[i];
    const side = sides[i % SIDES];
    const layer = Math.max(0, Math.floor(i / SIDES) - 1);
    const last = layer === LAYERS - 2;
    const offset = layer * (MARK.band + MARK.gap);
    const front = MARK.front + (layer + 1) * MARK.step;

    const needleOuter = new Float32Array(RINGS);
    const needleInner = new Float32Array(RINGS);
    const needleSpare = new Float32Array(RINGS);
    for (let n = 0; n < RINGS; n++) {
      const room = side.room[n];
      const fits = room > offset + 1e-3;
      // The innermost layer runs all the way in, so the needle has no hole at its centre.
      const inner = !fits ? offset : last ? room : Math.min(offset + MARK.band, room);
      needleOuter[n] = -offset * MARK.size;
      needleInner[n] = inner * MARK.size;
      needleSpare[n] = room - offset;
    }

    const [mx, my] = side.middle;
    return {
      rest,
      strip,
      needleMiddle: [MARK.x + mx * MARK.size, MARK.y + my * MARK.size, MARK.z + (front - MARK.back) / 2],
      logLength: [Math.log(rest.length), Math.log(STRIP_LENGTH), Math.log(side.length * MARK.size)],
      needleHeading: side.heading,
      needleOuter,
      needleInner,
      needleSpare,
      needleHalfDepth: (front + MARK.back) / 2,
      delay: ((ids[i] * 7) % RIBBONS) / RIBBONS,
    };
  });
}

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const ease = (x: number) => {
  const t = clamp01(x);
  return t * t * t * (t * (t * 6 - 15) + 10);
};

/*
 * The home page's film. The hoops go one at a time, front to back, each
 * reeled in along itself: `go` is when the first starts, `goEach` the time
 * between one and the next and `goFor` how long each takes. The last hoop
 * wraps the ring during `wrap`, from its middle out to its ends, which `lag`
 * holds back. Then the needle's layers draw themselves in, one after
 * another, from `grow`. Going home the mark comes apart first and the hoops
 * reel back out after it.
 */
const TRAIL = {
  go: 0.06,
  goEach: 0.09,
  goFor: 0.15,
  wrap: [0.42, 0.8],
  lag: 0.5,
  grow: 0.62,
  growEach: 0.022,
  growFor: 0.14,
};

/*
 * The film along the road, with its times given as for the home page's. The
 * ribbons unroll into strips during `unroll`, one after another: `stagger`
 * is how much of that time the last one waits. Once they all have, the lanes
 * fall away one at a time, and the road has dark under it from `dark`. The
 * last lane is followed alone for a moment before it wraps the ring.
 *
 * A lane falls like a ribbon let go at the near end: the fall runs along it
 * away from the camera, and `wave` is how much of the lane's time the far
 * end waits, counted from `near` of the way along it, which is as much as the
 * camera sees. Each part of it drops by `drop`, gathering speed, and as it
 * goes drifts `drift` out to its own side of the road and turns over by
 * `roll`, its outer edge first. From `thin` of the way down it narrows to
 * nothing, so it is gone before it stops. Going home the lanes rise back as
 * they bend into the look.
 */
const TRAVEL = {
  unroll: [0.04, 0.28],
  stagger: 0.42,
  go: 0.28,
  goEach: 0.022,
  goFor: 0.18,
  wave: 0.35,
  near: 0.25,
  drop: 16,
  drift: 5,
  roll: 1.9,
  thin: 0.6,
  dark: [0.2, 0.3],
  wrap: [0.59, 0.87],
  lag: 0.5,
  grow: 0.71,
  growEach: 0.017,
  growFor: 0.11,
};

/* A smooth curve through the camera's stops, so it never halts at one. */
function follow(keys: number[][], p: number, out: number[]) {
  let k = 0;
  while (k < keys.length - 2 && p > keys[k + 1][0]) k++;
  const a = keys[k];
  const b = keys[k + 1];
  const before = keys[Math.max(0, k - 1)];
  const after = keys[Math.min(keys.length - 1, k + 2)];
  const span = b[0] - a[0];
  const t = clamp01((p - a[0]) / span);
  const t2 = t * t;
  const t3 = t2 * t;
  for (let c = 1; c < a.length; c++) {
    const inSlope = ((b[c] - before[c]) / (b[0] - before[0])) * span;
    const outSlope = ((after[c] - a[c]) / (after[0] - a[0])) * span;
    out[c - 1] =
      (2 * t3 - 3 * t2 + 1) * a[c] + (t3 - 2 * t2 + t) * inSlope + (3 * t2 - 2 * t3) * b[c] + (t3 - t2) * outSlope;
  }
}

/* The backdrop sits at the very back, so it is drawn after the ribbons and only where none of them is in front of it. */
const BACKDROP_VERTEX = `#version 300 es
in vec2 aCorner;
out vec2 vAt;
void main() {
  vAt = aCorner * 0.5 + 0.5;
  gl_Position = vec4(aCorner, 1.0, 1.0);
}`;

/* Night, lifted by one soft glow in the accent, under a sparse grid of dots and a little grain. */
const BACKDROP_FRAGMENT = `#version 300 es
precision highp float;
in vec2 vAt;
uniform vec2 uSize;
uniform vec3 uGlow;
uniform vec3 uAccent;
uniform vec3 uAccentLight;
out vec4 outColor;
float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
void main() {
  vec2 from = (vAt - uGlow.xy) * vec2(uSize.x / uSize.y, 1.0);
  float glow = exp(-dot(from, from) * 2.6) * uGlow.z;
  vec3 color = mix(vec3(0.016, 0.043, 0.094), vec3(0.027, 0.075, 0.176), vAt.x * 0.6 + (1.0 - vAt.y) * 0.25);
  color += mix(vec3(0.016, 0.043, 0.094), uAccent, 0.4) * glow;
  float unit = max(1.0, uSize.y / 900.0);
  vec2 cell = mod(gl_FragCoord.xy, 40.0 * unit) - 1.5 * unit;
  color += uAccentLight * 0.1 * (1.0 - smoothstep(0.6 * unit, 1.6 * unit, length(cell)));
  color += (hash(gl_FragCoord.xy) - 0.5) * 0.014;
  outColor = vec4(color, 1.0);
}`;

const RIBBON_VERTEX = `#version 300 es
layout(location = 0) in vec3 aPosition;
layout(location = 1) in vec3 aNormal;
layout(location = 2) in float aEdge;
layout(location = 3) in vec2 aAlong;
uniform mat4 uCamera;
uniform vec4 uBars[${RIBBONS * 3}];
uniform vec3 uMix[${RIBBONS}];
uniform float uTone[${RIBBONS}];
out vec3 vPosition;
out vec3 vNormal;
out float vEdge;
out float vAlong;
flat out vec4 vBarHoop;
flat out vec4 vBarStrip;
flat out vec4 vBarMark;
flat out vec3 vGain;
flat out float vMark;
flat out float vTone;
flat out float vFacet;
void main() {
  int ribbon = int(aAlong.y + 0.5);
  vec3 mixed = uMix[ribbon];
  vPosition = aPosition;
  vNormal = aNormal;
  vEdge = aEdge;
  vAlong = aAlong.x;
  vBarHoop = uBars[ribbon];
  vBarStrip = uBars[ribbon + ${RIBBONS}];
  vBarMark = uBars[ribbon + ${RIBBONS * 2}];
  // A bar shows only while its ribbon is close to the arrangement it belongs to, so the three never smear together.
  vGain = mixed * mixed * mixed * mixed;
  vMark = mixed.z;
  // Loose ribbons each have their own shade. In the mark the layers lighten from the ring to the needle's centre,
  // and neighbouring sides differ a little, like the facets of a cut stone.
  vTone = uTone[ribbon];
  vFacet = float(ribbon / ${SIDES}) * 0.085 + (ribbon % 2 == 0 ? 0.03 : -0.03);
  gl_Position = uCamera * vec4(aPosition, 1.0);
}`;

/*
 * A matt surface. The brightness of each point picks a colour from night up
 * to the accent: the dark end stays night, and the bright end is the button
 * colour and its lighter shade. The bar of light is a white line along one
 * edge, and casts no light on the faces around it.
 */
const RIBBON_FRAGMENT = `#version 300 es
precision highp float;
in vec3 vPosition;
in vec3 vNormal;
in float vEdge;
in float vAlong;
flat in vec4 vBarHoop;
flat in vec4 vBarStrip;
flat in vec4 vBarMark;
flat in vec3 vGain;
flat in float vMark;
flat in float vTone;
flat in float vFacet;
uniform vec3 uEye;
uniform vec3 uKey;
uniform vec3 uHaze;
uniform vec2 uFade;
uniform float uGround;
uniform float uSink;
uniform vec3 uAccent;
uniform vec3 uAccentLight;
out vec4 outColor;

vec3 blues(float t) {
  vec3 c = mix(vec3(0.020, 0.055, 0.118), vec3(0.043, 0.122, 0.314), smoothstep(0.0, 0.3, t));
  vec3 mid = mix(vec3(0.043, 0.122, 0.314), uAccent, 0.62);
  c = mix(c, mid, smoothstep(0.3, 0.58, t));
  c = mix(c, uAccent, smoothstep(0.58, 0.8, t));
  return mix(c, uAccentLight, smoothstep(0.8, 1.1, t));
}

/* A bar is given as centre, half length, repeat, strength. */
float bar(vec4 b) {
  float d = vAlong - b.x;
  d -= b.z * floor(d / b.z + 0.5);
  return b.w * (1.0 - smoothstep(0.5, 1.0, abs(d) / b.y));
}

float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }

void main() {
  vec3 toEye = uEye - vPosition;
  float range = length(toEye);
  vec3 view = toEye / range;
  vec3 normal = normalize(vNormal);
  if (dot(normal, view) < 0.0) normal = -normal;

  float lit = max(dot(normal, normalize(uKey - vPosition)), 0.0);
  float sky = 0.5 + 0.5 * normal.y;
  float rim = pow(1.0 - max(dot(normal, view), 0.0), 3.0);
  // Loose ribbons are dim and sink into the dark at their feet. The mark is brighter, and lit evenly from top to bottom.
  float ground = mix(1.0, smoothstep(-2.8, 3.0, vPosition.y), uGround);
  float loose = (0.05 + 0.6 * lit + 0.1 * sky + 0.14 * rim) * vTone * ground;
  float cut = 0.3 + 0.58 * lit + 0.1 * rim + vFacet;
  vec3 color = blues(mix(loose, cut, vMark));

  float glow = vGain.x * bar(vBarHoop) + vGain.y * bar(vBarStrip) + vGain.z * bar(vBarMark);
  float core = 1.0 - smoothstep(0.026, 0.026 + max(fwidth(vEdge) * 1.5, 0.008), vEdge);
  vec3 shine = glow * core * vec3(1.5) * ground * ground;

  float haze = 1.0 - exp(-max(range - uFade.x, 0.0) * uFade.y);
  // Along the road, a lane that falls away sinks into the dark under it.
  haze = max(haze, uSink * (1.0 - smoothstep(-14.0, -4.0, vPosition.y)));
  color = mix(color + shine, uHaze, haze);
  color += (hash(gl_FragCoord.xy) - 0.5) * 0.014;
  outColor = vec4(color, 1.0);
}`;

/* Soft discs that always face the camera: the bloom around each bar of light, and the dust in the air. */
const SPRITE_VERTEX = `#version 300 es
layout(location = 0) in vec2 aCorner;
layout(location = 1) in vec4 aCentre;
layout(location = 2) in vec4 aColor;
uniform mat4 uView;
uniform mat4 uLens;
out vec2 vAt;
out vec4 vColor;
void main() {
  vec4 p = uView * vec4(aCentre.xyz, 1.0);
  // Each disc is brought forward by its own radius, so the surface its light sits on does not cut it in two.
  p.xyz += vec3(aCorner, 1.0) * aCentre.w;
  vAt = aCorner;
  vColor = aColor;
  gl_Position = uLens * p;
}`;

const SPRITE_FRAGMENT = `#version 300 es
precision highp float;
in vec2 vAt;
in vec4 vColor;
out vec4 outColor;
void main() {
  float d = dot(vAt, vAt);
  float soft = max(exp(-d * vColor.a) - exp(-vColor.a), 0.0);
  outColor = vec4(vColor.rgb * soft, 1.0);
}`;

const MAX_SPRITES = 2048;
const SPRITE = 8;
const DUST = 70;

function compile(gl: WebGL2RenderingContext, vertex: string, fragment: string) {
  const program = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.warn("Hero picture: shader failed to build.", gl.getProgramInfoLog(program));
    gl.deleteProgram(program);
    return null;
  }
  return program;
}

/**
 * Sets the picture up on `canvas`, in the given look. `lite` is for a slow device: the bloom is thinner, but
 * edges are smoothed all the same. Returns null where WebGL 2 is not available, so the caller can show a still instead.
 */
export function createHeroScene(canvas: HTMLCanvasElement, look: HeroLook = "hoops", lite = false): HeroScene | null {
  const gl = canvas.getContext("webgl2", {
    antialias: true,
    alpha: false,
    powerPreference: lite ? "default" : "high-performance",
  });
  if (!gl) return null;

  const backdrop = compile(gl, BACKDROP_VERTEX, BACKDROP_FRAGMENT);
  const ribbon = compile(gl, RIBBON_VERTEX, RIBBON_FRAGMENT);
  const sprite = compile(gl, SPRITE_VERTEX, SPRITE_FRAGMENT);
  if (!backdrop || !ribbon || !sprite) return null;

  const uniforms = <T extends string>(program: WebGLProgram, names: T[]) =>
    Object.fromEntries(names.map((n) => [n, gl.getUniformLocation(program, n)])) as Record<T, WebGLUniformLocation | null>;
  const backdropAt = uniforms(backdrop, ["uSize", "uGlow", "uAccent", "uAccentLight"]);
  const ribbonAt = uniforms(ribbon, [
    "uCamera",
    "uBars",
    "uMix",
    "uTone",
    "uEye",
    "uKey",
    "uHaze",
    "uFade",
    "uGround",
    "uSink",
    "uAccent",
    "uAccentLight",
  ]);
  const spriteAt = uniforms(sprite, ["uView", "uLens"]);

  /* The bright end of the ribbons. Night stays night; these two follow the button colour and the light shade used on navy. */
  const accent: [number, number, number] = [194 / 255, 65 / 255, 58 / 255];
  const accentLight: [number, number, number] = [1, 139 / 255, 132 / 255];
  const readAccent = (name: string, into: [number, number, number]) => {
    const raw = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
    const match = /^#([0-9a-f]{6})$/i.exec(raw);
    if (!match) return;
    const bits = parseInt(match[1], 16);
    into[0] = ((bits >> 16) & 255) / 255;
    into[1] = ((bits >> 8) & 255) / 255;
    into[2] = (bits & 255) / 255;
  };
  const syncAccent = () => {
    readAccent("--color-blue", accent);
    readAccent("--color-sky", accentLight);
  };
  syncAccent();

  const { shapes, shot: opening, glow, fit, trail } = LOOKS[look];
  const all = shapes();
  const road = castRoad(all);
  const strips = layStrips(all, road.lanes, road.lead);
  // A ribbon's place in the list is the part it plays in the mark, so the shader shades it right.
  const parts = trail ?? road.parts;
  // Along the road a ribbon is still known by its place in the look, so the look is the same whichever parts its ribbons play.
  const ids = trail ? parts.map((_, i) => i) : parts;
  const ribbons = describeRibbons(
    parts.map((k) => all[k]),
    parts.map((k) => strips[k]),
    ids,
  );
  const path = [opening, ...(trail ? FLIGHT : ROAD).slice(1)];
  const vertexCount = RIBBONS * RIBBON_VERTS;

  /* Loose ribbons each have their own shade, which never changes. */
  gl.useProgram(ribbon);
  gl.uniform1fv(
    ribbonAt.uTone,
    ids.map((id) => 0.82 + 0.26 * ((id * 0.618) % 1)),
  );

  /* What never changes: how far along its ribbon each vertex is, and which ribbon that is. */
  const fixed = new Float32Array(vertexCount * 2);
  const indices = new Uint16Array(RIBBONS * (SEGMENTS * 4 * 6 + 12));
  let at = 0;
  for (let i = 0; i < RIBBONS; i++) {
    const base = i * RIBBON_VERTS;
    for (let n = 0; n < RINGS; n++) {
      for (let v = 0; v < RING_VERTS; v++) {
        fixed[(base + n * RING_VERTS + v) * 2] = n / SEGMENTS;
        fixed[(base + n * RING_VERTS + v) * 2 + 1] = i;
      }
      if (n === SEGMENTS) continue;
      for (let face = 0; face < 4; face++) {
        const a = base + n * RING_VERTS + face * 2;
        const b = a + RING_VERTS;
        indices.set([a, a + 1, b, a + 1, b + 1, b], at);
        at += 6;
      }
    }
    const caps = base + RINGS * RING_VERTS;
    for (let end = 0; end < 2; end++) {
      const c = caps + end * 4;
      for (let v = 0; v < 4; v++) {
        fixed[(c + v) * 2] = end;
        fixed[(c + v) * 2 + 1] = i;
      }
      indices.set([c, c + 1, c + 2, c + 1, c + 3, c + 2], at);
      at += 6;
    }
  }

  const shape = new Float32Array(vertexCount * DYNAMIC);
  /* The lit edge of every cross-section, kept so the bloom can be placed along it. */
  const edges = new Float32Array(RIBBONS * RINGS * 3);
  const mix = new Float32Array(RIBBONS * 3);

  const ribbonArray = gl.createVertexArray();
  gl.bindVertexArray(ribbonArray);
  const shapeBuffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, shapeBuffer);
  gl.bufferData(gl.ARRAY_BUFFER, shape.byteLength, gl.DYNAMIC_DRAW);
  const stride = DYNAMIC * 4;
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 3, gl.FLOAT, false, stride, 0);
  gl.enableVertexAttribArray(1);
  gl.vertexAttribPointer(1, 3, gl.FLOAT, false, stride, 12);
  gl.enableVertexAttribArray(2);
  gl.vertexAttribPointer(2, 1, gl.FLOAT, false, stride, 24);
  const fixedBuffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, fixedBuffer);
  gl.bufferData(gl.ARRAY_BUFFER, fixed, gl.STATIC_DRAW);
  gl.enableVertexAttribArray(3);
  gl.vertexAttribPointer(3, 2, gl.FLOAT, false, 0, 0);
  const indexBuffer = gl.createBuffer();
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indexBuffer);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW);

  const corners = new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]);
  const cornerBuffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, cornerBuffer);
  gl.bufferData(gl.ARRAY_BUFFER, corners, gl.STATIC_DRAW);

  const backdropArray = gl.createVertexArray();
  gl.bindVertexArray(backdropArray);
  const backdropCorner = gl.getAttribLocation(backdrop, "aCorner");
  gl.enableVertexAttribArray(backdropCorner);
  gl.vertexAttribPointer(backdropCorner, 2, gl.FLOAT, false, 0, 0);

  const sprites = new Float32Array(MAX_SPRITES * SPRITE);
  const spriteArray = gl.createVertexArray();
  gl.bindVertexArray(spriteArray);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const spriteBuffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, spriteBuffer);
  gl.bufferData(gl.ARRAY_BUFFER, sprites.byteLength, gl.DYNAMIC_DRAW);
  gl.enableVertexAttribArray(1);
  gl.vertexAttribPointer(1, 4, gl.FLOAT, false, SPRITE * 4, 0);
  gl.vertexAttribDivisor(1, 1);
  gl.enableVertexAttribArray(2);
  gl.vertexAttribPointer(2, 4, gl.FLOAT, false, SPRITE * 4, 16);
  gl.vertexAttribDivisor(2, 1);
  gl.bindVertexArray(null);

  /* Dust: a fixed scatter of motes around the ribbons, each with its own size, brightness and drift. */
  const dust = new Float32Array(DUST * 6);
  let seed = 7;
  const random = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  for (let d = 0; d < DUST; d++) {
    dust.set([random() * 22 - 9, random() * 9 - 3, random() * 18 - 9, 0.012 + random() * 0.03, 0.15 + random() * 0.5, random() * TAU], d * 6);
  }

  /*
   * A ribbon as it is to be drawn: for each cross-section, its heading, centre, reach out and in from the centre,
   * half depth, and depth. And how far it is turned about its own centre line, which is not at all unless it is falling.
   */
  const heading = new Float32Array(RINGS);
  const lineX = new Float32Array(RINGS);
  const lineY = new Float32Array(RINGS);
  const outerAt = new Float32Array(RINGS);
  const innerAt = new Float32Array(RINGS);
  const depthAt = new Float32Array(RINGS);
  const levelAt = new Float32Array(RINGS);
  const turnAt = new Float32Array(RINGS);

  /* Writes ribbon `i`'s vertices from the lists above, and keeps its lit edge for the bloom. */
  function lay(i: number) {
    let o = i * RIBBON_VERTS * DYNAMIC;
    const put = (x: number, y: number, pz: number, nx: number, ny: number, nz: number, edge: number) => {
      shape[o] = x;
      shape[o + 1] = y;
      shape[o + 2] = pz;
      shape[o + 3] = nx;
      shape[o + 4] = ny;
      shape[o + 5] = nz;
      shape[o + 6] = edge;
      o += DYNAMIC;
    };

    for (let n = 0; n < RINGS; n++) {
      const tx = Math.cos(heading[n]);
      const ty = Math.sin(heading[n]);
      // "Out" is to the left of the direction of travel: the outside of a hoop, the top of a strip, the outside of the mark.
      // "Up" is towards +z. A ribbon that is turned about its centre line has both turned with it.
      const turn = turnAt[n];
      const ct = turn ? Math.cos(turn) : 1;
      const st = turn ? Math.sin(turn) : 0;
      const outX = -ty * ct;
      const outY = tx * ct;
      const outZ = st;
      const upX = ty * st;
      const upY = -tx * st;
      const upZ = ct;
      const outer = outerAt[n];
      const inner = innerAt[n];
      const hw = depthAt[n];
      const z = levelAt[n];
      // The four corners: the outer edge at the back and at the front, which is the lit one, then the inner edge.
      const ax = lineX[n] + outX * outer - upX * hw;
      const ay = lineY[n] + outY * outer - upY * hw;
      const az = z + outZ * outer - upZ * hw;
      const bx = lineX[n] + outX * outer + upX * hw;
      const by = lineY[n] + outY * outer + upY * hw;
      const bz = z + outZ * outer + upZ * hw;
      const cx = lineX[n] - outX * inner + upX * hw;
      const cy = lineY[n] - outY * inner + upY * hw;
      const cz = z - outZ * inner + upZ * hw;
      const dx = lineX[n] - outX * inner - upX * hw;
      const dy = lineY[n] - outY * inner - upY * hw;
      const dz = z - outZ * inner - upZ * hw;
      const across = outer + inner;

      put(ax, ay, az, outX, outY, outZ, hw * 2);
      put(bx, by, bz, outX, outY, outZ, 0);
      put(bx, by, bz, upX, upY, upZ, 0);
      put(cx, cy, cz, upX, upY, upZ, across);
      put(cx, cy, cz, -outX, -outY, -outZ, FAR_FROM_EDGE);
      put(dx, dy, dz, -outX, -outY, -outZ, FAR_FROM_EDGE);
      put(dx, dy, dz, -upX, -upY, -upZ, FAR_FROM_EDGE);
      put(ax, ay, az, -upX, -upY, -upZ, FAR_FROM_EDGE);

      const e = (i * RINGS + n) * 3;
      edges[e] = bx;
      edges[e + 1] = by;
      edges[e + 2] = bz;

      if (n === 0 || n === SEGMENTS) {
        const facing = n === 0 ? -1 : 1;
        const cap = (i * RIBBON_VERTS + RINGS * RING_VERTS + (n === 0 ? 0 : 4)) * DYNAMIC;
        const ring = o;
        o = cap;
        put(ax, ay, az, tx * facing, ty * facing, 0, FAR_FROM_EDGE);
        put(bx, by, bz, tx * facing, ty * facing, 0, FAR_FROM_EDGE);
        put(dx, dy, dz, tx * facing, ty * facing, 0, FAR_FROM_EDGE);
        put(cx, cy, cz, tx * facing, ty * facing, 0, FAR_FROM_EDGE);
        o = ring;
      }
    }
  }

  /*
   * Every ribbon's centre line at rest and, for the needle's layers, in the
   * needle, so a ribbon can be drawn only part of the way along. And the ring
   * the last ribbon wraps.
   */
  const restX = ribbons.map(() => new Float32Array(RINGS));
  const restY = ribbons.map(() => new Float32Array(RINGS));
  const needleX = ribbons.map(() => new Float32Array(RINGS));
  const needleY = ribbons.map(() => new Float32Array(RINGS));
  ribbons.forEach((r, i) => {
    restX[i][SEGMENTS / 2] = r.rest.middle[0];
    restY[i][SEGMENTS / 2] = r.rest.middle[1];
    walk(r.rest.heading, r.rest.length / SEGMENTS, restX[i], restY[i]);
    needleX[i][SEGMENTS / 2] = r.needleMiddle[0];
    needleY[i][SEGMENTS / 2] = r.needleMiddle[1];
    walk(r.needleHeading, Math.exp(r.logLength[2]) / SEGMENTS, needleX[i], needleY[i]);
  });
  const rim = measureRim();
  // Each ribbon's turn to go. The first ribbon is the one that stays. The hoops that show go front to back, and the lanes as they were cast.
  const goes = trail ? new Array<number>(RIBBONS).fill(-1) : road.falls;
  if (trail) {
    ribbons
      .map((r, i) => ({ i, z: r.rest.middle[2], shown: !r.rest.ghost && i > 0 }))
      .filter((r) => r.shown)
      .sort((a, b) => b.z - a.z)
      .forEach((r, order) => (goes[r.i] = order));
  }
  /* Where each ribbon's drawn part starts along its whole length, and how much of the length it is, so its bars of light stay put on it. */
  const drawnFrom = new Float32Array(RIBBONS);
  const drawnSpan = new Float32Array(RIBBONS).fill(1);
  const weight = new Float32Array(RINGS);
  const steps = new Float32Array(SEGMENTS);
  const fellAt = new Float32Array(RINGS);
  const slidAt = new Float32Array(RINGS);

  /*
   * Fills the lists above with ribbon `i` loose: `toStrip` of the way from its shape at rest to its strip, with
   * its depth and width `together` of the way there. Its middle is placed, and its centre line is left to be
   * walked out. Returns the distance from one cross-section to the next.
   */
  function loosen(i: number, toStrip: number, together: number) {
    const r = ribbons[i];
    const { rest, strip } = r;
    const atRest = 1 - toStrip;
    for (let n = 0; n < RINGS; n++) heading[n] = atRest * rest.heading[n];
    lineX[SEGMENTS / 2] = atRest * rest.middle[0] + toStrip * strip.x;
    lineY[SEGMENTS / 2] = atRest * rest.middle[1] + toStrip * strip.y;
    const level = rest.middle[2] + (strip.z - rest.middle[2]) * together;
    // A ghost is no wider than its own unrolling, so it never shows as a hoop.
    const grown = rest.ghost ? Math.min(together, toStrip) : together;
    const thickness = (rest.ghost ? 0 : rest.ht * (1 - together)) + strip.ht * grown;
    const width = (rest.ghost ? 0 : rest.hw * (1 - together)) + strip.hw * grown;
    for (let n = 0; n < RINGS; n++) {
      outerAt[n] = innerAt[n] = thickness;
      depthAt[n] = width;
      levelAt[n] = rest.lift ? level + atRest * rest.lift[n] : level;
    }
    drawnFrom[i] = 0;
    drawnSpan[i] = 1;
    return Math.exp(atRest * r.logLength[0] + toStrip * r.logLength[1]) / SEGMENTS;
  }

  /*
   * Lets the ribbon the lists above hold fall away, `fallen` of the way, to the `side` of the road it is on.
   * `step` is the distance between its cross-sections. Going home, `keep` is how much of the fall still stands.
   */
  function letFall(fallen: number, keep: number, side: number, step: number) {
    const { wave, near, drop, drift, roll, thin } = TRAVEL;
    for (let n = 0; n < RINGS; n++) {
      const along = clamp01((n / SEGMENTS - near) / (1 - near));
      const part = clamp01(fallen * (1 + wave) - wave * along);
      fellAt[n] = part * part * keep;
      slidAt[n] = part * (2 - part) * keep;
      const narrow = clamp01((part - thin) / (1 - thin));
      weight[n] = 1 - narrow * narrow * (3 - 2 * narrow) * keep;
    }
    for (let n = 0; n < RINGS; n++) {
      const before = Math.max(0, n - 1);
      const after = Math.min(SEGMENTS, n + 1);
      // The part that has fallen further hangs below the part that has not, so the line tips between them.
      const tip = (drop * (fellAt[after] - fellAt[before])) / ((after - before) * step);
      heading[n] = Math.atan2(Math.sin(heading[n]) - tip, Math.cos(heading[n]));
      lineY[n] -= drop * fellAt[n];
      levelAt[n] += side * drift * slidAt[n];
      turnAt[n] = side * roll * slidAt[n];
      outerAt[n] *= weight[n];
      innerAt[n] *= weight[n];
      depthAt[n] *= weight[n];
    }
  }

  /* Draws ribbon `i` at rest, only from `from` to `to` of the way along it, thinning out as it gets short. */
  function layRest(i: number, from: number, to: number) {
    const { rest } = ribbons[i];
    const span = to - from;
    for (let n = 0; n < RINGS; n++) heading[n] = sample(rest.heading, from + (span * n) / SEGMENTS);
    lineX[SEGMENTS / 2] = sample(restX[i], from + span / 2);
    lineY[SEGMENTS / 2] = sample(restY[i], from + span / 2);
    walk(heading, (rest.length * span) / SEGMENTS, lineX, lineY);
    const thin = rest.ghost ? 0 : clamp01(span * 10);
    for (let n = 0; n < RINGS; n++) {
      outerAt[n] = innerAt[n] = rest.ht * thin;
      depthAt[n] = rest.hw * thin;
      levelAt[n] = rest.middle[2] + (rest.lift ? sample(rest.lift, from + (span * n) / SEGMENTS) : 0);
    }
    mix.set([1, 0, 0], i * 3);
    drawnFrom[i] = from;
    drawnSpan[i] = span;
    lay(i);
  }

  /* Draws ribbon `i` as its layer of the needle, only the first `to` of the way along it. */
  function layNeedle(i: number, to: number) {
    const r = ribbons[i];
    for (let n = 0; n < RINGS; n++) heading[n] = sample(r.needleHeading, (to * n) / SEGMENTS);
    lineX[SEGMENTS / 2] = sample(needleX[i], to / 2);
    lineY[SEGMENTS / 2] = sample(needleY[i], to / 2);
    walk(heading, (Math.exp(r.logLength[2]) * to) / SEGMENTS, lineX, lineY);
    for (let n = 0; n < RINGS; n++) {
      const f = (to * n) / SEGMENTS;
      outerAt[n] = sample(r.needleOuter, f);
      innerAt[n] = sample(r.needleInner, f);
      depthAt[n] = r.needleHalfDepth * ease(sample(r.needleSpare, f) / 0.004);
      levelAt[n] = r.needleMiddle[2];
    }
    mix.set([0, 0, 1], i * 3);
    drawnFrom[i] = 0;
    drawnSpan[i] = to;
    lay(i);
  }

  /*
   * Bends the first ribbon round into the mark's ring, `wrap` of the way, from its middle out to its ends, which
   * `lag` holds back. The lists above hold it loose, with `step` between its cross-sections and its centre line
   * not yet walked out. Returns how far its middle has gone.
   */
  function wrapRim(wrap: number, lag: number, step: number) {
    for (let n = 0; n < RINGS; n++) {
      const off = Math.abs(n / SEGMENTS - 0.5) * 2;
      weight[n] = ease((wrap - lag * off) / (1 - lag));
      heading[n] += (rim.heading[n] - heading[n]) * weight[n];
    }
    const fromStep = Math.log(step);
    for (let n = 0; n < SEGMENTS; n++) {
      steps[n] = Math.exp(fromStep + (Math.log(rim.steps[n]) - fromStep) * (weight[n] + weight[n + 1]) * 0.5);
    }
    const middle = SEGMENTS / 2;
    const w = weight[middle];
    lineX[middle] += (rim.middle[0] - lineX[middle]) * w;
    lineY[middle] += (rim.middle[1] - lineY[middle]) * w;
    walk(heading, steps, lineX, lineY);
    for (let n = 0; n < RINGS; n++) {
      const k = weight[n];
      outerAt[n] *= 1 - k;
      innerAt[n] += (rim.inward[n] - innerAt[n]) * k;
      depthAt[n] += (rim.depth[n] - depthAt[n]) * k;
      levelAt[n] += (rim.z - levelAt[n]) * k;
    }
    return w;
  }

  /* Lays every ribbon out for the home page's film, and for how far home it has been brought. */
  function buildTrail(film: number, home: number) {
    // Going home, the mark comes apart first. A hoop that came back as part of the mark reels out only once that part is gone.
    const apart = ease(home / 0.55);
    const wrap = clamp01((film - TRAIL.wrap[0]) / (TRAIL.wrap[1] - TRAIL.wrap[0])) * (1 - apart);
    const wrapped = wrapRim(wrap, TRAIL.lag, loosen(0, 0, 0));
    mix.set([1 - wrapped, 0, wrapped], 0);
    lay(0);
    for (let i = 1; i < RIBBONS; i++) {
      const grown = i >= SIDES ? ease((film - TRAIL.grow - (i - SIDES) * TRAIL.growEach) / TRAIL.growFor) * (1 - apart) : 0;
      if (grown > 0.002) {
        layNeedle(i, grown);
        continue;
      }
      const back = ease((home - (i >= SIDES ? 0.5 : 0.25)) / 0.5);
      const gone = goes[i] < 0 ? 0 : ease((film - TRAIL.go - goes[i] * TRAIL.goEach) / TRAIL.goFor) * (1 - back);
      layRest(i, gone, 1);
    }
  }

  /* Lays every ribbon out for the film along the road, and for how far home it has been brought. */
  function buildRoad(film: number, home: number) {
    const T = TRAVEL;
    const unroll = clamp01((film - T.unroll[0]) / (T.unroll[1] - T.unroll[0]));
    // Depth and width move for every ribbon at once, though each bends in its own time. The ribbons are
    // stacked in the same order at rest and as strips, so moving together they never pass through each other.
    const together = ease(unroll) * (1 - ease(home));
    // Going home, the mark comes apart first. A lane that came back as part of the mark rises back only once that part is gone.
    const apart = ease(home / 0.55);
    for (let i = 0; i < RIBBONS; i++) {
      const r = ribbons[i];
      const grown = i >= SIDES ? ease((film - T.grow - (i - SIDES) * T.growEach) / T.growFor) * (1 - apart) : 0;
      if (grown > 0.002) {
        layNeedle(i, grown);
        continue;
      }
      // Going home, each ribbon bends from the shape it is in straight to its shape at rest, one after another.
      const away = 1 - ease((home - r.delay * T.stagger) / (1 - T.stagger));
      const toStrip = ease((unroll - r.delay * T.stagger) / (1 - T.stagger)) * away;
      const step = loosen(i, toStrip, together);
      if (i === 0) {
        const wrap = clamp01((film - T.wrap[0]) / (T.wrap[1] - T.wrap[0])) * (1 - apart);
        const wrapped = wrapRim(wrap, T.lag, step);
        mix.set([(1 - toStrip) * (1 - wrapped), toStrip * (1 - wrapped), wrapped], 0);
      } else {
        walk(heading, step, lineX, lineY);
        const fallen = clamp01((film - T.go - goes[i] * T.goEach) / T.goFor);
        const keep = 1 - ease((home - (i >= SIDES ? 0.5 : 0.25)) / 0.5);
        if (fallen > 0) letFall(fallen, keep, road.side[i], step);
        // A lane's bars of light go out as it lets go.
        const lit = 1 - fallen * keep;
        mix.set([(1 - toStrip) * lit, toStrip * lit, 0], i * 3);
      }
      lay(i);
      // No other ribbon is turned, so the list is cleared for the next.
      turnAt.fill(0);
    }
  }

  /*
   * The bars of light. Each ribbon has one description for each arrangement:
   * the bar's centre, half its length and how often it repeats, all as
   * fractions of the ribbon's length, and then its strength. A hoop's bars
   * divide a turn evenly, so they run round and round. A strip carries several,
   * though some strips are dark; the one the film follows never is. The mark's
   * ring is one ribbon, the first, with two bars running round it.
   */
  /* These run every frame, so they write straight into their arrays and leave nothing behind for the browser to clear up. */
  const bars = new Float32Array(RIBBONS * 3 * 4);
  const gain = new Float32Array(RIBBONS * 3);
  function placeBar(at: number, centre: number, half: number, repeat: number, strength: number) {
    bars[at] = centre;
    bars[at + 1] = half;
    bars[at + 2] = repeat;
    bars[at + 3] = strength;
  }
  function placeBars(time: number) {
    for (let i = 0; i < RIBBONS; i++) {
      const light = ribbons[i].rest.light;
      const span = drawnSpan[i];
      if (light && span > 1e-3) {
        placeBar(i * 4, (light[0] + time * light[1] - drawnFrom[i]) / span, light[2] / span, light[3] / span, 1);
      } else placeBar(i * 4, 0, 1, 1, 0);
      const id = ids[i];
      placeBar(
        (RIBBONS + i) * 4,
        id * 0.37 + time * (0.1 + (id % 5) * 0.018),
        1.5 / STRIP_LENGTH,
        0.3 + (id % 3) * 0.06,
        i === 0 || id % 3 !== 1 ? 1 : 0,
      );
      placeBar((RIBBONS * 2 + i) * 4, time * 0.105, 0.05, 0.5, i === 0 ? 1 : 0);
      // The same fourth power as in the shader, so the bloom fades with the bar it belongs to.
      for (let s = 0; s < 3; s++) gain[i * 3 + s] = Math.pow(mix[i * 3 + s], 4);
    }
  }

  function placeSprite(at: number, x: number, y: number, z: number, size: number, bright: number, _green: number, fall: number) {
    const o = at * SPRITE;
    sprites[o] = x;
    sprites[o + 1] = y;
    sprites[o + 2] = z;
    sprites[o + 3] = size;
    // The bloom used to be a fixed blue. It takes the light accent, the same colour as text on navy.
    sprites[o + 4] = accentLight[0] * bright;
    sprites[o + 5] = accentLight[1] * bright;
    sprites[o + 6] = accentLight[2] * bright;
    sprites[o + 7] = fall;
  }

  /*
   * Bloom: a string of soft discs along each bar that is in view. Returns how many discs it placed.
   * The discs lie over one another, which is costly to draw, so they are kept small and faint, close to the bar,
   * and a slow device gets fewer of them, each brighter.
   */
  const FULL_BLOOM = 9;
  let samples = lite ? 6 : FULL_BLOOM;
  function placeBloom(count: number) {
    const each = (FULL_BLOOM / samples) * 0.06;
    for (let i = 0; i < RIBBONS; i++) {
      for (let s = 0; s < 3; s++) {
        const b = (s * RIBBONS + i) * 4;
        const strength = bars[b + 3] * gain[i * 3 + s];
        if (strength < 0.02) continue;
        const centre = bars[b];
        const half = bars[b + 1];
        const repeat = bars[b + 2];
        const first = Math.ceil((-half - centre) / repeat);
        const lastCopy = Math.floor((1 + half - centre) / repeat);
        for (let copy = first; copy <= lastCopy; copy++) {
          for (let k = 0; k < samples; k++) {
            const reach = (k / (samples - 1)) * 2 - 1;
            const along = centre + copy * repeat + reach * half;
            if (along < 0 || along > 1 || count >= MAX_SPRITES) continue;
            const ring = Math.min(SEGMENTS - 1, Math.floor(along * SEGMENTS));
            const part = along * SEGMENTS - ring;
            const e = (i * RINGS + ring) * 3;
            placeSprite(
              count,
              edges[e] + (edges[e + 3] - edges[e]) * part,
              edges[e + 1] + (edges[e + 4] - edges[e + 1]) * part,
              edges[e + 2] + (edges[e + 5] - edges[e + 2]) * part,
              0.4,
              strength * (1 - reach * reach * 0.6) * each,
              0.62,
              4.5,
            );
            count++;
          }
        }
      }
    }
    return count;
  }

  function placeDust(time: number) {
    for (let d = 0; d < DUST; d++) {
      const o = d * 6;
      const phase = dust[o + 5];
      placeSprite(
        d,
        dust[o] + Math.sin(time * 0.11 + phase) * 0.5,
        dust[o + 1] + Math.sin(time * 0.07 + phase * 2.3) * 0.4,
        dust[o + 2] + Math.cos(time * 0.09 + phase) * 0.5,
        dust[o + 3],
        dust[o + 4],
        0.6,
        3,
      );
    }
    return DUST;
  }

  const view = new Float32Array(16);
  const lens = new Float32Array(16);
  const camera = new Float32Array(16);
  const shot = new Array<number>(8).fill(0);
  let aspect = 1;
  let foot = 1;
  /* How far down the screen a point is seen, from 0 at the top to 1 at the bottom. */
  const fromTop = (x: number, y: number, z: number) =>
    (1 - (camera[1] * x + camera[5] * y + camera[9] * z + camera[13]) / (camera[3] * x + camera[7] * y + camera[11] * z + camera[15])) / 2;

  gl.enable(gl.DEPTH_TEST);
  gl.depthFunc(gl.LEQUAL);
  gl.blendFunc(gl.ONE, gl.ONE);

  /*
   * Resolves once everything drawn so far is really on the screen's side of the graphics chip. A browser only
   * queues what it is asked to draw, so a marker is left at the end of the queue and looked for between tasks
   * until the chip has passed it. It gives up after a second, as it must if the context is lost meanwhile.
   */
  function drawn() {
    return new Promise<void>((resolve) => {
      const marker = gl!.fenceSync(gl!.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl!.flush();
      const from = performance.now();
      const { port1, port2 } = new MessageChannel();
      port1.onmessage = () => {
        const waiting = marker !== null && gl!.clientWaitSync(marker, 0, 0) === gl!.TIMEOUT_EXPIRED;
        if (waiting && performance.now() - from < 1000) return port2.postMessage(0);
        gl!.deleteSync(marker);
        port1.close();
        resolve();
      };
      port2.postMessage(0);
    });
  }

  let disposed = false;
  let builtFilm = -1;
  let builtHome = -1;

  const scene: HeroScene = {
    resize(width, height, dpr) {
      const w = Math.max(1, Math.round(width * dpr));
      const h = Math.max(1, Math.round(height * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      aspect = w / h;
      gl.viewport(0, 0, w, h);
    },

    render(time, film, swayX, swayY, home = 0) {
      if (disposed) return;
      // The ribbons are laid out again only when the film or the way home has moved on.
      if (film !== builtFilm || home !== builtHome) {
        builtFilm = film;
        builtHome = home;
        if (trail) buildTrail(film, home);
        else buildRoad(film, home);
        gl.bindBuffer(gl.ARRAY_BUFFER, shapeBuffer);
        gl.bufferSubData(gl.ARRAY_BUFFER, 0, shape);
      }
      placeBars(time);

      // How much of what the film has done still stands. Going home, the camera swings from its
      // place in the film straight to the opening shot, and the light and the glow go with it.
      const stay = 1 - ease(home);
      follow(path, film, shot);
      for (let c = 0; c < shot.length; c++) shot[c] = opening[c + 1] + (shot[c] - opening[c + 1]) * stay;
      const [swing, lift, reach, tx, height, tz, roll, field] = shot;
      const rad = Math.PI / 180;
      const around = (swing + swayX * 2.4 + Math.sin(time * 0.21) * 1.1) * rad;
      const above = (lift - swayY * 1.4 + Math.sin(time * 0.17) * 0.5) * rad;
      // A tall, narrow screen sees less to either side, so the camera stands further back: all the way for
      // the mark, which has to fit, and part of the way before that, where the ribbons may run off the sides.
      // It also aims lower at rest, which lifts the hoops clear of the text stacked at the foot of the screen.
      const settle = ease((film - 0.6) / 0.4) * stay;
      const narrow = Math.max(1, 1.15 / aspect);
      const stand = Math.pow(narrow, fit + (1 - fit) * settle);
      const back = reach * stand;
      const ty = height - (stand - 1) * 2.2 * (1 - ease(film / 0.3) * stay);
      const ex = tx - Math.sin(around) * Math.cos(above) * back;
      const ey = ty + Math.sin(above) * back;
      const ez = tz + Math.cos(around) * Math.cos(above) * back;

      // The camera's own axes: z points back at the viewer, x to the right, y up, turned by the roll.
      let zx = ex - tx;
      let zy = ey - ty;
      let zz = ez - tz;
      const zl = Math.hypot(zx, zy, zz);
      zx /= zl;
      zy /= zl;
      zz /= zl;
      let xx = zz;
      let xz = -zx;
      const xl = Math.hypot(xx, xz);
      xx /= xl;
      xz /= xl;
      let yx = zy * xz;
      let yy = zz * xx - zx * xz;
      let yz = -zy * xx;
      const cr = Math.cos(roll * rad);
      const sr = Math.sin(roll * rad);
      const rxx = xx * cr + yx * sr;
      const rxy = yy * sr;
      const rxz = xz * cr + yz * sr;
      yx = yx * cr - xx * sr;
      yy = yy * cr;
      yz = yz * cr - xz * sr;
      view.set([
        rxx, yx, zx, 0,
        rxy, yy, zy, 0,
        rxz, yz, zz, 0,
        -(rxx * ex + rxy * ey + rxz * ez), -(yx * ex + yy * ey + yz * ez), -(zx * ex + zy * ey + zz * ez), 1,
      ]);
      const near = 0.1;
      const far = 140;
      const f = 1 / Math.tan((field * rad) / 2);
      lens.fill(0);
      lens[0] = f / aspect;
      lens[5] = f;
      lens[10] = (far + near) / (near - far);
      lens[11] = -1;
      lens[14] = (2 * far * near) / (near - far);
      for (let c = 0; c < 4; c++) {
        for (let r = 0; r < 4; r++) {
          let sum = 0;
          for (let k = 0; k < 4; k++) sum += lens[k * 4 + r] * view[c * 4 + k];
          camera[c * 4 + r] = sum;
        }
      }
      foot = fromTop(MARK.x, MARK.y - MARK.size, MARK.z);

      // The backdrop leaves depth writing off, and depth cannot be cleared until it is back on.
      gl.depthMask(true);
      gl.clear(gl.DEPTH_BUFFER_BIT);

      gl.disable(gl.BLEND);
      gl.enable(gl.DEPTH_TEST);
      gl.useProgram(ribbon);
      gl.bindVertexArray(ribbonArray);
      gl.uniformMatrix4fv(ribbonAt.uCamera, false, camera);
      gl.uniform4fv(ribbonAt.uBars, bars);
      gl.uniform3fv(ribbonAt.uMix, mix);
      gl.uniform3f(ribbonAt.uEye, ex, ey, ez);
      // The key light travels with the camera, above it and to its right.
      gl.uniform3f(
        ribbonAt.uKey,
        ex + (rxx * 7 + yx * 8 - zx * 2) * stand,
        ey + (rxy * 7 + yy * 8 - zy * 2) * stand,
        ez + (rxz * 7 + yz * 8 - zz * 2) * stand,
      );
      gl.uniform3f(ribbonAt.uHaze, 0.018, 0.05, 0.11);
      // Ribbons fade into the dark with distance, measured from wherever the camera has had to stand.
      gl.uniform2f(ribbonAt.uFade, 6.5 * stand, 0.095 / stand);
      // At rest the hoops sink into the dark at their feet. The mark is lit evenly.
      gl.uniform1f(ribbonAt.uGround, 1 - ease(film / 0.5) * stay);
      // The dark under the road is there only while there is a road.
      gl.uniform1f(ribbonAt.uSink, trail ? 0 : ease((film - TRAVEL.dark[0]) / (TRAVEL.dark[1] - TRAVEL.dark[0])) * stay);
      gl.uniform3f(ribbonAt.uAccent, accent[0], accent[1], accent[2]);
      gl.uniform3f(ribbonAt.uAccentLight, accentLight[0], accentLight[1], accentLight[2]);
      gl.drawElements(gl.TRIANGLES, indices.length, gl.UNSIGNED_SHORT, 0);

      // The backdrop fills what the ribbons have left, so no part of the screen is shaded twice.
      gl.depthMask(false);
      gl.useProgram(backdrop);
      gl.bindVertexArray(backdropArray);
      gl.uniform2f(backdropAt.uSize, canvas.width, canvas.height);
      // The glow sits behind the ribbons at rest, and moves to stand behind the mark.
      const markY = 1 - fromTop(MARK.x, MARK.y, MARK.z);
      gl.uniform3f(backdropAt.uGlow, glow[0] + (0.5 - glow[0]) * settle, glow[1] + (markY - glow[1]) * settle, 1 - 0.4 * settle);
      gl.uniform3f(backdropAt.uAccent, accent[0], accent[1], accent[2]);
      gl.uniform3f(backdropAt.uAccentLight, accentLight[0], accentLight[1], accentLight[2]);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

      const count = placeBloom(placeDust(time));
      gl.enable(gl.BLEND);
      gl.useProgram(sprite);
      gl.bindVertexArray(spriteArray);
      gl.bindBuffer(gl.ARRAY_BUFFER, spriteBuffer);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, sprites, 0, count * SPRITE);
      gl.uniformMatrix4fv(spriteAt.uView, false, view);
      gl.uniformMatrix4fv(spriteAt.uLens, false, lens);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, count);
      gl.bindVertexArray(null);
    },

    async cost() {
      // The first frame also builds the shaders and fills the buffers, so it is drawn and not counted.
      // The quickest of the rest is taken, since anything else the page is doing can only add to a time.
      scene.render(20, 0, 0, 0);
      await drawn();
      let quickest = Infinity;
      for (let f = 1; f <= 3; f++) {
        const from = performance.now();
        scene.render(20 + f / 60, 0, 0, 0);
        await drawn();
        quickest = Math.min(quickest, performance.now() - from);
      }
      return quickest;
    },

    markFoot() {
      return foot;
    },

    simplify() {
      samples = 6;
    },

    dispose() {
      disposed = true;
      for (const buffer of [shapeBuffer, fixedBuffer, indexBuffer, cornerBuffer, spriteBuffer]) gl.deleteBuffer(buffer);
      for (const array of [ribbonArray, backdropArray, spriteArray]) gl.deleteVertexArray(array);
      for (const program of [backdrop, ribbon, sprite]) gl.deleteProgram(program);
    },
  };
  return scene;
}
