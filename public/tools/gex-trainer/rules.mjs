/**
 * Pure rules for the GEX replay trainer.
 * No network, no DOM. The page and the node tests both load this file.
 * Public copy must not name a data vendor.
 */

export const HISTORY_START = "2026-07-06";

/** NYSE full closures. Early-close days stay in the calendar. */
export const HOLIDAYS = new Set([
  "2026-01-01",
  "2026-01-19",
  "2026-02-16",
  "2026-04-03",
  "2026-05-25",
  "2026-06-19",
  "2026-07-03",
  "2026-09-07",
  "2026-11-26",
  "2026-12-25",
  "2027-01-01",
  "2027-01-18",
  "2027-02-15",
  "2027-03-26",
  "2027-05-31",
  "2027-06-18",
  "2027-07-05",
  "2027-09-06",
  "2027-11-25",
  "2027-12-24",
]);

export const LEVEL_NAMES = {
  P1: "put wall",
  P2: "second put wall",
  P3: "third put wall",
  pT: "lower edge of the flip zone",
  HVL: "gamma flip",
  cT: "upper edge of the flip zone",
  C1: "call wall",
  C2: "second call wall",
  C3: "third call wall",
};

export const PRIMARY_IDS = ["P1", "C1", "HVL"];
export const SECONDARY_IDS = ["pT", "cT", "P2", "C2", "P3", "C3"];
export const TRACKED_IDS = PRIMARY_IDS.concat(SECONDARY_IDS);

const WALL_IDS = new Set(["P1", "P2", "P3", "C1", "C2", "C3"]);

export function todayET(now = new Date()) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/New_York",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

export function etMinutes(iso, nowFallback) {
  const date = iso ? new Date(iso) : nowFallback;
  if (!date || Number.isNaN(date.getTime())) return null;
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/New_York",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);
  const hour = Number(parts.find((p) => p.type === "hour").value);
  const minute = Number(parts.find((p) => p.type === "minute").value);
  return hour * 60 + minute;
}

export function etDate(iso) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/New_York",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date(iso));
}

export function isTradingDay(iso) {
  if (!iso || iso < HISTORY_START) return false;
  if (HOLIDAYS.has(iso)) return false;
  const [y, m, d] = iso.split("-").map(Number);
  const wd = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
  return wd !== 0 && wd !== 6;
}

export function tradingDays(from, to) {
  const out = [];
  const cur = new Date(`${from}T12:00:00Z`);
  const end = new Date(`${to}T12:00:00Z`);
  while (cur <= end) {
    const iso = cur.toISOString().slice(0, 10);
    if (isTradingDay(iso)) out.push(iso);
    cur.setUTCDate(cur.getUTCDate() + 1);
  }
  return out;
}

export function fmtMin(m) {
  if (m == null || !Number.isFinite(m)) return "--:-- ET";
  const h24 = Math.floor(m / 60);
  const mm = m % 60;
  const ap = h24 >= 12 ? "PM" : "AM";
  const h12 = h24 % 12 || 12;
  return `${h12}:${String(mm).padStart(2, "0")} ${ap} ET`;
}

export function fmtPx(n) {
  if (n == null || !Number.isFinite(Number(n))) return "—";
  return Number(n).toFixed(2);
}

export function fmtGex(n) {
  if (n == null || !Number.isFinite(Number(n))) return "unknown";
  const v = Number(n);
  const sign = v > 0 ? "+" : v < 0 ? "-" : "";
  const a = Math.abs(v);
  if (a >= 1e9) return `${sign}${(a / 1e9).toFixed(2)}B`;
  if (a >= 1e6) return `${sign}${(a / 1e6).toFixed(1)}M`;
  if (a >= 1e3) return `${sign}${(a / 1e3).toFixed(0)}K`;
  return `${sign}${a.toFixed(0)}`;
}

/**
 * Near zero means the print is under 8% of the prior close's absolute size.
 * That cutoff is a reading aid, not a market rule.
 */
export function gammaSign(net, prev) {
  if (net == null || !Number.isFinite(Number(net))) return "unknown";
  const n = Number(net);
  if (n === 0) return "flat";
  if (prev != null && Number.isFinite(Number(prev)) && Math.abs(Number(prev)) > 0) {
    if (Math.abs(n) <= 0.08 * Math.abs(Number(prev))) return "flat";
  }
  return n > 0 ? "positive" : "negative";
}

export function bookLabel(id) {
  return id === "dte0" ? "same-day book" : "all-expiry book";
}

export function levelName(id) {
  return LEVEL_NAMES[id] || id;
}

export function preSnapshot(day) {
  const snaps = day.snapshots || [];
  return snaps.find((s) => (s.sessions || []).includes("pre"))
    || [...snaps].reverse().find((s) => s.m < 570)
    || null;
}

export function openSnapshot(day) {
  const snaps = day.snapshots || [];
  return snaps.find((s) => (s.sessions || []).includes("open"))
    || snaps.find((s) => s.m >= 570 && s.m <= 610)
    || null;
}

/** Snapshots the clock is allowed to see. Later prints stay hidden. */
export function visibleSnapshots(snapshots, minute, lock) {
  const list = snapshots || [];
  const pre = list.find((s) => (s.sessions || []).includes("pre")) || list[0] || null;
  const open = list.find((s) => (s.sessions || []).includes("open")) || null;
  if (lock === "pre") {
    if (!pre || pre.m > minute) return [];
    return [pre];
  }
  if (lock === "open") {
    if (open && minute >= open.m) return [open];
    if (pre && pre.m <= minute) return [pre];
    return list.filter((s) => s.m <= minute).slice(0, 1);
  }
  return list.filter((s) => s.m <= minute);
}

