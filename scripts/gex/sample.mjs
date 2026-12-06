/**
 * Writes a small invented sample so the trainer can be reviewed
 * before a levels key exists. Prices are not a market print.
 * Run: node scripts/gex/sample.mjs
 */
import { mkdir, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { HISTORY_START, todayET, tradingDays } from "../../public/tools/gex-trainer/rules.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "../../public/data/gex");

function round(n) {
  return Math.round(n * 100) / 100;
}

function lerpPath(points) {
  const bars = [];
  for (let m = 570; m <= 959; m++) {
    let px;
    if (m <= points[0].m) px = points[0].px;
    else if (m >= points[points.length - 1].m) px = points[points.length - 1].px;
    else {
      let i = 0;
      while (points[i + 1].m < m) i += 1;
      const a = points[i];
      const b = points[i + 1];
      const t = (m - a.m) / (b.m - a.m);
      px = a.px + (b.px - a.px) * t;
    }
    const wobble = ((m * 17) % 5) * 0.02;
    bars.push([m, round(px - 0.06), round(px + 0.14 + wobble), round(px - 0.16), round(px), 80000 + (m % 7) * 1000]);
  }
  return bars;
}

function setBar(bars, m, o, h, l, c) {
  const i = bars.findIndex((b) => b[0] === m);
  if (i < 0) return;
  bars[i] = [m, o, h, l, c, bars[i][5]];
}

function lv(strike, weight = null) {
  return { strike, weight };
}

function snap(date, m, sessions, spot, all, dte, offset = "-05:00") {
  const hh = String(Math.floor(m / 60)).padStart(2, "0");
  const mm = String(m % 60).padStart(2, "0");
  return {
    at: `${date}T${hh}:${mm}:00${offset}`,
    m,
    sessions,
    spot,
    books: { all, dte0: dte },
  };
}

function book(netGex, netGexPrev, state, polarity, levels) {
  return { netGex, netGexPrev, state, polarity, levels };
}

function dayFile(spec) {
  return {
    sample: true,
    notice: "SAMPLE. Invented prices and levels for review. Not a real session and not a live gamma snapshot.",
    symbol: spec.symbol,
    date: spec.date,
    timezone: "America/New_York",
    barMinutes: 1,
    candleSource: "sample",
    bars: spec.bars,
    boxes: spec.boxes,
    snapshots: spec.snapshots,
  };
}

function shiftBars(bars, delta) {
  return bars.map(([m, o, h, l, c, v]) => [m, round(o + delta), round(h + delta), round(l + delta), round(c + delta), v]);
}

function buildSpyChop() {
  const date = "2026-12-03";
  const bars = lerpPath([
    { m: 570, px: 500.6 },
    { m: 580, px: 502.0 },
    { m: 610, px: 503.2 },
    { m: 640, px: 501.6 },
    { m: 700, px: 501.3 },
    { m: 760, px: 500.4 },
    { m: 785, px: 497.4 },
    { m: 820, px: 499.2 },
    { m: 880, px: 500.3 },
    { m: 959, px: 500.8 },
  ]);
  setBar(bars, 615, 503.4, 504.28, 503.15, 503.42);
  setBar(bars, 616, 503.42, 503.5, 502.7, 502.85);
  setBar(bars, 790, 497.15, 497.3, 495.7, 496.9);
  setBar(bars, 791, 496.9, 497.4, 496.7, 497.25);
  const allBase = {
    P1: lv(496, -72), pT: lv(498), HVL: lv(500), cT: lv(502), C1: lv(504, 100), P2: lv(493, -40), C2: lv(507, 55),
  };
  const dteBase = {
    P1: lv(497, -80), pT: lv(498.5), HVL: lv(500), cT: lv(501.5), C1: lv(503, 100), P2: lv(494, -36), C2: lv(506, 48),
  };
  const all = (extra = {}) => book(82_000_000, 75_000_000, "POS", "positive", { ...allBase, ...extra });
  const snapshots = [
    snap(date, 400, ["pre"], 500.5, all(), book(24_000_000, 21_000_000, "POS", "positive", { ...dteBase })),
    snap(date, 580, ["open"], 502.0, all(), book(24_000_000, 21_000_000, "POS", "positive", { ...dteBase })),
    snap(date, 760, [], 500.4, all(), book(22_000_000, 21_000_000, "POS", "positive", { ...dteBase, P1: lv(496.5, -76) })),
    snap(date, 880, [], 500.3, all(), book(23_000_000, 21_000_000, "POS", "positive", { ...dteBase })),
    snap(date, 940, ["close"], 500.7, all(), book(23_000_000, 21_000_000, "POS", "positive", { ...dteBase })),
  ];
  return dayFile({
    symbol: "SPY",
    date,
    bars,
    boxes: [
      { at: `${date}T06:35:00-05:00`, m: 395, kind: "pre", low: 496.0, high: 504.8, spot: 500.4 },
      { at: `${date}T09:33:00-05:00`, m: 573, kind: "open", low: 496.4, high: 504.4, spot: 500.7 },
    ],
    snapshots,
  });
}

function buildSpyTrend() {
  const date = "2026-12-04";
  const bars = lerpPath([
    { m: 570, px: 498.4 },
    { m: 580, px: 497.1 },
    { m: 610, px: 495.2 },
    { m: 640, px: 493.6 },
    { m: 760, px: 491.2 },
    { m: 880, px: 488.0 },
    { m: 940, px: 486.4 },
    { m: 959, px: 486.0 },
  ]);
  const allLevels = (p1, c1) => ({
    P1: lv(p1, -70), pT: lv(Math.min(p1 + 2, 498)), HVL: lv(500), cT: lv(502), C1: lv(c1, 90), P2: lv(p1 - 4, -33), C2: lv(c1 + 3, 40),
  });
  const dteLevels = (p1, c1, hvl = 499.5) => ({
    P1: lv(p1, -88), pT: lv(p1 + 1.5), HVL: lv(hvl), cT: lv(hvl + 1.5), C1: lv(c1, 100), P2: lv(p1 - 3, -40), C2: lv(c1 + 2, 42),
  });
  const snapshots = [
    snap(date, 400, ["pre"], 498.8,
      book(-95_000_000, -40_000_000, "NEG", "negative", allLevels(496, 505)),
      book(-42_000_000, -15_000_000, "NEG", "negative", dteLevels(497, 503))),
    snap(date, 580, ["open"], 497.1,
      book(-98_000_000, -40_000_000, "NEG", "negative", allLevels(495, 504)),
      book(-46_000_000, -15_000_000, "NEG", "negative", dteLevels(495, 501))),
    snap(date, 760, [], 491.2,
      book(-110_000_000, -40_000_000, "NEG_EXTENSION", "negative", allLevels(492, 502)),
      book(-52_000_000, -15_000_000, "NEG_EXTENSION", "negative", dteLevels(489, 490))),
    snap(date, 880, [], 488.0,
      book(-120_000_000, -40_000_000, "NEG_EXTENSION", "negative", allLevels(491, 500)),
      book(-55_000_000, -15_000_000, "NEG_EXTENSION", "negative", dteLevels(486, 489))),
    snap(date, 940, ["close"], 486.4,
      book(-125_000_000, -40_000_000, "NEG_EXTENSION", "negative", allLevels(490, 498)),
      book(-58_000_000, -15_000_000, "NEG_EXTENSION", "negative", dteLevels(485, 488, 499))),
  ];
  return dayFile({
    symbol: "SPY",
    date,
    bars,
    boxes: [
      { at: `${date}T06:35:00-05:00`, m: 395, kind: "pre", low: 493.0, high: 505.0, spot: 498.6 },
      { at: `${date}T09:33:00-05:00`, m: 573, kind: "open", low: 491.5, high: 503.5, spot: 498.2 },
    ],
    snapshots,
  });
}

function shiftBook(b, delta) {
  const levels = {};
  for (const [id, row] of Object.entries(b.levels)) levels[id] = lv(round(row.strike + delta), row.weight);
  return { ...b, levels };
}

function shiftSnap(s, delta) {
  return {
    ...s,
    spot: round(s.spot + delta),
    books: {
      all: shiftBook(s.books.all, delta),
      dte0: shiftBook(s.books.dte0, delta),
    },
  };
}

function shiftBox(b, delta) {
  return { ...b, low: round(b.low + delta), high: round(b.high + delta), spot: round((b.spot || 0) + delta) };
}

function asQqq(file, date, mutate) {
  const delta = -100;
  const next = {
    ...file,
    symbol: "QQQ",
    date,
    bars: shiftBars(file.bars, delta),
    boxes: file.boxes.map((b) => ({ ...shiftBox(b, delta), at: b.at.replace(file.date, date) })),
    snapshots: file.snapshots.map((s) => ({ ...shiftSnap(s, delta), at: s.at.replace(file.date, date) })),
  };
  return mutate ? mutate(next) : next;
}

function flipQqqSign(file) {
  const snaps = file.snapshots.map((s) => ({ ...s, books: { all: { ...s.books.all }, dte0: { ...s.books.dte0 } } }));
  const target = snaps.find((s) => s.m === 880);
  target.books.dte0 = {
    ...target.books.dte0,
    netGex: 16_000_000,
    netGexPrev: -35_000_000,
    state: "NEG",
    polarity: "negative",
  };
  target.books.all = {
    ...target.books.all,
    netGex: 12_000_000,
    netGexPrev: -90_000_000,
    state: "NEG",
    polarity: "negative",
  };
  return { ...file, snapshots: snaps };
}

const spyChop = buildSpyChop();
const spyTrend = buildSpyTrend();
const qqqChop = asQqq(spyChop, "2026-12-03");
const qqqTrend = flipQqqSign(asQqq(spyTrend, "2026-12-04"));

const files = [spyChop, spyTrend, qqqChop, qqqTrend];

const manifest = {
  sample: true,
  notice: "SAMPLE files are invented. Dates with no file are not a print of zero. They have not been fetched.",
  historyStart: HISTORY_START,
  through: "2026-12-06",
  tradingDays: tradingDays(HISTORY_START, "2026-12-06"),
  symbols: {
    SPY: { dates: ["2026-12-03", "2026-12-04"], sample: true },
    QQQ: { dates: ["2026-12-03", "2026-12-04"], sample: true },
    SPX: { dates: [], sample: false, note: "No sample file. The fetch script tries this symbol when a key is set." },
    NDX: { dates: [], sample: false, note: "No sample file. The fetch script tries this symbol when a key is set." },
  },
  candleNote: "Sample tapes are 1-minute so both chart speeds can be reviewed. A real fetch uses 1-minute bars for about the last 30 days and 5-minute bars for about the last 60 days. Older sessions use 15-minute bars when the levels key is set, otherwise hourly bars.",
  generatedOn: todayET(),
};

await mkdir(root, { recursive: true });
for (const file of files) {
  const path = join(root, file.symbol, `${file.date}.json`);
  await mkdir(dirname(path), { recursive: true });
  await writeFile(path, `${JSON.stringify(file)}\n`);
}
await writeFile(join(root, "manifest.json"), `${JSON.stringify(manifest, null, 2)}\n`);
console.log(`wrote ${files.length} sample days and manifest`);
