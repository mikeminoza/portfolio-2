/**
 * Where the coloured pieces under the introduction sit in each drawing. There
 * are six groups of twelve, one colour a group, and every drawing uses all of
 * them, so the same piece can be followed from one to the next.
 */

/** A rounded rectangle, placed by its centre. `turn` is in radians. */
export type Piece = { x: number; y: number; w: number; h: number; turn: number; round: number };
export type Box = { x: number; y: number; w: number; h: number };

export const GROUPS = 6;
export const EACH = 12;
const PIECES = Array.from({ length: GROUPS * EACH }, (_, index) => ({
  index,
  group: Math.floor(index / EACH),
  member: index % EACH,
}));
export const COUNT = PIECES.length;

/** Looks random and is the same on every visit. */
function noise(seed: number): number {
  const value = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return value - Math.floor(value);
}

export const clamp = (value: number, low = 0, high = 1) => Math.min(high, Math.max(low, value));

/**
 * Thrown over an area: evenly enough to leave no holes, and each roughly above
 * its column of the table, so none has to cross the whole screen to get there.
 */
export function scatter({ x, y, w, h }: Box): Piece[] {
  const columns = Math.max(1, Math.round(Math.sqrt((COUNT * w) / h)));
  const rows = Math.ceil(COUNT / columns);
  const [cellW, cellH] = [w / columns, h / rows];
  const spots = PIECES.map(({ index }) => index).sort(
    (a, b) => (a % columns) - (b % columns) || a - b,
  );
  const across = ({ index, member }: (typeof PIECES)[number]) =>
    (member % COLUMNS.length) + noise(index) * 1.6;
  const places: number[] = [];
  [...PIECES]
    .sort((a, b) => across(a) - across(b))
    .forEach(({ index }, order) => (places[index] = spots[order]));

  return PIECES.map(({ index }) => {
    const place = places[index];
    const size = clamp(Math.min(cellW, cellH) * (0.42 + 0.5 * noise(index + 100)), 9, 58);
    return {
      x: x + ((place % columns) + 0.5 + (noise(index + 200) - 0.5) * 0.7) * cellW,
      y: y + (Math.floor(place / columns) + 0.5 + (noise(index + 300) - 0.5) * 0.7) * cellH,
      w: size,
      h: size,
      turn: (noise(index + 400) - 0.5) * 1.9,
      round: size * 0.16,
    };
  });
}

/** How wide each column of the table is, and how much its values vary. */
const COLUMNS = [
  { width: 0.5, vary: 0 },
  { width: 1.7, vary: 0.45 },
  { width: 1.2, vary: 0.3 },
  { width: 1.5, vary: 0.5 },
  { width: 0.8, vary: 0 },
  { width: 1, vary: 0.35 },
];
const COLUMNS_WIDTH = COLUMNS.reduce((sum, { width }) => sum + width, 0);

/** Two rows a colour, each value a bar. */
export function table({ x, y, w, h }: Box): Piece[] {
  const gap = w * 0.022;
  const rows = COUNT / COLUMNS.length;
  const rowH = h / rows;
  const unit = (w - gap * (COLUMNS.length - 1)) / COLUMNS_WIDTH;
  const starts = COLUMNS.map((_, column) =>
    COLUMNS.slice(0, column).reduce((sum, { width }) => sum + width * unit + gap, x),
  );

  return PIECES.map(({ index, group, member }) => {
    const column = member % COLUMNS.length;
    const row = group * 2 + Math.floor(member / COLUMNS.length);
    const { width, vary } = COLUMNS[column];
    const cellW = width * unit * (1 - vary * noise(index + 500));
    const cellH = rowH * 0.62;
    return {
      x: starts[column] + cellW / 2,
      y: y + (row + 0.5) * rowH,
      w: cellW,
      h: cellH,
      turn: 0,
      round: cellH * 0.24,
    };
  });
}

const LANES = 3;

/**
 * Requests going round three tracks, the middle one the other way. `along` is
 * how far they have travelled, in laps. A piece turns with its track, counted
 * in quarter turns from how it lies at `flat`: those look the same on a square,
 * so it neither spins on its way in or out nor flips halfway.
 */
