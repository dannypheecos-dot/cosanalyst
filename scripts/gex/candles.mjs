/**
 * Intraday candles from a free public chart endpoint.
 * History limits (measured 2026-12-06):
 *   1-minute: about 30 calendar days
 *   5-minute: about 60 calendar days
 *   1-hour: back through 2026-07-06
 * The levels feed, when a key is set, can fill older days with 15-minute bars.
 * This module is not shipped to the site. Do not copy its host names into public/.
 */
import { etDate, etMinutes } from "../../public/tools/gex-trainer/rules.mjs";

const HOST = "https://query1.finance.yahoo.com/v8/finance/chart/";

export const YAHOO_SYMBOLS = {
  SPY: "SPY",
  QQQ: "QQQ",
  SPX: "^GSPC",
  NDX: "^NDX",
};

export function etToUtcMs(isoDate, minutes) {
  const [y, m, d] = isoDate.split("-").map(Number);
  const guess = Date.UTC(y, m - 1, d, 0, minutes) + 5 * 3600 * 1000;
  const got = etMinutes(new Date(guess).toISOString());
  return guess - (got - minutes) * 60 * 1000;
}

function round(n) {
  return Math.round(Number(n) * 100) / 100;
}

export function barsFromChart(payload, date) {
  const result = payload?.chart?.result?.[0];
  const stamps = result?.timestamp || [];
  const quote = result?.indicators?.quote?.[0] || {};
  const bars = [];
  for (let i = 0; i < stamps.length; i++) {
    const iso = new Date(stamps[i] * 1000).toISOString();
    if (etDate(iso) !== date) continue;
    const minute = etMinutes(iso);
    if (minute == null || minute < 570 || minute > 959) continue;
    const o = quote.open?.[i];
    const h = quote.high?.[i];
    const l = quote.low?.[i];
    const c = quote.close?.[i];
    if ([o, h, l, c].some((v) => v == null || !Number.isFinite(Number(v)))) continue;
    bars.push([minute, round(o), round(h), round(l), round(c), Math.round(quote.volume?.[i] || 0)]);
  }
  bars.sort((a, b) => a[0] - b[0]);
  const dedup = [];
  for (const bar of bars) {
    if (dedup.length && dedup[dedup.length - 1][0] === bar[0]) dedup[dedup.length - 1] = bar;
    else dedup.push(bar);
  }
  return dedup;
}

export function barsFromProviderRows(rows, date) {
  const bars = [];
  for (const row of rows || []) {
    const stamp = row.bar_at || row.timestamp || row.t;
    if (!stamp) continue;
    const iso = typeof stamp === "number" ? new Date(stamp * 1000).toISOString() : stamp;
    if (etDate(iso) !== date) continue;
    const minute = etMinutes(iso);
    if (minute == null || minute < 570 || minute > 959) continue;
    const o = row.open ?? row.o;
    const h = row.high ?? row.h;
    const l = row.low ?? row.l;
    const c = row.close ?? row.c;
    if ([o, h, l, c].some((v) => v == null || !Number.isFinite(Number(v)))) continue;
    bars.push([minute, round(o), round(h), round(l), round(c), Math.round(row.volume ?? row.v ?? 0)]);
  }
  bars.sort((a, b) => a[0] - b[0]);
  return bars;
}

export function intervalMinutes(interval) {
  if (interval === "1m") return 1;
  if (interval === "5m") return 5;
  if (interval === "15m") return 15;
  if (interval === "60m" || interval === "1h") return 60;
  return 0;
}

async function getJson(url) {
  const response = await fetch(url, {
    headers: { "user-agent": "CosAnalyst-gex-fetch/1.0", accept: "application/json" },
  });
  if (response.status === 422) return null;
  if (!response.ok) {
    const text = await response.text();
    throw new Error(`candle http ${response.status} ${text.slice(0, 120)}`);
  }
  return response.json();
}

export async function fetchYahooBars(symbol, date) {
  const mapped = YAHOO_SYMBOLS[symbol] || symbol;
  const start = Math.floor(etToUtcMs(date, 570) / 1000);
  const end = Math.floor(etToUtcMs(date, 970) / 1000);
  const tries = ["1m", "5m", "60m"];
  let best = null;
  for (const interval of tries) {
    const url = `${HOST}${encodeURIComponent(mapped)}?period1=${start}&period2=${end}&interval=${interval}&includePrePost=false`;
    let payload;
    try {
      payload = await getJson(url);
    } catch (error) {
      if (!best) throw error;
      break;
    }
    if (!payload) continue;
    const bars = barsFromChart(payload, date);
    const minutes = intervalMinutes(interval);
    const full = minutes === 1 ? bars.length >= 300 : minutes === 5 ? bars.length >= 60 : bars.length >= 6;
    const pick = { bars, barMinutes: minutes, source: "yahoo-chart" };
    if (!best || (pick.barMinutes < best.barMinutes && pick.bars.length > 10)) best = pick;
    if (full) return pick;
  }
  return best || { bars: [], barMinutes: 0, source: "yahoo-chart" };
}
