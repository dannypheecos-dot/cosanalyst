/**
 * Fetch gamma levels and intraday bars into public/data/gex/{SYMBOL}/{DATE}.json.
 *
 * Setup
 *   export TANUKI_API_KEY=...          # repo secret of the same name. Never commit it.
 *   optional: LEVELS_API_BASE          # defaults to the documented API host
 *
 * Daily (what the GitHub Action runs)
 *   node scripts/gex/fetch.mjs --mode=daily --session=auto
 *   Windows, America/New_York:
 *     8:50-9:25  live pre-market print
 *     9:30-10:10 live opening print
 *     16:10-18:30 history for the whole day, plus candles
 *   Outside those windows the process exits 0.
 *
 * Backfill (owner runs this once the secret exists)
 *   node scripts/gex/fetch.mjs --mode=backfill --from=2026-07-06 --to=today
 *
 * Missing key: prints a notice and exits 0. Sample files are never overwritten
 * unless you pass --replace-sample.
 *
 * Candles: 1-minute from the free chart source for about 30 days, 5-minute for
 * about 60 days, else 15-minute from the levels feed when the key is set, else
 * hourly. See scripts/gex/candles.mjs.
 *
 * Terms: the levels API license is personal and non-commercial. Publishing the
 * output on a website or in a public repo needs written permission. This script
 * does not grant that. Read the provider terms before you commit a real backfill.
 */
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { barsFromProviderRows, fetchYahooBars } from "./candles.mjs";
import {
  HISTORY_START,
  etDate,
  etMinutes,
  todayET,
  tradingDays,
} from "../../public/tools/gex-trainer/rules.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "../../public/data/gex");
const BASE = process.env.LEVELS_API_BASE || "https://api.tanukitrade.com";
const KEY = process.env.TANUKI_API_KEY || "";
const SYMBOLS = ["SPY", "QQQ", "SPX", "NDX"];
const BOOKS = [
  ["all", "ALL"],
  ["dte0", "0"],
];
const KEEP = ["P1", "pT", "HVL", "cT", "C1", "P2", "P3", "C2", "C3"];