export function activeSnapshot(snapshots, minute, lock) {
  const vis = visibleSnapshots(snapshots, minute, lock);
  return vis.length ? vis[vis.length - 1] : null;
}

export function priorSnapshot(snapshots, minute, lock) {
  if (lock === "pre") return null;
  const active = activeSnapshot(snapshots, minute, lock);
  if (!active) return null;
  const idx = (snapshots || []).indexOf(active);
  if (lock === "open") {
    const pre = (snapshots || []).find((s) => (s.sessions || []).includes("pre"));
    return pre && pre !== active ? pre : null;
  }
  return idx > 0 ? snapshots[idx - 1] : null;
}

export function boxAt(boxes, minute) {
  let pick = null;
  for (const box of boxes || []) {
    if (box.m <= minute) pick = box;
  }
  return pick;
}

export function regimeLine(sign, above) {
  if (sign === "positive" && above === true) {
    return "Positive gamma, above the flip: expect chop and mean reversion. Fade a wall only after order flow confirms the push is failing.";
  }
  if (sign === "negative" && above === false) {
    return "Negative gamma, below the flip: expect a trend and a wider range. Walls are more likely to break. Look for continuation only if aggressive order flow holds beyond the level.";
  }
  if (sign === "positive" && above === false) {
    return "Positive gamma, but price is below the flip. The book still leans toward calming hedges, yet price is already on the faster side of the flip. Expect a messy open until price gets back above the flip or the sign changes.";
  }
  if (sign === "negative" && above === true) {
    return "Negative gamma, but price is still above the flip. The book can amplify a move, yet a trend is not confirmed just because gamma is negative. Losing the flip is the line that would change the day type.";
  }
  if (sign === "flat") {
    return "Net gamma is near flat, so this is a mixed day. Do not force a chop script or a trend script. Wait until price picks a side of the flip and the next print shows a clearer sign.";
  }
  return "The gamma sign or the flip is missing on this print, so there is no day type to lean on yet.";
}

export function dayRegime(day, minute) {
  const open = openSnapshot(day);
  const pre = preSnapshot(day);
  const useOpen = !!(open && minute >= open.m);
  const snap = useOpen ? open : pre;
  if (!snap) return null;
  const book = snap.books?.all || snap.books?.dte0;
  if (!book) return null;
  const hvl = book.levels?.HVL?.strike ?? null;
  const first = (day.bars || []).find((b) => b.m >= 570);
  const px = first ? first.o : snap.spot;
  const above = hvl == null || px == null ? null : px > hvl;
  const sign = gammaSign(book.netGex, book.netGexPrev);
  const dte = snap.books?.dte0;
  const dteSign = dte ? gammaSign(dte.netGex, dte.netGexPrev) : null;
  return {
    sign,
    above,
    when: useOpen ? "open" : "pre",
    hvl,
    px,
    netGex: book.netGex,
    dteSign,
    line: regimeLine(sign, above),
  };
}

function sideOf(strike, spot) {
  if (strike == null || spot == null) return 0;
  if (strike > spot + 0.001) return 1;
  if (strike < spot - 0.001) return -1;
  return 0;
}

function collectMoves(prev, next) {
  const moves = [];
  for (const bookId of ["dte0", "all"]) {
    const a = prev.books?.[bookId];
    const b = next.books?.[bookId];
    if (!a || !b) continue;
    for (const id of TRACKED_IDS) {
      const from = a.levels?.[id]?.strike;
      const to = b.levels?.[id]?.strike;
      if (from == null && to == null) continue;
      if (from === to) continue;
      moves.push({
        bookId,
        id,
        name: levelName(id),
        from: from ?? null,
        to: to ?? null,
      });
    }
  }
  return moves;
}

function signPair(prev, next, bookId) {
  const a = prev.books?.[bookId];
  const b = next.books?.[bookId];
  if (!a || !b) return null;
  return {
    prev: gammaSign(a.netGex, a.netGexPrev),
    next: gammaSign(b.netGex, b.netGexPrev),
  };
}

/**
 * Why templates, in priority order. The card uses the first match and
 * still mentions the other facts in the "what changed" line.
 */