export function traffic(box: Box, along: number, flat: number, order?: number[]): Piece[] {
  const h = Math.min(box.h, box.w * 0.72);
  const size = h / 16;
  const perLane = COUNT / LANES;

  return PIECES.map(({ index, group, member }) => {
    const lane = group % LANES;
    const spot = (order ? order[index] : member) * 2 + Math.floor(group / LANES);
    const inset = size * (0.5 + lane * 2);
    const [laneW, laneH] = [box.w - inset * 2, h - inset * 2];
    const radius = laneH / 2;
    const straight = laneW - laneH;
    const arc = Math.PI * radius;

    const onTrack = (travelled: number): [x: number, y: number, turn: number] => {
      const lap = spot / perLane + travelled * (lane === 1 ? -1 : 1);
      const turned = Math.floor(lap) * 2 * Math.PI;
      let left = (lap - Math.floor(lap)) * 2 * (straight + arc);
      if (left < straight) return [left - straight / 2, -radius, turned];
      if ((left -= straight) < arc) {
        const turn = left / radius;
        return [
          straight / 2 + Math.sin(turn) * radius, -Math.cos(turn) * radius, turned + turn,
        ];
      }
      if ((left -= arc) < straight) return [straight / 2 - left, radius, turned + Math.PI];
      const turn = Math.PI + (left - straight) / radius;
      return [-straight / 2 + Math.sin(turn) * radius, -Math.cos(turn) * radius, turned + turn];
    };
    const [px, py, turn] = onTrack(along);
    const quarter = Math.PI / 2;

    return {
      x: box.x + box.w / 2 + px,
      y: box.y + box.h / 2 + py,
      w: size,
      h: size,
      turn: turn - Math.round(onTrack(flat)[2] / quarter) * quarter,
      round: size * 0.2,
    };
  });
}

/**
 * Which place on its track each piece takes, so that the way there from the
 * table and on to the screen is short. Pieces only trade places within their
 * colour, which keeps the colours alternating. `arrive` and `leave` are where
 * the requests are, in laps, when the pieces come and go.
 */
export function shortWays(
  box: Box, rows: Piece[], app: Piece[], arrive: number, leave: number,
): number[] {
  const [first, last] = [traffic(box, arrive, 0), traffic(box, leave, 0)];
  const far = (a: Piece, b: Piece) => (a.x - b.x) ** 2 + (a.y - b.y) ** 2;
  const order = PIECES.map(({ member }) => member);
  const costs = PIECES.flatMap(({ index, group }) =>
    order.slice(0, EACH).map((place) => {
      const spot = group * EACH + place;
      return far(rows[index], first[spot]) + far(last[spot], app[index]);
    }),
  );
  const cost = (index: number, place: number) => costs[index * EACH + place];

  // Trading two at a time until no trade helps; a few rounds do it.
  for (let round = 0, better = true; better && round < 8; round++) {
    better = false;
    for (let a = 0; a < COUNT; a++) {
      for (let b = a + 1; b < a - (a % EACH) + EACH; b++) {
        const now = cost(a, order[a]) + cost(b, order[b]);
        if (cost(a, order[b]) + cost(b, order[a]) < now - 1) {
          [order[a], order[b]] = [order[b], order[a]];
          better = true;
        }
      }
    }
  }
  return order;
}

/** The screen's own units; it keeps this shape whatever the space. */
const SCREEN = { w: 120, h: 88 };

/** Left, top, width and height of each group's parts of the screen. */
const PARTS: ((member: number) => [x: number, y: number, w: number, h: number])[] = [
  // The main picture, in twelve tiles.
  (i) => [5 + (i % 4) * 13.5, 15 + Math.floor(i / 4) * 11.4, 12.7, 10.6],
  // Logo, menu, button, headline, paragraph, button.
  (i) =>
    (
      [
        [5, 4, 5.5, 5.5], [66, 5.6, 9, 2.4], [78, 5.6, 9, 2.4], [90, 5.6, 9, 2.4],
        [102, 4, 13, 5.5], [64, 15.5, 51, 5.4], [64, 23, 37, 5.4], [64, 32, 50, 2],
        [64, 35.6, 46, 2], [64, 39.2, 32, 2], [64, 43.4, 16, 5.4], [82.5, 43.4, 12, 5.4],
      ] as const
    )[i] as [number, number, number, number],
  // A chart.
  (i) => {
    const tall = 7 + i * 1.35 + noise(i + 600) * 7;
    return [5 + i * 2.65, 83 - tall, 2, tall];
  },
  // A list: picture, name, label.
  (i) => {
    const y = 56 + Math.floor(i / 3) * 7;
    return ([[42, y, 5.6, 5.6], [49.4, y + 1.7, 13, 2.2], [65, y + 0.9, 6, 3.8]] as const)[
      i % 3
    ] as [number, number, number, number];
  },
  // Four cards: picture, title, line.
  (i) => {
    const card = Math.floor(i / 3);
    const [x, y] = [76 + (card % 2) * 12, 56 + Math.floor(card / 2) * 14.2];
    return ([[x, y, 10.6, 7], [x, y + 8.2, 8, 1.8], [x, y + 11, 10.6, 1.2]] as const)[i % 3] as [
      number, number, number, number,
    ];
  },
  // A calendar.
  (i) => [101 + (i % 3) * 5, 56 + Math.floor(i / 3) * 7, 4.2, 5.6],
];

