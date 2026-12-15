import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";
import {
  activeSnapshot,
  buildCoach,
  dayRegime,
  gammaSign,
  gradePath,
  regimeLine,
  explainSkip,
  explainTrade,
  resolveTouch,
  suggestedSide,
  touchesAt,
  trainingCall,
  visibleSnapshots,
} from "../../public/tools/gex-trainer/rules.mjs";
import { barsFromChart, etToUtcMs } from "./candles.mjs";

const root = join(import.meta.dirname, "../../public");

function load(symbol, date) {
  const raw = JSON.parse(readFileSync(join(root, "data/gex", symbol, `${date}.json`), "utf8"));
  raw.bars = raw.bars.map(([m, o, h, l, c, v]) => ({ m, o, h, l, c, v }));
  return raw;
}

function opts(lock = "live") {
  return { showAll: true, show0d: true, showSecondary: false, showGhost: true, lock };
}

test("no lookahead: 9:30 cannot see the 9:40 print", () => {
  const day = load("SPY", "2026-12-04");
  const vis = visibleSnapshots(day.snapshots, 570, "live");
  assert.equal(vis.length, 1);
  assert.equal(vis[0].m, 400);
  assert.equal(activeSnapshot(day.snapshots, 580, "live").m, 580);
  assert.equal(activeSnapshot(day.snapshots, 900, "open").m, 580);
  assert.equal(activeSnapshot(day.snapshots, 900, "pre").m, 400);
});

test("open regime on the sample tapes", () => {
  const chop = load("SPY", "2026-12-03");
  const trend = load("SPY", "2026-12-04");
  const chopReg = dayRegime(chop, 600);
  const trendReg = dayRegime(trend, 600);
  assert.equal(chopReg.sign, "positive");
  assert.equal(chopReg.above, true);
  assert.match(chopReg.line, /chop and mean reversion/i);
  assert.equal(trendReg.sign, "negative");
  assert.equal(trendReg.above, false);
  assert.match(trendReg.line, /trend and a wider range/i);
  assert.match(regimeLine("flat", null), /mixed/i);
});

test("coach fires on a following move and an overrun, never on a future print", () => {
  const trend = load("SPY", "2026-12-04");
  const follow = buildCoach(trend.snapshots[0], trend.snapshots[1], 497.1, trend.boxes[1]);
  assert.equal(follow.why, "following");
  assert.match(follow.watch, /wrong/i);
  assert.match(follow.whyText, /re-hedging/i);
  const overrun = buildCoach(trend.snapshots[1], trend.snapshots[2], 491.2, trend.boxes[1]);
  assert.equal(overrun.why, "overrun");
  assert.match(overrun.watch, /wrong/i);
  assert.equal(overrun.learn, "/learn/gex-101/#key-levels");
  assert.equal(follow.learn.includes("gex-101"), true);
});

test("QQQ sample includes a gamma sign flip", () => {
  const qqq = load("QQQ", "2026-12-04");
  const card = buildCoach(qqq.snapshots[2], qqq.snapshots[3], 388, qqq.boxes[1]);
  assert.equal(card.why, "regime-flip");
  assert.equal(card.learn, "/learn/gex-101/#chop-or-trend");
  assert.match(card.watch, /wrong/i);
});

test("sample chop holds the call wall and the trend breaks the put wall", () => {
  const chop = load("SPY", "2026-12-03");
  const trend = load("SPY", "2026-12-04");
  const callHits = [];
  for (let i = 1; i < chop.bars.length; i++) {
    for (const hit of touchesAt(chop.bars, chop.snapshots, i, opts())) {
      if (hit.id === "C1" && hit.bookId === "all" && hit.price === 504) callHits.push({ i, hit });
    }
  }
  assert.ok(callHits.length >= 1);
  const touch = callHits[0];
  const future = chop.bars.slice(touch.i + 1, touch.i + 20);
  const held = resolveTouch(touch.hit.approach, 504, future, chop.bars[touch.i]);
  assert.equal(trainingCall(held), "reversal");

  const putHits = [];
  for (let i = 1; i < trend.bars.length; i++) {
    for (const hit of touchesAt(trend.bars, trend.snapshots, i, opts())) {
      if (hit.id === "P1" && hit.price === 495) putHits.push({ i, hit });
    }
  }
  assert.ok(putHits.length >= 1);
  const brk = putHits[0];
  const after = trend.bars.slice(brk.i + 1, brk.i + 25);
  const result = resolveTouch(brk.hit.approach, 495, after, trend.bars[brk.i]);
  assert.equal(result, "broke");
  assert.equal(trainingCall(result), "continuation");
});

test("a one-second duplicate does not replace the real same-day book", () => {
  function strikes(day, at, book) {
    const snap = day.snapshots.find((row) => row.at === at);
    const levels = snap.books[book].levels;
    return [levels.P1.strike, levels.HVL.strike, levels.C1.strike];
  }
  const spy10 = load("SPY", "2026-12-10");
  assert.deepEqual(strikes(spy10, "2026-12-10T09:35:05.000-05:00", "dte0"), [715, 725, 731]);
  const spy8 = load("SPY", "2026-12-08");
  assert.deepEqual(strikes(spy8, "2026-12-08T14:39:05.000-05:00", "dte0"), [720, 720, 725]);
  const qqq = load("QQQ", "2026-12-08");
  assert.deepEqual(strikes(qqq, "2026-12-08T06:39:05.000-05:00", "dte0"), [641, 647, 651]);
  const ndx = load("NDX", "2026-12-11");
  assert.deepEqual(strikes(ndx, "2026-12-11T09:40:08.000-05:00", "dte0"), [26270, 26300, 26330]);
});