export function classifyWhy(prev, next) {
  const moves = collectMoves(prev, next);
  const spotPrev = Number(prev.spot);
  const spot = Number(next.spot);
  const spotDown = spot < spotPrev - 0.01;
  const spotUp = spot > spotPrev + 0.01;
  const signs = ["all", "dte0"].map((id) => signPair(prev, next, id)).filter(Boolean);
  const regimeFlip = signs.some((s) =>
    (s.prev === "positive" && s.next === "negative")
    || (s.prev === "negative" && s.next === "positive"));
  const regimeFlat = signs.some((s) => s.prev !== "flat" && s.prev !== "unknown" && s.next === "flat");

  const hvlMove = moves.find((m) => m.id === "HVL");
  const hvlPrev = prev.books?.all?.levels?.HVL?.strike ?? prev.books?.dte0?.levels?.HVL?.strike;
  const hvlNext = next.books?.all?.levels?.HVL?.strike ?? next.books?.dte0?.levels?.HVL?.strike;
  const flipRef = hvlPrev ?? hvlNext;
  const flipCross = flipRef != null
    && Number.isFinite(spotPrev)
    && Number.isFinite(spot)
    && (spotPrev - flipRef) * (spot - (hvlNext ?? flipRef)) < 0;

  const overrun = moves.find((m) => {
    if (!WALL_IDS.has(m.id) || m.from == null || m.to == null) return false;
    const before = sideOf(m.from, spotPrev);
    const after = sideOf(m.to, spot);
    return before !== 0 && after !== 0 && before !== after;
  });

  const following = moves.find((m) => {
    if (!WALL_IDS.has(m.id) || m.from == null || m.to == null) return false;
    if (overrun && overrun.bookId === m.bookId && overrun.id === m.id) return false;
    const before = sideOf(m.from, spotPrev);
    const after = sideOf(m.to, spot);
    if (before === 0 || before !== after) return false;
    const down = m.to < m.from - 0.001 && spotDown;
    const up = m.to > m.from + 0.001 && spotUp;
    return down || up;
  });

  const flipUnchanged = !hvlMove && (hvlPrev != null || hvlNext != null);

  let why = "none";
  if (regimeFlip) why = "regime-flip";
  else if (regimeFlat) why = "regime-flat";
  else if (flipCross) why = "flip-cross";
  else if (overrun) why = "overrun";
  else if (following) why = "following";
  else if (hvlMove) why = "flip-moved";
  else if (moves.length && flipUnchanged) why = "flip-unchanged";
  else if (moves.length) why = "other";

  const bias = spotDown ? "down" : spotUp ? "up" : "flat";
  return { why, moves, bias, overrun, following, flipCross, regimeFlip, regimeFlat, flipUnchanged, hvlMove };
}

export function learnHref(why) {
  if (why === "following" || why === "overrun" || why === "other") return "/learn/gex-101/#key-levels";
  if (why === "regime-flip" || why === "regime-flat" || why === "flip-cross" || why === "flip-unchanged" || why === "flip-moved") {
    return "/learn/gex-101/#chop-or-trend";
  }
  return "/learn/gex-101/#what-gamma-is";
}

function whyText(info, prev, next) {
  const flip = next.books?.all?.levels?.HVL?.strike ?? next.books?.dte0?.levels?.HVL?.strike;
  if (info.why === "regime-flip") {
    return "The sign of total gamma flipped. Positive gamma means dealers tend to buy dips and sell rips, which calms price. Negative gamma means they tend to sell into drops and buy into rallies, which speeds price up. The job of the hedge just changed.";
  }
  if (info.why === "regime-flat") {
    return "Net gamma faded to near flat. Near flat means a mixed day: not a clean chop day and not a clean trend day. The regime has not picked a side.";
  }
  if (info.why === "flip-cross") {
    return `Price crossed the gamma flip${flip != null ? ` (${fmtPx(flip)})` : ""}. The gamma flip is the price where dealer hedging switches from calming the market to amplifying it. The day type may be changing.`;
  }
  if (info.why === "overrun") {
    const m = info.overrun;
    return `The ${m.name} jumped to the other side of price, from ${fmtPx(m.from)} to ${fmtPx(m.to)}. The old wall was overrun. It is no longer a floor or a ceiling in front of price.`;
  }
  if (info.why === "following") {
    const m = info.following;
    const down = m.to < m.from;
    return `The ${m.name} is following price, from ${fmtPx(m.from)} to ${fmtPx(m.to)}. Dealers are re-hedging as new same-day puts or calls trade, so the ${down ? "floor is being dragged lower and sellers are in control for now" : "ceiling is being dragged higher and buyers are in control for now"}.`;
  }
  if (info.why === "flip-moved") {
    const m = info.hvlMove;
    return `The gamma flip itself moved from ${fmtPx(m.from)} to ${fmtPx(m.to)}. The gamma flip is the price where dealer hedging switches from calming the market to amplifying it. A small tick in the flip is not, by itself, a new trend.`;
  }
  if (info.why === "flip-unchanged") {
    return "The gamma flip did not move. The price where dealer hedging switches from calming the market to amplifying it is the same, so the regime has not changed just because a wall slid.";
  }
  return "A level moved. Read it as a map update, not as an order.";
}

