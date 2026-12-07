/**
 * Gamma flip, call wall, and put wall from a public Cboe delayed option chain.
 * No vendor map. The chain is gamma and open interest only.
 *
 * Sign: calls add gamma, puts subtract it. That is the usual dealer-short
 * convention. Dollar gamma for a 1% move is
 * gamma * open interest * 100 * spot^2 * 0.01.
 * The flip is the strike nearest the spot where cumulative net gamma,
 * summed from the lowest strike up, changes sign. A cross farther than
 * 5% from the spot is treated as noise, and the print has no flip.
 */
import { etDate } from "../../public/tools/gex-trainer/rules.mjs";

export const CHAIN_ROOTS = {
  SPY: ["SPY"],
  QQQ: ["QQQ"],
  SPX: ["SPX", "SPXW"],
  NDX: ["NDX", "NDXP"],
};

export const CHAIN_CODES = {
  SPY: "SPY",
  QQQ: "QQQ",
  SPX: "_SPX",
  NDX: "_NDX",
};

const CONTRACT = /^(.*?)(\d{6})([CP])(\d{8})$/;

export function parseContract(symbol) {
  const match = String(symbol || "").match(CONTRACT);
  if (!match) return null;
  const [, root, yymmdd, side, strikeRaw] = match;
  const strike = Number(strikeRaw) / 1000;
  if (!root || !Number.isFinite(strike)) return null;
  return {
    root,
    expiry: `20${yymmdd.slice(0, 2)}-${yymmdd.slice(2, 4)}-${yymmdd.slice(4, 6)}`,
    call: side === "C",
    strike,
  };
}

export function sessionDateFromChainTimestamp(timestamp) {
  const raw = String(timestamp || "").trim();
  if (!raw) return null;
  const iso = /[zZ]|[+-]\d{2}:?\d{2}$/.test(raw) ? raw : `${raw.replace(" ", "T")}Z`;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return null;
  return etDate(date.toISOString());
}

export function contractGex(gamma, openInterest, spot, call) {
  const g = Number(gamma);
  const oi = Number(openInterest);
  const px = Number(spot);
  if (!Number.isFinite(g) || !Number.isFinite(oi) || !Number.isFinite(px)) return 0;
  if (g <= 0 || oi <= 0 || px <= 0) return 0;
  const dollars = g * oi * 100 * px * px * 0.01;
  return call ? dollars : -dollars;
}

function rowsFor(contracts, spot, roots, expiry) {
  const byStrike = new Map();
  for (const contract of contracts || []) {
    const parsed = parseContract(contract.option);
    if (!parsed || !roots.includes(parsed.root)) continue;
    if (expiry && parsed.expiry !== expiry) continue;
    const gex = contractGex(contract.gamma, contract.open_interest, spot, parsed.call);
    if (!gex) continue;
    const row = byStrike.get(parsed.strike) || { strike: parsed.strike, call: 0, put: 0, net: 0 };
    if (parsed.call) row.call += gex;
    else row.put += gex;
    row.net += gex;
    byStrike.set(parsed.strike, row);
  }
  return [...byStrike.values()].sort((a, b) => a.strike - b.strike);
}

function gammaFlip(rows, spot) {
  let cumulative = 0;
  let prev = 0;
  let flip = null;
  let best = Infinity;
  for (const row of rows) {
    prev = cumulative;
    cumulative += row.net;
    if (prev === 0 || cumulative === 0 || prev > 0 === cumulative > 0) continue;
    const distance = Math.abs(row.strike - spot);
    if (distance < best) {
      best = distance;
      flip = row.strike;
    }
  }
  if (flip == null || !Number.isFinite(spot) || spot <= 0) return null;
  if (Math.abs(flip - spot) / spot > 0.05) return null;
  return flip;
}

function level(strike, weight) {
  if (strike == null || !Number.isFinite(strike)) return null;
  return { strike, weight: Number.isFinite(weight) ? Math.round(weight / 1e6) : null };
}

export function bookFromContracts(contracts, spot, roots, expiry) {
  const rows = rowsFor(contracts, spot, roots, expiry);
  const callRows = [...rows].filter((row) => row.call > 0).sort((a, b) => b.call - a.call);
  const putRows = [...rows].filter((row) => row.put < 0).sort((a, b) => a.put - b.put);
  const levels = {};
  const call1 = level(callRows[0]?.strike, callRows[0]?.call);
  const call2 = level(callRows[1]?.strike, callRows[1]?.call);
  const put1 = level(putRows[0]?.strike, putRows[0]?.put);
  const put2 = level(putRows[1]?.strike, putRows[1]?.put);
  const flip = level(gammaFlip(rows, spot), null);
  if (put1) levels.P1 = put1;
  if (put2) levels.P2 = put2;
  if (flip) levels.HVL = flip;
  if (call1) levels.C1 = call1;
  if (call2) levels.C2 = call2;
  const netGex = rows.reduce((sum, row) => sum + row.net, 0);
  return {
    netGex: rows.length ? netGex : null,
    netGexPrev: null,
    state: null,
    polarity: netGex > 0 ? "positive" : netGex < 0 ? "negative" : null,
    isBroken: null,
    levels,
  };
}

export function chainSpot(chain) {
  const data = chain?.data || chain || {};
  const spot = Number(data.current_price);
  return Number.isFinite(spot) && spot > 0 ? spot : null;
}

export function chainContracts(chain) {
  const data = chain?.data || chain || {};
  return Array.isArray(data.options) ? data.options : [];
}

/** One closing print. The public chain is not an intraday series. */
export function dayFromChain(symbol, chain, bars = []) {
  const spot = chainSpot(chain);
  const session = sessionDateFromChainTimestamp(chain?.timestamp);
  if (!spot || !session) return null;
  const roots = CHAIN_ROOTS[symbol] || [symbol];
  const contracts = chainContracts(chain);
  const at = `${session}T15:59:00-05:00`;
  return {
    sample: false,
    notice:
      "One public option-chain print for this session, quoted at the close. The gamma flip, call wall, and put wall are calculated here from gamma and open interest. Candles are the public chart. This is not an intraday series, and it is not financial advice.",
    symbol,
    date: session,
    timezone: "America/New_York",
    barMinutes: bars.barMinutes || null,
    candleSource: bars.bars?.length ? "public-chart" : "",
    bars: bars.bars || [],
    boxes: [],
    snapshots: [
      {
        at,
        m: 15 * 60 + 59,
        sessions: ["close"],
        spot,
        books: {
          all: bookFromContracts(contracts, spot, roots),
          dte0: bookFromContracts(contracts, spot, roots, session),
        },
      },
    ],
  };
}