test("the opening candle can already be a level touch", () => {
  const day = load("SPY", "2026-12-09");
  assert.equal(day.bars[0].m, 570);
  assert.equal(day.bars[0].l, 721.95);
  assert.equal(day.bars[0].h, 723.28);
  const hits = touchesAt(day.bars, day.snapshots, 0, opts());
  assert.equal(hits[0].id, "HVL");
  assert.equal(hits[0].bookId, "dte0");
  assert.equal(hits[0].price, 722);
});

test("trade explanation is plain language and graded in R", () => {
  assert.equal(suggestedSide("above"), "long");
  assert.equal(suggestedSide("below"), "short");
  const win = explainTrade({
    side: "long",
    approach: "above",
    levelName: "put wall",
    bookName: "all-expiry",
    entry: 100,
    stop: 99,
    target: 102,
    outcome: "2R hit",
    r: 2,
    saw1r: true,
    houseRule: true,
    touchResult: "held",
  });
  assert.match(win.title, /Target hit/);
  assert.equal(win.badge, "+2.00R");
  assert.match(win.read, /faded/);
  assert.match(win.why, /held/);
  assert.match(win.why, /house rule/i);
  const loss = explainTrade({
    side: "short",
    approach: "above",
    levelName: "call wall",
    bookName: "same-day",
    entry: 100,
    stop: 101,
    target: 98,
    outcome: "stopped",
    r: -1,
    saw1r: false,
    houseRule: true,
    touchResult: "broke",
  });
  assert.equal(loss.badge, "-1.00R");
  assert.match(loss.read, /break/);
  assert.match(loss.why, /broke/);
  const scratch = explainTrade({
    side: "long", approach: "above", levelName: "gamma flip", entry: 10, stop: 9, target: 12,
    outcome: "scratched", r: 0, saw1r: true, houseRule: true, touchResult: "overshot",
  });
  assert.equal(scratch.tone, "flat");
  assert.match(scratch.read, /flat/);
  const skip = explainSkip({
    approach: "below", levelName: "call wall", levelPrice: 50, bookName: "all-expiry",
    entry: 50.2, stop: 50.8, target: 49,
  });
  assert.equal(skip.badge, "Skip");
  assert.match(skip.read, /passed/);
  assert.match(skip.why, /short/);
  assert.equal(/tanuki/i.test(JSON.stringify(win) + JSON.stringify(skip)), false);
});

test("path grade and near-zero sign", () => {
  assert.equal(gradePath("down", 100, 99, 4), "continuation");
  assert.equal(gradePath("down", 100, 100.02, 4), "chop");
  assert.equal(gradePath("up", 100, 99, 4), "reversal");
  assert.equal(gammaSign(1_000_000, 80_000_000), "flat");
  assert.equal(gammaSign(-42_000_000, -15_000_000), "negative");
});

test("yahoo chart rows become regular-session bars", () => {
  const minute = 580;
  const stamp = Math.floor(etToUtcMs("2026-12-04", minute) / 1000);
  const bars = barsFromChart({
    chart: {
      result: [{
        timestamp: [stamp, stamp - 86400],
        indicators: { quote: [{ open: [10, 9], high: [11, 9], low: [9.5, 8], close: [10.5, 8.5], volume: [100, 100] }] },
      }],
    },
  }, "2026-12-04");
  assert.equal(bars.length, 1);
  assert.equal(bars[0][0], 580);
  assert.equal(bars[0][4], 10.5);
});

test("missing levels key exits 0 and does not pretend to fetch", () => {
  const env = { ...process.env };
  delete env.TANUKI_API_KEY;
  const result = spawnSync(process.execPath, ["scripts/gex/fetch.mjs", "--mode=daily", "--session=auto"], {
    env,
    encoding: "utf8",
  });
  assert.equal(result.status, 0);
  assert.match(result.stdout, /not set/i);
});

test("shipped trainer files do not name the levels vendor or a candle host", () => {
  const banned = /tanuki|gex\s*live|yahoo\.com|dannyphee|danny-phee|\bdphee\b/i;
  const roots = [join(root, "tools/gex-trainer"), join(root, "learn/gex-101"), join(root, "data/gex")];
  const hits = [];
  function walk(dir) {
    let names;
    try {
      names = readdirSync(dir);
    } catch {
      return;
    }
    for (const name of names) {
      const path = join(dir, name);
      if (statSync(path).isDirectory()) {
        walk(path);
        continue;
      }
      const text = readFileSync(path, "utf8");
      if (banned.test(text)) hits.push(path);
    }
  }
  for (const dir of roots) walk(dir);
  assert.deepEqual(hits, []);
});