function watchText(info, prev, next) {
  const book = next.books?.all || next.books?.dte0 || {};
  const flip = book.levels?.HVL?.strike;
  const put = book.levels?.P1?.strike;
  const call = book.levels?.C1?.strike;
  const sign = gammaSign(book.netGex, book.netGexPrev);
  const oldPut = info.following && String(info.following.id).startsWith("P") ? info.following.from : put;
  const oldWall = info.overrun ? info.overrun.from : null;

  if (info.why === "following" && info.bias === "down" && sign !== "positive") {
    return `Negative gamma, and support keeps moving down: favor continuation lower. A bounce into the old put wall (${fmtPx(oldPut)}) is where a short would be considered only if order flow shows sellers stepping back in. If price reclaims the gamma flip (${fmtPx(flip)}), the trend idea is wrong.`;
  }
  if (info.why === "following" && info.bias === "up" && sign !== "negative") {
    return `The call wall is being dragged up with price. A fade of the new call wall (${fmtPx(call)}) would be considered only if the push fails and price falls back inside. If price accepts above that wall and holds, the fade is wrong.`;
  }
  if (info.why === "following") {
    return `A wall is moving with price. Watch whether the next bars hold beyond the new ${info.following.name} (${fmtPx(info.following.to)}). If price gets back through the old print (${fmtPx(info.following.from)}) and stays there, the "wall is following" idea is wrong.`;
  }
  if (info.why === "overrun") {
    return `Do not keep using ${fmtPx(oldWall)} as a floor or a ceiling in front of you. Continuation with the break would be considered only if price holds beyond that old strike. If price gets back through ${fmtPx(oldWall)} and holds, the break idea is wrong.`;
  }
  if (info.why === "flip-cross" && info.bias === "down") {
    return `A trend idea would be considered only if price holds under the gamma flip (${fmtPx(flip)}). If price reclaims the flip and holds above it, that trend idea is wrong.`;
  }
  if (info.why === "flip-cross") {
    return `Watch which side of the gamma flip (${fmtPx(flip)}) the next bars accept. If price crosses back within the next few bars, the "day type changed" idea is wrong.`;
  }
  if (info.why === "regime-flip" && sign === "negative") {
    return `A trend script would be considered only if price is also below the gamma flip (${fmtPx(flip)}). If the next print flips back to positive, or price reclaims the flip, the new trend idea is wrong.`;
  }
  if (info.why === "regime-flip") {
    return `The hedge job changed. A fade-the-edges script would be considered only while the sign stays positive and price holds above the flip (${fmtPx(flip)}). If the next print turns negative, or price loses the flip, that fade idea is wrong.`;
  }
  if (info.why === "regime-flat") {
    return "Wait for the next print before you pick chop or trend. If you force a fade or a chase before that print, you are guessing, and the idea is wrong as soon as the next sign disagrees.";
  }
  if (info.why === "flip-unchanged" && sign === "positive") {
    return `Keep the chop script while price is between the put wall (${fmtPx(put)}) and the call wall (${fmtPx(call)}). If price accepts outside that range, or the next print moves the gamma flip, the chop idea is wrong.`;
  }
  if (info.why === "flip-unchanged" && sign === "negative") {
    return `Keep the trend script while price stays on this side of the gamma flip (${fmtPx(flip)}). If price reclaims the flip, the trend idea is wrong.`;
  }
  return `Treat this as a map change, not a signal. If the next print puts the level back, the story you just told yourself is wrong. Not a prediction.`;
}

export function buildCoach(prev, next, price, box) {
  if (!prev || !next) return null;
  const info = classifyWhy(prev, next);
  if (info.why === "none") return null;
  const bits = info.moves.slice(0, 4).map((m) => {
    const where = bookLabel(m.bookId);
    if (m.from == null) return `${where} ${m.name} appeared at ${fmtPx(m.to)}`;
    if (m.to == null) return `${where} ${m.name} dropped off the map (was ${fmtPx(m.from)})`;
    return `${where} ${m.name} ${fmtPx(m.from)} -> ${fmtPx(m.to)}`;
  });
  const spotBit = `Price on this print: ${fmtPx(prev.spot)} -> ${fmtPx(next.spot)}.`;
  const changed = (bits.length ? `${bits.join(". ")}. ` : "") + spotBit;
  const means = whatItMeans(next, price, box);
  const watch = watchText(info, prev, next);
  return {
    at: next.at,
    m: next.m,
    why: info.why,
    bias: info.bias,
    changed,
    whyText: whyText(info, prev, next),
    means,
    watch,
    learn: learnHref(info.why),
    moves: info.moves,
  };
}

export function whatItMeans(snap, price, box) {
  const book = snap.books?.all || snap.books?.dte0;
  if (!book) return "This print has no book to read.";
  const sign = gammaSign(book.netGex, book.netGexPrev);
  const hvl = book.levels?.HVL?.strike ?? null;
  const above = hvl == null || price == null ? null : Number(price) > hvl;
  const signWord = sign === "positive"
    ? "Total gamma is positive (hedges tend to calm price)"
    : sign === "negative"
      ? "Total gamma is negative (hedges tend to speed price up)"
      : sign === "flat"
        ? "Total gamma is near flat (a mixed book)"
        : "Total gamma is missing";
  const sideWord = above == null
    ? "and the flip is missing"
    : above
      ? `and price (${fmtPx(price)}) is above the gamma flip (${fmtPx(hvl)})`
      : `and price (${fmtPx(price)}) is below the gamma flip (${fmtPx(hvl)})`;
  const nearest = nearestLevel(book, price);
  let dist = "";
  if (nearest && price != null) {
    const pts = Math.abs(Number(price) - nearest.price);
    const width = box && box.high != null && box.low != null ? box.high - box.low : 0;
    const pct = width > 0 ? (pts / width) * 100 : null;
    dist = ` Nearest level: ${nearest.name} at ${fmtPx(nearest.price)}, ${pts.toFixed(2)} points away${pct == null ? "" : ` (${pct.toFixed(0)}% of the expected-move box)`}.`;
  }
  return `${signWord}, ${sideWord}.${dist}`;
}

export function nearestLevel(book, price) {
  if (!book || price == null) return null;
  let best = null;
  for (const id of TRACKED_IDS) {
    const strike = book.levels?.[id]?.strike;
    if (strike == null) continue;
    const dist = Math.abs(Number(price) - strike);
    if (!best || dist < best.dist) best = { id, name: levelName(id), price: strike, dist };
  }
  return best;
}

export function gradePath(bias, startPx, endPx, boxWidth) {
  if (startPx == null || endPx == null) return "chop";
  const move = Number(endPx) - Number(startPx);
  const thresh = Math.max(0.12 * (boxWidth || 0), Math.abs(Number(startPx)) * 0.0015, 0.05);
  if (Math.abs(move) < thresh) return "chop";
  if (bias === "down") return move < -thresh ? "continuation" : "reversal";
  if (bias === "up") return move > thresh ? "continuation" : "reversal";
  return "chop";
}