/** The space the finished screen takes up. */
export function screenFrame(box: Box): Box {
  const scale = Math.min(box.w / SCREEN.w, box.h / SCREEN.h);
  const [w, h] = [SCREEN.w * scale, SCREEN.h * scale];
  return { x: box.x + (box.w - w) / 2, y: box.y + (box.h - h) / 2, w, h };
}

export function screen(box: Box): Piece[] {
  const frame = screenFrame(box);
  const scale = frame.w / SCREEN.w;
  return PIECES.map(({ group, member }) => {
    const [x, y, w, h] = PARTS[group](member);
    return {
      x: frame.x + (x + w / 2) * scale,
      y: frame.y + (y + h / 2) * scale,
      w: w * scale,
      h: h * scale,
      turn: 0,
      round: Math.min(w, h, 5) * 0.2 * scale,
    };
  });
}

/** When each piece leaves, and which way it swings on the way. */
const WAITS = PIECES.map(({ index }) => noise(index + 700) * 0.35);
const SWINGS = PIECES.map(({ index }) => noise(index + 800) - 0.5);

/** Starts and stops gently, without a rush in the middle. */
const ease = (t: number) => t ** 3 * (t * (6 * t - 15) + 10);

function blend(from: Piece, to: Piece, t: number, swing = 0): Piece {
  const mix = (a: number, b: number) => a + (b - a) * t;
  return {
    x: mix(from.x, to.x) + swing * 70,
    y: mix(from.y, to.y) - Math.abs(swing) * 90,
    w: mix(from.w, to.w),
    h: mix(from.h, to.h),
    turn: mix(from.turn, to.turn) + swing * 1.6,
    round: mix(from.round, to.round),
  };
}

/** One piece part of the way between two drawings. Each leaves in its own time. */
export function between(from: Piece, to: Piece, amount: number, index: number): Piece {
  const t = ease(clamp((amount - WAITS[index]) / 0.65));
  if (t === 0) return from;
  if (t === 1) return to;
  return blend(from, to, t, Math.sin(Math.PI * t) * SWINGS[index]);
}

/** The piece that rides past the words: at `along` 1.5, halfway from stop 1 to 2. */
export function ride(stops: Piece[], along: number): Piece {
  const from = Math.min(Math.floor(along), stops.length - 2);
  const t = along - from;
  return blend(stops[from], stops[from + 1], t * t * (3 - 2 * t));
}

/** A piece as part of an SVG path, moved by `dx` and `dy`. */
export function outline({ x, y, w, h, turn, round }: Piece, dx = 0, dy = 0): string {
  const [cos, sin] = [Math.cos(turn), Math.sin(turn)];
  const at = (px: number, py: number) =>
    `${(x + dx + px * cos - py * sin).toFixed(1)} ${(y + dy + px * sin + py * cos).toFixed(1)}`;
  const [a, b] = [w / 2, h / 2];
  const r = Math.min(round, a, b);
  return (
    `M${at(r - a, -b)}L${at(a - r, -b)}Q${at(a, -b)} ${at(a, r - b)}` +
    `L${at(a, b - r)}Q${at(a, b)} ${at(a - r, b)}` +
    `L${at(r - a, b)}Q${at(-a, b)} ${at(-a, b - r)}` +
    `L${at(-a, r - b)}Q${at(-a, -b)} ${at(r - a, -b)}Z`
  );
}
