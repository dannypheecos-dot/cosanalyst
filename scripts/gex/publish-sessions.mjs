/**
 * Build public session files from a local levels dump plus public candles.
 * The dump is not committed. Output uses the trainer's own field names.
 *
 *   node scripts/gex/publish-sessions.mjs --raw=/tmp/gex-raw --candles=/tmp/gex-candles --chains=/tmp
 */
import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { etMinutes, tradingDays, todayET } from "../../public/tools/gex-trainer/rules.mjs";
import { bookFromContracts, chainContracts, chainSpot, CHAIN_ROOTS, sessionDateFromChainTimestamp } from "./cboe-gex.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "../../public/data/gex");
const SYMBOLS = ["SPY", "QQQ", "SPX", "NDX"];
const KEEP = ["P1", "pT", "HVL", "cT", "C1", "P2", "P3", "C2", "C3"];
const CHAIN_FILES = {
  SPY: "cboe-spy.network-response",
  QQQ: "cboe-qqq.network-response",
  SPX: "cboe-spx.network-response",
  NDX: "cboe-ndx.network-response",
};

function args(argv) {
  const out = { raw: "", candles: "", chains: "" };
  for (const raw of argv) {
    const [key, value] = raw.replace(/^--/, "").split("=");
    if (key in out && value) out[key] = value;
    else throw new Error(`Unknown argument --${key}`);
  }
  if (!out.raw || !out.candles) throw new Error("Pass --raw and --candles");
  return out;
}

function keepLevels(levels) {
  const out = {};
  for (const id of KEEP) {
    const row = levels?.[id];
    if (!row || row.strike == null || !Number.isFinite(Number(row.strike))) continue;
    out[id] = { strike: Number(row.strike), weight: row.weight ?? null };
  }
  return out;
}

function blankBook() {
  return { netGex: null, netGexPrev: null, state: null, polarity: null, isBroken: null, levels: {} };
}

function applyBook(book, row, kind) {
  if (!row) return;
  if (kind === "levels") Object.assign(book.levels, keepLevels(row.levels));
  else if (kind === "profile" && row.profile) {
    book.state = row.profile.state || null;
    book.polarity = row.profile.polarity || null;
    book.isBroken = row.profile.is_broken ?? null;
  } else if (kind === "exposure" && row.exposure) {
    book.netGex = row.exposure.net_gex ?? null;
    book.netGexPrev = row.exposure.net_gex_prev_close ?? null;
  }
}

function readBoxes(items) {
  const boxes = [];
  for (const item of items || []) {
    const snaps = item.snapshots;
    if (snaps && !Array.isArray(snaps)) {
      for (const kind of ["eod", "pre", "open"]) {
        const row = snaps[kind];
        if (!row || row.em_upper == null || row.em_lower == null || !row.snapshot_at) continue;
        boxes.push({
          at: row.snapshot_at,
          m: etMinutes(row.snapshot_at),
          kind,
          low: Number(row.em_lower),
          high: Number(row.em_upper),
          spot: row.spot_price ?? null,
        });
      }
    }
  }
  return boxes.filter((box) => box.m != null).sort((a, b) => a.m - b.m);
}

function buildSnapshots(raw) {
  const byAt = new Map();
  function slot(row) {
    const at = row?.snapshot_at;
    if (!at) return null;
    if (!byAt.has(at)) {
      byAt.set(at, {
        at,
        m: etMinutes(at),
        sessions: Array.isArray(row.sessions) ? row.sessions : [],
        spot: row.spot_price ?? null,
        books: { all: blankBook(), dte0: blankBook() },
      });
    }
    const item = byAt.get(at);
    if (row.sessions?.length) item.sessions = [...new Set([...item.sessions, ...row.sessions])];
    if (row.spot_price != null) item.spot = row.spot_price;
    return item;
  }
  const feeds = [
    ["primaryAll", "all", "levels"],
    ["secondaryAll", "all", "levels"],
    ["profileAll", "all", "profile"],
    ["exposureAll", "all", "exposure"],
    ["primary0", "dte0", "levels"],
  ];
  for (const [key, bookId, kind] of feeds) {
    for (const row of raw[key] || []) {
      const item = slot(row);
      if (!item) continue;
      applyBook(item.books[bookId], row, kind);
    }
  }
  return [...byAt.values()].filter((row) => row.m != null).sort((a, b) => a.m - b.m);
}