export function listChartLevels(snap, opts) {
  if (!snap) return [];
  const out = [];
  const books = [];
  if (opts.show0d && snap.books?.dte0) books.push(["dte0", snap.books.dte0]);
  if (opts.showAll && snap.books?.all) books.push(["all", snap.books.all]);
  const ids = PRIMARY_IDS.concat(opts.showSecondary ? SECONDARY_IDS : []);
  for (const [bookId, book] of books) {
    for (const id of ids) {
      const strike = book.levels?.[id]?.strike;
      if (strike == null) continue;
      out.push({
        key: `${bookId}:${id}`,
        bookId,
        id,
        price: strike,
        name: levelName(id),
        primary: PRIMARY_IDS.includes(id),
      });
    }
  }
  return out;
}

export function ghostLevels(prev, current, opts) {
  if (!prev || !current || opts.showGhost === false) return [];
  const now = new Map(listChartLevels(current, opts).map((lv) => [lv.key, lv.price]));
  const ghosts = [];
  for (const lv of listChartLevels(prev, opts)) {
    if (!lv.primary) continue;
    const next = now.get(lv.key);
    if (next == null || Math.abs(next - lv.price) < 0.001) continue;
    ghosts.push({ ...lv, key: `ghost:${lv.key}`, price: lv.price, ghost: true });
  }
  return ghosts;
}

/**
 * How price behaved at a level after the touch.
 * held: closed back on the side it came from.
 * overshot: a deep wick through, then closed back.
 * broke: a close beyond the level that was still beyond at the end of the window.
 */
export function resolveTouch(approach, level, futureBars, touchBar) {
  const bars = [touchBar, ...(futureBars || [])].filter(Boolean);
  if (!bars.length || level == null) return "held";
  const end = bars[bars.length - 1];
  const deep = bars.some((bar) => approach === "above"
    ? bar.l < level * (1 - 0.0015)
    : bar.h > level * (1 + 0.0015));
  const accepted = bars.some((bar) => approach === "above"
    ? bar.c <= level * (1 - 0.0008)
    : bar.c >= level * (1 + 0.0008));
  const endBeyond = approach === "above" ? end.c < level : end.c > level;
  if (accepted && endBeyond) return "broke";
  if (deep && !endBeyond) return "overshot";
  return "held";
}

export function trainingCall(result) {
  return result === "broke" ? "continuation" : "reversal";
}

export function touchesAt(bars, snapshots, index, opts) {
  if (index < 0 || !bars[index]) return [];
  const bar = bars[index];
  const prev = index > 0 ? bars[index - 1] : null;
  const snap = activeSnapshot(snapshots, bar.m, opts.lock || "live");
  const levels = listChartLevels(snap, opts).filter((lv) => lv.primary);
  const hits = [];
  for (const lv of levels) {
    const touched = bar.l <= lv.price && bar.h >= lv.price;
    const prevTouched = prev && prev.l <= lv.price && prev.h >= lv.price;
    if (!touched || prevTouched) continue;
    const prevClose = prev ? prev.c : bar.o;
    hits.push({
      ...lv,
      approach: prevClose >= lv.price ? "above" : "below",
      minute: bar.m,
    });
  }
  hits.sort((a, b) => Math.abs(bar.c - a.price) - Math.abs(bar.c - b.price));
  return hits;
}

export function windowEndIndex(bars, startIndex, snapshots, minutes) {
  const start = bars[startIndex];
  if (!start) return startIndex;
  const limit = start.m + minutes;
  const nextSnap = (snapshots || []).find((s) => s.m > start.m);
  let end = bars.length - 1;
  for (let i = startIndex + 1; i < bars.length; i++) {
    if (bars[i].m >= limit) {
      end = i;
      break;
    }
    if (nextSnap && bars[i].m >= nextSnap.m) {
      end = i;
      break;
    }
  }
  return end;
}

export function behaviorReport(day) {
  const opts = { showAll: true, show0d: true, showSecondary: false, showGhost: false, lock: "live" };
  const rows = [];
  const seen = new Set();
  const bars = day.bars || [];
  for (let i = 0; i < bars.length; i++) {
    for (const hit of touchesAt(bars, day.snapshots, i, opts)) {
      const key = `${hit.key}@${Math.floor(hit.minute / 15)}`;
      if (seen.has(key)) continue;
      seen.add(key);
      const end = windowEndIndex(bars, i, day.snapshots, 30);
      const future = bars.slice(i + 1, end + 1);
      const result = resolveTouch(hit.approach, hit.price, future, bars[i]);
      rows.push({
        minute: hit.minute,
        name: hit.name,
        bookId: hit.bookId,
        price: hit.price,
        result,
      });
    }
  }
  return rows;
}

export function resample(bars, size) {
  if (!size || size <= 1) return bars.map((b) => ({ ...b }));
  const out = [];
  for (const b of bars) {
    const bucket = b.m - ((b.m - 570) % size);
    const last = out[out.length - 1];
    if (!last || last.m !== bucket) {
      out.push({ m: bucket, o: b.o, h: b.h, l: b.l, c: b.c, v: b.v || 0 });
    } else {
      last.h = Math.max(last.h, b.h);
      last.l = Math.min(last.l, b.l);
      last.c = b.c;
      last.v += b.v || 0;
    }
  }
  return out;
}

/**
 * Estimated buy/sell split. These candles have no bid, ask, or aggressor flag.
 * A candle that closes above its open counts as buy volume. A candle that closes
 * below its open counts as sell volume. A doji follows the prior close, then splits.
 */
