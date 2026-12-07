/**
 * Write public trainer files from the Cboe delayed chain plus public candles.
 * Does not read a private levels feed. A blocked chain host leaves existing
 * files alone and exits 0.
 *
 *   node scripts/gex/cboe-capture.mjs
 *   node scripts/gex/cboe-capture.mjs --SPY=/tmp/cboe-spy.network-response
 */
import { mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { fetchYahooBars } from "./candles.mjs";
import { CHAIN_CODES, dayFromChain } from "./cboe-gex.mjs";
import { tradingDays, todayET } from "../../public/tools/gex-trainer/rules.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "../../public/data/gex");
const SYMBOLS = ["SPY", "QQQ", "SPX", "NDX"];
const HOST = "https://cdn-api.cboe.com/api/global/delayed_quotes/options/";

function args(argv) {
  const files = {};
  for (const raw of argv) {
    const [key, value] = raw.replace(/^--/, "").split("=");
    if (SYMBOLS.includes(key) && value) files[key] = value;
    else throw new Error(`Unknown argument --${key}`);
  }
  return files;
}

async function readChain(symbol, file) {
  if (file) return JSON.parse(await readFile(file, "utf8"));
  const url = `${HOST}${CHAIN_CODES[symbol]}.json`;
  const response = await fetch(url, {
    headers: {
      accept: "application/json",
      "user-agent": "CosAnalyst-cboe-chain/1.0",
      referer: "https://www.cboe.com/",
    },
  });
  const text = await response.text();
  if (!response.ok || !text.trim().startsWith("{")) {
    throw new Error(`chain host returned ${response.status} for ${symbol}`);
  }
  return JSON.parse(text);
}

async function writeJson(path, value) {
  await mkdir(dirname(path), { recursive: true });
  await writeFile(path, `${JSON.stringify(value, null, 2)}\n`);
}

async function rebuildManifest() {
  const symbols = {};
  for (const symbol of SYMBOLS) {
    let dates = [];
    try {
      dates = (await readdir(join(ROOT, symbol)))
        .filter((name) => name.endsWith(".json"))
        .map((name) => name.slice(0, 10))
        .sort();
    } catch {
      dates = [];
    }
    symbols[symbol] = {
      dates,
      sampleDates: [],
      sample: false,
      note: dates.length ? "" : "No public chain file yet.",
    };
  }
  const through = todayET();
  await writeJson(join(ROOT, "manifest.json"), {
    sample: false,
    notice: "Levels are calculated from the public option chain. A missing date has not been captured. Invented sample tapes are not published.",
    historyStart: "2026-07-06",
    through,
    tradingDays: tradingDays("2026-07-06", through),
    symbols,
    candleNote: "1-minute bars for about the last 30 days, 5-minute bars for about 60 days, hourly bars before that.",
    generatedOn: through,
  });
}

async function main() {
  const files = args(process.argv.slice(2));
  const notes = [];
  for (const symbol of SYMBOLS) {
    let chain;
    try {
      chain = await readChain(symbol, files[symbol]);
    } catch (error) {
      notes.push(`${symbol}: ${error.message}`);
      console.log(`${symbol}: ${error.message}`);
      continue;
    }
    const draft = dayFromChain(symbol, chain, { bars: [], barMinutes: null });
    if (!draft) {
      notes.push(`${symbol}: chain had no spot or timestamp`);
      continue;
    }
    try {
      const candles = await fetchYahooBars(symbol, draft.date);
      draft.bars = candles.bars;
      draft.barMinutes = candles.barMinutes || null;
      draft.candleSource = candles.bars.length ? "public-chart" : "";
    } catch (error) {
      notes.push(`${symbol} candles: ${error.message}`);
    }
    const book = draft.snapshots[0].books.all;
    await writeJson(join(ROOT, symbol, `${draft.date}.json`), draft);
    console.log(
      `wrote ${symbol} ${draft.date} bars=${draft.bars.length} flip=${book.levels.HVL?.strike ?? "-"} call=${book.levels.C1?.strike ?? "-"} put=${book.levels.P1?.strike ?? "-"}`,
    );
  }
  const removed = [
    ["SPY", "2026-12-03"],
    ["QQQ", "2026-12-03"],
    ["SPY", "2026-12-04"],
    ["QQQ", "2026-12-04"],
  ];
  for (const [symbol, date] of removed) {
    const path = join(ROOT, symbol, `${date}.json`);
    try {
      const existing = JSON.parse(await readFile(path, "utf8"));
      if (existing.sample === true) {
        await rm(path);
        console.log(`removed sample ${symbol} ${date}`);
      }
    } catch {
      /* already gone or replaced */
    }
  }
  await rebuildManifest();
  if (notes.length && !process.argv.some((arg) => arg.startsWith("--SPY=") || arg.startsWith("--QQQ="))) {
    console.log(notes.join("\n"));
  }
}

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