async function crossCheck(chains, symbol, date) {
  const file = chains ? join(chains, CHAIN_FILES[symbol]) : "";
  if (!file) return null;
  let chain;
  try {
    chain = JSON.parse(await readFile(file, "utf8"));
  } catch {
    return null;
  }
  const session = sessionDateFromChainTimestamp(chain.timestamp);
  if (session !== date) return null;
  const spot = chainSpot(chain);
  if (!spot) return null;
  const book = bookFromContracts(chainContracts(chain), spot, CHAIN_ROOTS[symbol]);
  return { label: "Public chain", spot, levels: book.levels };
}

async function main() {
  const flags = args(process.argv.slice(2));
  const counts = {};
  for (const symbol of SYMBOLS) {
    counts[symbol] = { days: 0, withLevels: 0, withCross: 0 };
    let names = [];
    try {
      names = (await readdir(join(flags.raw, symbol))).filter((name) => /^\d{4}-\d{2}-\d{2}\.json$/.test(name));
    } catch {
      names = [];
    }
    for (const name of names.sort()) {
      const date = name.slice(0, 10);
      const raw = JSON.parse(await readFile(join(flags.raw, symbol, name), "utf8"));
      const snapshots = buildSnapshots(raw);
      if (!snapshots.length) continue;
      let bars = [];
      let barMinutes = null;
      try {
        const candle = JSON.parse(await readFile(join(flags.candles, symbol, name), "utf8"));
        bars = candle.bars || [];
        barMinutes = candle.barMinutes || null;
      } catch {
        /* candles missing */
      }
      const cross = await crossCheck(flags.chains, symbol, date);
      const file = {
        sample: false,
        priceOnly: false,
        notice: cross
          ? "Session levels update when the clock reaches each print. The public-chain cross-check is optional and is not an intraday series."
          : "Session levels update when the clock reaches each print. A public-chain cross-check is not in this file.",
        symbol,
        date,
        timezone: "America/New_York",
        barMinutes,
        candleSource: bars.length ? "public-chart" : "",
        bars,
        boxes: readBoxes(raw.boxes),
        snapshots,
      };
      if (cross) file.crossCheck = cross;
      const path = join(ROOT, symbol, name);
      await mkdir(dirname(path), { recursive: true });
      await writeFile(path, JSON.stringify(file));
      counts[symbol].days += 1;
      counts[symbol].withLevels += 1;
      if (cross) counts[symbol].withCross += 1;
    }
  }
  const symbols = {};
  for (const symbol of SYMBOLS) {
    let dates = [];
    try {
      dates = (await readdir(join(ROOT, symbol))).filter((name) => name.endsWith(".json")).map((name) => name.slice(0, 10)).sort();
    } catch {
      dates = [];
    }
    symbols[symbol] = { dates, sampleDates: [], sample: false, note: dates.length ? "" : "No session file yet." };
  }
  const through = todayET();
  await writeFile(join(ROOT, "manifest.json"), `${JSON.stringify({
    sample: false,
    notice: "Session files run from July 6. A missing date has not been captured. The public-chain cross-check is included only on days we calculated one.",
    historyStart: "2026-07-06",
    through,
    tradingDays: tradingDays("2026-07-06", through),
    symbols,
    candleNote: "1-minute bars for about the last 30 days, 5-minute bars for about 60 days, hourly bars before that.",
    generatedOn: through,
  }, null, 2)}\n`);
  console.log(JSON.stringify(counts));
}

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