/** A bar at least 8× the median volume of earlier ordinary bars. Judged only from bars already seen. */
export function volumeSpikes(bars) {
  const flags = [];
  const ordinary = [];
  for (const bar of bars || []) {
    const volume = Math.max(0, Number(bar.v) || 0);
    let spike = false;
    if (ordinary.length >= 15 && volume > 0) {
      const sorted = [...ordinary].sort((a, b) => a - b);
      const median = sorted[Math.floor(sorted.length / 2)];
      spike = median > 0 && volume >= median * 8;
    }
    flags.push(spike);
    if (!spike && volume > 0) ordinary.push(volume);
  }
  return flags;
}

export function estimatedFlow(bars) {
  const rows = [];
  const spikes = volumeSpikes(bars);
  let cum = 0;
  for (let i = 0; i < (bars || []).length; i++) {
    const bar = bars[i];
    const volume = Math.max(0, Number(bar.v) || 0);
    const prev = i > 0 ? bars[i - 1] : null;
    let side = 0;
    if (bar.c > bar.o) side = 1;
    else if (bar.c < bar.o) side = -1;
    else if (prev && bar.c > prev.c) side = 1;
    else if (prev && bar.c < prev.c) side = -1;
    const spike = spikes[i];
    const used = spike ? 0 : volume;
    const buy = side > 0 ? used : side < 0 ? 0 : used / 2;
    const sell = side < 0 ? used : side > 0 ? 0 : used / 2;
    const delta = buy - sell;
    cum += delta;
    rows.push({
      m: bar.m,
      buy,
      sell,
      delta,
      cumDelta: cum,
      volume,
      spike,
      estimated: true,
    });
  }
  return rows;
}

function niceBin(span) {
  if (!Number.isFinite(span) || span <= 0) return 0.01;
  const raw = span / 36;
  const pow = 10 ** Math.floor(Math.log10(raw));
  const steps = [1, 2, 2.5, 5, 10];
  for (const step of steps) {
    if (step * pow >= raw * 0.999) return step * pow;
  }
  return 10 * pow;
}

/** Session or developing volume-at-price from candle volume spread across each bar's range. */
export function volumeProfile(bars) {
  const spikes = volumeSpikes(bars);
  const list = (bars || []).filter((bar, i) => !spikes[i] && Number(bar.v) > 0 && Number.isFinite(bar.l) && Number.isFinite(bar.h));
  if (!list.length) return { bins: [], poc: null, vah: null, val: null, total: 0, bin: null };
  let lo = Infinity;
  let hi = -Infinity;
  for (const bar of list) {
    lo = Math.min(lo, bar.l);
    hi = Math.max(hi, bar.h);
  }
  const bin = niceBin(hi - lo);
  const buckets = new Map();
  let total = 0;
  for (const bar of list) {
    const start = Math.floor(bar.l / bin) * bin;
    const end = Math.max(start, Math.floor(bar.h / bin) * bin);
    const count = Math.round((end - start) / bin) + 1;
    const share = bar.v / count;
    for (let i = 0; i < count; i++) {
      const price = Math.round((start + i * bin) * 10000) / 10000;
      buckets.set(price, (buckets.get(price) || 0) + share);
      total += share;
    }
  }
  const bins = [...buckets.entries()].map(([price, volume]) => ({ price, volume })).sort((a, b) => a.price - b.price);
  let poc = bins[0];
  for (const row of bins) if (row.volume > poc.volume) poc = row;
  const target = total * 0.7;
  let included = poc.volume;
  let low = bins.indexOf(poc);
  let high = low;
  while (included < target && (low > 0 || high < bins.length - 1)) {
    const down = low > 0 ? bins[low - 1].volume : -1;
    const up = high < bins.length - 1 ? bins[high + 1].volume : -1;
    if (up >= down) {
      high += 1;
      included += bins[high].volume;
    } else {
      low -= 1;
      included += bins[low].volume;
    }
  }
  return {
    bins,
    poc: poc.price,
    vah: bins[high].price,
    val: bins[low].price,
    total,
    bin,
  };
}

/**
 * Read one level touch from the candle that reached it, plus a 2:1 guide
 * scored only on later candles. Same-bar stop and target is "unclear"
 * because a candle does not say which price printed first.
 */
export function touchFlow(bars, index, level, approach) {
  const bar = bars?.[index];
  if (!bar || level == null) return null;
  const flow = estimatedFlow(bars.slice(0, index + 1)).at(-1);
  const fromAbove = approach === "above";
  const pushed = fromAbove ? bar.c < level : bar.c > level;
  const tagged = bar.l <= level && bar.h >= level;
  const closedBack = fromAbove ? bar.c >= level : bar.c <= level;
  let pressure = "tag";
  if (pushed) pressure = "push-through";
  else if (tagged && closedBack) pressure = "absorption";
  const continuation = pressure === "push-through";
  const long = continuation ? !fromAbove : fromAbove;
  const entry = bar.c;
  let stop = long ? bar.l : bar.h;
  if (long && stop >= entry) stop = entry * (1 - 0.0015);
  if (!long && stop <= entry) stop = entry * (1 + 0.0015);
  const risk = Math.abs(entry - stop);
  const target = long ? entry + 2 * risk : entry - 2 * risk;
  let guide = "still ahead";
  for (let i = index + 1; i < (bars || []).length; i++) {
    const next = bars[i];
    const stopHit = long ? next.l <= stop : next.h >= stop;
    const targetHit = long ? next.h >= target : next.l <= target;
    if (stopHit && targetHit) {
      guide = "unclear";
      break;
    }
    if (stopHit) {
      guide = "guide stopped";
      break;
    }
    if (targetHit) {
      guide = "guide reached";
      break;
    }
  }
  return {
    delta: flow?.delta ?? 0,
    cumDelta: flow?.cumDelta ?? 0,
    pressure,
    spike: Boolean(flow?.spike),
    stance: continuation ? "continuation" : "reversal",
    guide,
    entry,
    stop,
    target,
    estimated: true,
  };
}