function args(argv) {
  const out = { mode: "daily", session: "auto", from: HISTORY_START, to: "today", force: false, replaceSample: false };
  for (const raw of argv) {
    const [k, v] = raw.replace(/^--/, "").split("=");
    if (k === "mode") out.mode = v;
    else if (k === "session") out.session = v;
    else if (k === "from") out.from = v;
    else if (k === "to") out.to = v;
    else if (k === "force") out.force = true;
    else if (k === "replace-sample") out.replaceSample = true;
    else throw new Error(`Unknown argument --${k}`);
  }
  if (out.to === "today") out.to = todayET();
  return out;
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function sessionAuto(now = new Date()) {
  const minute = etMinutes(now.toISOString());
  if (minute >= 8 * 60 + 50 && minute <= 9 * 60 + 25) return "premarket";
  if (minute >= 9 * 60 + 30 && minute <= 10 * 60 + 10) return "open";
  if (minute >= 16 * 60 + 10 && minute <= 18 * 60 + 30) return "close";
  return null;
}

function safe(text) {
  return String(text)
    .replace(/tanuki\w*/gi, "levels-provider")
    .replace(/yahoo\.com/gi, "candle-source")
    .replace(/\s+/g, " ")
    .slice(0, 240);
}

async function post(path, body, attempt = 0) {
  const response = await fetch(`${BASE}${path}`, {
    method: "POST",
    headers: {
      authorization: `Bearer ${KEY}`,
      "content-type": "application/json",
      accept: "application/json",
    },
    body: JSON.stringify(body),
  });
  if (response.status === 429 || response.status === 503) {
    const wait = Number(response.headers.get("retry-after") || 2);
    if (attempt >= 4) throw new Error(`${path} kept returning ${response.status}`);
    await sleep(Math.min(wait, 30) * 1000);
    return post(path, body, attempt + 1);
  }
  const payload = await response.json().catch(() => ({}));
  if (response.status === 422) {
    const code = payload.error?.code || payload.code || "";
    if (code === "UNKNOWN_SYMBOL" || code === "UNKNOWN_EXPIRY") {
      return { unknown: true, code, items: [] };
    }
  }
  if (!response.ok || payload.ok === false) {
    throw new Error(safe(`${path} ${response.status} ${payload.error?.code || ""}`));
  }
  return payload;
}

async function pages(path, body) {
  const items = [];
  let cursor;
  for (let i = 0; i < 20; i++) {
    const payload = await post(path, cursor ? { ...body, cursor } : body);
    if (payload.unknown) return payload;
    items.push(...(payload.data?.items || []));
    cursor = payload.meta?.next_cursor;
    if (!cursor) break;
    await sleep(200);
  }
  return { items };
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

async function loadRows(history, symbol, expiry, date) {
  const prefix = history ? "/api/v1/history" : "/api/v1";
  const body = { symbol, expiry, method: "cumulative" };
  if (history) body.snapshot_date = date;
  const routes = [
    [`${prefix}/gamma/key-levels/primary`, "primary"],
    [`${prefix}/gamma/key-levels/secondary`, "secondary"],
    [`${prefix}/gamma/profile-states`, "profile"],
    [`${prefix}/gamma/net-exposures`, "exposure"],
  ];
  const bags = {};
  for (const [path] of routes) {
    const payload = await pages(path, body);
    if (payload.unknown) return payload;
    bags[path] = payload.items || [];
    await sleep(200);
  }
  const byAt = new Map();
  function slot(row) {
    const at = row.snapshot_at;
    if (!at) return null;
    if (!byAt.has(at)) {
      byAt.set(at, {
        at,
        m: etMinutes(at),
        sessions: Array.isArray(row.sessions) ? row.sessions : [],
        spot: row.spot_price ?? null,
        book: blankBook(),
      });
    }
    const item = byAt.get(at);
    if (row.sessions?.length) item.sessions = [...new Set([...item.sessions, ...row.sessions])];
    if (row.spot_price != null) item.spot = row.spot_price;
    return item;
  }
  for (const [path, kind] of routes) {
    for (const row of bags[path] || []) {
      const item = slot(row);
      if (!item) continue;
      if (kind === "primary" || kind === "secondary") {
        Object.assign(item.book.levels, keepLevels(row.levels));
      } else if (kind === "profile" && row.profile) {
        item.book.state = row.profile.state || null;
        item.book.polarity = row.profile.polarity || null;
        item.book.isBroken = row.profile.is_broken ?? null;
      } else if (kind === "exposure" && row.exposure) {
        item.book.netGex = row.exposure.net_gex ?? null;
        item.book.netGexPrev = row.exposure.net_gex_prev_close ?? null;
      }
    }
  }
  return { snapshots: [...byAt.values()].filter((s) => s.m != null).sort((a, b) => a.m - b.m) };
}

function readBoxes(payload, date) {
  const boxes = [];
  for (const item of payload.items || []) {
    const snaps = item.snapshots;
    if (snaps && !Array.isArray(snaps)) {
      for (const kind of ["eod", "pre", "open"]) {
        const row = snaps[kind];
        if (!row || row.em_upper == null || row.em_lower == null) continue;
        const at = row.snapshot_at;
        if (!at || etDate(at) !== date) continue;
        boxes.push({
          at,
          m: etMinutes(at),
          kind,
          low: Number(row.em_lower),
          high: Number(row.em_upper),
          spot: row.spot_price ?? null,
        });
      }
    }
    for (const change of item.changes || []) {
      if (change.em_upper == null || change.em_lower == null || !change.snapshot_at) continue;
      if (etDate(change.snapshot_at) !== date) continue;
      boxes.push({
        at: change.snapshot_at,
        m: etMinutes(change.snapshot_at),
        kind: change.trigger || "change",
        low: Number(change.em_lower),
        high: Number(change.em_upper),
        spot: change.spot_price ?? null,
      });
    }
  }
  return boxes.filter((b) => b.m != null).sort((a, b) => a.m - b.m);
}

async function loadBoxes(history, symbol, date) {
  const path = history ? "/api/v1/history/range/0dte-box" : "/api/v1/range/0dte-box";
  const body = history ? { symbol, snapshot_date: date, mode: "separated" } : { symbol };
  const payload = await pages(path, body);
  if (payload.unknown) return [];
  let boxes = readBoxes(payload, date);
  if (history && !boxes.length) {
    const widest = await pages(path, { symbol, snapshot_date: date, mode: "widest_known" });
    boxes = readBoxes(widest, date);
  }
  return boxes;
}

async function providerBars(symbol, date) {
  let cursor;
  const rows = [];
  for (let i = 0; i < 8; i++) {
    const body = { symbol, timeframe: "15m", session: "regular", end_date: date };
    if (cursor) body.cursor = cursor;
    const payload = await post("/api/v1/technical/ohlcv", body);
    const items = payload.data?.items || payload.items || [];
    rows.push(...items);
    cursor = payload.meta?.next_cursor;
    if (!cursor) break;
    const oldest = items[items.length - 1]?.bar_at;
    if (oldest && etDate(oldest) < date) break;
    await sleep(200);
  }
  return barsFromProviderRows(rows, date);
}

function mergeList(existing, incoming, key) {
  const map = new Map();
  for (const row of existing || []) map.set(row[key], row);
  for (const row of incoming || []) map.set(row[key], { ...map.get(row[key]), ...row });
  return [...map.values()].sort((a, b) => a.m - b.m);
}

async function readDay(symbol, date) {
  try {
    return JSON.parse(await readFile(join(ROOT, symbol, `${date}.json`), "utf8"));
  } catch {
    return null;
  }
}

async function writeDay(file) {
  const path = join(ROOT, file.symbol, `${file.date}.json`);
  await mkdir(dirname(path), { recursive: true });
  await writeFile(path, `${JSON.stringify(file)}\n`);
}

async function oneDay(symbol, date, history, flags) {
  const existing = await readDay(symbol, date);
  if (existing?.sample && !flags.replaceSample) {
    console.log(`skip sample ${symbol} ${date}`);
    return "sample";
  }
  if (existing && !existing.sample && existing.snapshots?.length && existing.bars?.length && !flags.force && history) {
    console.log(`skip complete ${symbol} ${date}`);
    return "complete";
  }
  const books = {};
  let unknown = false;
  for (const [id, expiry] of BOOKS) {
    const loaded = await loadRows(history, symbol, expiry, date);
    if (loaded.unknown && loaded.code === "UNKNOWN_SYMBOL") {
      unknown = true;
      break;
    }
    if (loaded.unknown) {
      console.log(`no expiry ${expiry} for ${symbol} ${date}`);
      continue;
    }
    books[id] = loaded.snapshots;
  }
  if (unknown) return "unknown";
  const byAt = new Map();
  for (const [id, rows] of Object.entries(books)) {
    for (const row of rows) {
      if (!byAt.has(row.at)) {
        byAt.set(row.at, { at: row.at, m: row.m, sessions: row.sessions || [], spot: row.spot, books: {} });
      }
      const snap = byAt.get(row.at);
      snap.books[id] = row.book;
      if (row.sessions?.length) snap.sessions = [...new Set([...snap.sessions, ...row.sessions])];
      if (row.spot != null) snap.spot = row.spot;
    }
  }
  const snapshots = mergeList(existing?.sample ? [] : existing?.snapshots, [...byAt.values()], "at");
  let boxes = [];
  try {
    boxes = mergeList(existing?.sample ? [] : existing?.boxes, await loadBoxes(history, symbol, date), "at");
  } catch (error) {
    console.log(`box ${symbol} ${date}: ${safe(error.message)}`);
  }
  let bars = existing?.sample ? [] : existing?.bars || [];
  let barMinutes = existing?.sample ? 0 : existing?.barMinutes || 0;
  let candleSource = existing?.candleSource || "";
  try {
    const yahoo = await fetchYahooBars(symbol, date);
    if (yahoo.bars.length && (!barMinutes || yahoo.barMinutes < barMinutes)) {
      bars = yahoo.bars;
      barMinutes = yahoo.barMinutes;
      candleSource = "free-chart";
    }
  } catch (error) {
    console.log(`candles ${symbol} ${date}: ${safe(error.message)}`);
  }
  if (barMinutes > 15 || !bars.length) {
    try {
      const fine = await providerBars(symbol, date);
      if (fine.length >= 6 && (barMinutes > 15 || !bars.length)) {
        bars = fine;
        barMinutes = 15;
        candleSource = "levels-feed-15m";
      }
    } catch (error) {
      console.log(`15m ${symbol} ${date}: ${safe(error.message)}`);
    }
  }
  if (!snapshots.length && !bars.length) {
    console.log(`empty ${symbol} ${date}`);
    return "empty";
  }
  await writeDay({
    sample: false,
    notice: "",
    symbol,
    date,
    timezone: "America/New_York",
    barMinutes: barMinutes || null,
    candleSource,
    bars,
    boxes,
    snapshots,
  });
  console.log(`wrote ${symbol} ${date} snaps=${snapshots.length} bars=${bars.length} (${barMinutes || "?"}m)`);
  return "wrote";
}

async function rebuildManifest(notes) {
  const { readdir, readFile: read } = await import("node:fs/promises");
  const symbols = {};
  for (const symbol of SYMBOLS) {
    const dir = join(ROOT, symbol);
    let dates = [];
    try {
      dates = (await readdir(dir)).filter((name) => name.endsWith(".json")).map((name) => name.slice(0, 10)).sort();
    } catch {
      dates = [];
    }
    const sampleDates = [];
    for (const date of dates) {
      try {
        if (JSON.parse(await read(join(dir, `${date}.json`), "utf8")).sample === true) sampleDates.push(date);
      } catch {
        /* unreadable file stays listed, unmarked */
      }
    }
    symbols[symbol] = {
      dates,
      sampleDates,
      sample: dates.length > 0 && sampleDates.length === dates.length,
      note: dates.length ? "" : "No file yet. The fetch script tries this symbol when a key is set.",
    };
  }
  const through = todayET();
  const manifest = {
    sample: Object.values(symbols).some((s) => s.sample) && Object.values(symbols).every((s) => s.sample || !s.dates.length),
    notice: "Files marked sample in each day JSON are invented. A missing date has not been fetched.",
    historyStart: HISTORY_START,
    through,
    tradingDays: tradingDays(HISTORY_START, through),
    symbols,
    notes: notes.map(safe),
    candleNote: "1-minute bars when the free candle source still has them (about 30 days). 5-minute bars back about 60 days. Older sessions use 15-minute bars from the levels feed when a key is set, otherwise hourly bars.",
    generatedOn: through,
  };
  await mkdir(ROOT, { recursive: true });
  await writeFile(join(ROOT, "manifest.json"), `${JSON.stringify(manifest, null, 2)}\n`);
}

async function main() {
  const flags = args(process.argv.slice(2));
  if (!KEY) {
    console.log("TANUKI_API_KEY is not set. Skipping the fetch. Add that repo secret when you want real files. Sample files were left in place.");
    process.exit(0);
  }
  let dates = [];
  let history = true;
  if (flags.mode === "backfill") {
    dates = tradingDays(flags.from, flags.to);
    history = true;
  } else {
    const session = flags.session === "auto" ? sessionAuto() : flags.session;
    if (!session) {
      console.log("Outside the capture window. Nothing to do.");
      process.exit(0);
    }
    const date = todayET();
    if (!tradingDays(date, date).length) {
      console.log(`${date} is not a trading day. Nothing to do.`);
      process.exit(0);
    }
    dates = [date];
    history = session === "close";
    console.log(`daily session ${session} history=${history} ${date}`);
  }
  const notes = [];
  for (const date of dates) {
    for (const symbol of SYMBOLS) {
      try {
        const result = await oneDay(symbol, date, history, flags);
        if (result === "unknown") notes.push(`${symbol} is not on the levels feed`);
      } catch (error) {
        const message = safe(`${symbol} ${date}: ${error.message}`);
        notes.push(message);
        console.log(message);
      }
    }
  }
  await rebuildManifest(notes);
}

main().catch((error) => {
  console.error(safe(error.stack || error.message));
  process.exit(1);
});