/** Entry at the touch close, stop 2 basis points past the test wick, target 2R. */
export function defaultGuides(bar, level, side) {
  const px = Number(level);
  const entry = Number(bar?.c);
  const buf = Number.isFinite(px) ? px * 0.0002 : 0;
  const stop = side === "short"
    ? Math.max(px, Number(bar?.h)) + buf
    : Math.min(px, Number(bar?.l)) - buf;
  const sign = side === "short" ? -1 : 1;
  const risk = sign * (entry - stop);
  if (!(risk > 0) || !Number.isFinite(entry) || !Number.isFinite(stop)) {
    return { entry, stop, target: null, risk: null };
  }
  return { entry, stop, target: entry + sign * 2 * risk, risk };
}

/** A fade bets the level holds. Price from above suggests long. Price from below suggests short. */
export function suggestedSide(approach) {
  return approach === "below" ? "short" : "long";
}

export function isFade(approach, side) {
  return (approach !== "below" && side === "long") || (approach === "below" && side === "short");
}

function rText(r) {
  if (!Number.isFinite(Number(r))) return "0.00R";
  const n = Number(r);
  return `${n > 0 ? "+" : ""}${n.toFixed(2)}R`;
}

function toneFor(r) {
  if (!Number.isFinite(Number(r))) return "flat";
  if (Number(r) > 0.05) return "win";
  if (Number(r) < -0.05) return "loss";
  return "flat";
}

/**
 * Plain-English grade for a skip. No R is added.
 * bookName is "same-day" or "all-expiry".
 */
export function explainSkip(spec) {
  const side = suggestedSide(spec.approach);
  const book = spec.bookName ? `${spec.bookName} ` : "";
  return {
    title: "You skipped this touch.",
    badge: "Skip",
    tone: "flat",
    read: `You passed on the ${book}${spec.levelName} at ${fmtPx(spec.levelPrice)}. Nothing is added in R. A touch is a decision, not an order.`,
    why: `Price came in from ${spec.approach === "below" ? "below" : "above"}. A fade from this close would be ${side} at ${fmtPx(spec.entry)}, stop ${fmtPx(spec.stop)}, target ${fmtPx(spec.target)} (twice the risk). Continue, and the replay goes on to the next decision.`,
  };
}

/**
 * Plain-English grade after a long or short resolves.
 * outcome is the scoreManagedCall label. touchResult is held, broke, or overshot.
 */
export function explainTrade(spec) {
  const side = spec.side === "short" ? "short" : "long";
  const fade = isFade(spec.approach, side);
  const book = spec.bookName ? `the ${spec.bookName} ` : "";
  const grade = rText(spec.r);
  const intent = fade
    ? `You faded ${book}${spec.levelName}, looking for price to turn back the way it came.`
    : `You took the break through ${book}${spec.levelName}, looking for price to accept the other side.`;
  const plan = `Entry ${fmtPx(spec.entry)}, stop ${fmtPx(spec.stop)}, target ${fmtPx(spec.target)}.`;
  let title = `Marked at the close. ${grade}.`;
  let what = "The session ended before the stop or the 2R target. The trade is marked at the last close.";
  if (spec.outcome === "2R hit") {
    title = `Target hit. ${grade}.`;
    what = `Price reached the 2R target at ${fmtPx(spec.target)} before the stop.`;
  } else if (spec.outcome === "stopped" && spec.houseRule && spec.saw1r) {
    title = `Stopped. ${grade}.`;
    what = `Price reached +1R, so the house rule moved the stop to the entry at ${fmtPx(spec.entry)}. The next bar opened through that stop, so the exit is worse than a scratch.`;
  } else if (spec.outcome === "stopped" && spec.saw1r) {
    title = `Stopped. ${grade}.`;
    what = `Price reached +1R, then came back through the original stop at ${fmtPx(spec.stop)}. The house rule was off, so the stop stayed there.`;
  } else if (spec.outcome === "stopped") {
    title = `Stopped. ${grade}.`;
    what = `Price traded through the stop at ${fmtPx(spec.stop)} before the target.`;
  } else if (spec.outcome === "scratched") {
    title = `Scratched. ${grade}.`;
    what = "Price reached +1R, so the house rule moved the stop to the entry. Price then came back and the trade got out flat.";
  } else if (spec.outcome === "1R hit") {
    title = `Open into the close. ${grade}.`;
    what = "Price traded +1R and the session ended before the 2R target. Marked at the last close.";
  }
  const behavior = {
    held: "By the time the trade was done, price had closed back on the side it came from. The level held.",
    broke: "Price closed beyond the level and was still beyond when the trade ended. The level broke.",
    overshot: "Price wicked well through the level, then closed back. That is an overshoot, not a clean break.",
  }[spec.touchResult] || "";
  let house = "";
  if (spec.houseRule && spec.outcome !== "scratched" && !(spec.outcome === "stopped" && spec.saw1r)) {
    house = spec.saw1r
      ? " The house rule had moved the stop to the entry once price traded +1R, and the target stayed at 2R."
      : " Price never traded +1R, so the house rule did not move the stop.";
  }
  return {
    title,
    badge: grade,
    tone: spec.outcome === "scratched" ? "flat" : toneFor(spec.r),
    read: `${intent} ${plan} ${what}`,
    why: `${behavior}${house} Graded ${grade}. This is a guide on past prices, not a filled order and not financial advice.`.trim(),
  };
}

/**
 * Score one logged call on the bars the replay has revealed.
 * With the house rule, the stop moves to the entry once price trades +1R,
 * and the target stays at 2R. If one bar trades both the active stop and
 * the target, the stop is counted. A candle does not say which price printed first.
 */
export function scoreManagedCall(bars, spec) {
  const side = spec?.side === "short" ? "short" : "long";
  const sign = side === "long" ? 1 : -1;
  const entry = Number(spec?.entry);
  const stop0 = Number(spec?.stop);
  const risk = sign * (entry - stop0);
  const target = Number.isFinite(Number(spec?.target)) ? Number(spec.target) : entry + sign * 2 * risk;
  const blank = { ok: false, outcome: "invalid", r: null, saw1r: false, giveback: false, resolved: false };
  if (!(risk > 0) || !Number.isFinite(target) || sign * (target - entry) <= 0) return blank;
  const one = entry + sign * risk;
  const startAt = spec?.fromMinute == null
    ? 0
    : (bars || []).findIndex((bar) => bar.m >= spec.fromMinute);
  const list = startAt < 0 ? [] : (bars || []).slice(startAt);
  let stopNow = stop0;
  let saw1r = false;
  let moved = false;
  const reached = (bar, price) => (sign > 0 ? bar.h >= price : bar.l <= price);
  const through = (bar, price) => (sign > 0 ? bar.l <= price : bar.h >= price);
  const finish = (outcome, r, saw, giveback) => ({
    ok: true,
    outcome,
    r,
    saw1r: !!saw,
    giveback: !!giveback,
    resolved: true,
  });

  for (const bar of list) {
    const gappedTarget = sign > 0 ? bar.o >= target : bar.o <= target;
    const gappedStop = sign > 0 ? bar.o <= stopNow : bar.o >= stopNow;
    if (gappedTarget && !gappedStop) {
      const r = sign * (bar.o - entry) / risk;
      return finish("2R hit", r, true, false);
    }
    if (gappedStop) {
      const r = sign * (bar.o - entry) / risk;
      if (moved && r >= -1e-9) return finish("scratched", 0, true, false);
      return finish("stopped", r, saw1r, saw1r && r < -1e-9);
    }
    const stopHit = through(bar, stopNow);
    const targetHit = reached(bar, target);
    const hit1 = reached(bar, one);
    if (stopHit && (targetHit || (hit1 && !moved))) {
      const r = sign * (stopNow - entry) / risk;
      if (moved && r >= -1e-9) return finish("scratched", 0, true, false);
      return finish("stopped", r, false, false);
    }
    if (stopHit) {
      const r = sign * (stopNow - entry) / risk;
      if (moved && r >= -1e-9) return finish("scratched", 0, true, false);
      return finish("stopped", r, saw1r, saw1r && r < -1e-9);
    }
    if (targetHit) {
      return finish("2R hit", sign * (target - entry) / risk, true, false);
    }
    if (hit1 && !saw1r) {
      saw1r = true;
      if (spec?.houseRule) {
        stopNow = entry;
        moved = true;
      }
    }
  }

  if (saw1r && spec?.sessionDone && list.length) {
    const r = sign * (list[list.length - 1].c - entry) / risk;
    return finish("1R hit", r, true, r < -1e-9);
  }
  if (spec?.sessionDone && list.length) {
    const r = sign * (list[list.length - 1].c - entry) / risk;
    return finish("marked", r, false, false);
  }
  return { ok: true, outcome: saw1r ? "1R hit" : "open", r: null, saw1r, giveback: false, resolved: false };
}

function packScore(rows) {
  const resolved = (rows || []).filter((row) => row.resolved && Number.isFinite(row.r));
  const saw = resolved.filter((row) => row.saw1r);
  const givebacks = resolved.filter((row) => row.giveback).length;
  if (!resolved.length) {
    return { count: 0, winRate: null, averageR: null, givebacks: 0, saw1r: 0 };
  }
  const wins = resolved.filter((row) => row.r > 1e-9).length;
  const averageR = resolved.reduce((sum, row) => sum + row.r, 0) / resolved.length;
  return { count: resolved.length, winRate: wins / resolved.length, averageR, givebacks, saw1r: saw.length };
}

/** Resolved calls only. A scratch is not a win. A winner-turned-loser reached +1R and finished red. */
export function summarizeScorecard(rows) {
  const list = rows || [];
  const groups = [
    ["All calls", list],
    ["Fade", list.filter((row) => row.setup === "fade")],
    ["Break", list.filter((row) => row.setup === "break")],
    ["Above the flip", list.filter((row) => row.flipSide === "above")],
    ["Below the flip", list.filter((row) => row.flipSide === "below")],
  ];
  const names = [...new Set(list.map((row) => row.levelName).filter(Boolean))].sort();
  for (const name of names) groups.push([name, list.filter((row) => row.levelName === name)]);
  return groups.map(([label, group]) => ({ label, ...packScore(group) }));
}

export function parseStart(value) {
  if (!value) return null;
  const m = /^(\d{1,2}):(\d{2})$/.exec(String(value).trim());
  if (!m) return null;
  const h = Number(m[1]);
  const min = Number(m[2]);
  if (h > 23 || min > 59) return null;
  return h * 60 + min;
}

export function barTime(m) {
  return Math.floor(Date.UTC(2000, 0, 4, 0, m) / 1000);
}

export function indexAtMinute(bars, minute) {
  if (!bars.length) return 0;
  let idx = 0;
  for (let i = 0; i < bars.length; i++) {
    if (bars[i].m <= minute) idx = i;
  }
  return idx;
}
