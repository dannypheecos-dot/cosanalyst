import {
  HISTORY_START,
  activeSnapshot,
  barTime,
  behaviorReport,
  boxAt,
  buildCoach,
  dayRegime,
  defaultGuides,
  fmtGex,
  fmtMin,
  fmtPx,
  ghostLevels,
  gradePath,
  indexAtMinute,
  listChartLevels,
  openSnapshot,
  parseStart,
  preSnapshot,
  priorSnapshot,
  resample,
  resolveTouch,
  scoreManagedCall,
  summarizeScorecard,
  todayET,
  touchFlow,
  touchesAt,
  tradingDays,
  trainingCall,
  estimatedFlow,
  visibleSnapshots,
  volumeProfile,
  windowEndIndex,
} from "./rules.mjs";

const LC = window.LightweightCharts;
const $ = (id) => document.getElementById(id);
const SCORE_KEY = "cos.gexTrainer.score.v1";
const CARD_KEY = "cos.gexTrainer.scorecard.v1";
const BANNER_KEY = "cos.gexTrainer.courseBanner";
const FOCUS = {
  putwall: ["P1", "P2"],
  callwall: ["C1", "C2"],
  flip: ["HVL"],
  regime: ["HVL"],
  box: [],
};

const state = {
  manifest: null,
  day: null,
  symbol: "SPY",
  date: todayET(),
  interval: 1,
  idx: 0,
  playing: false,
  timer: null,
  speed: 2,
  focus: null,
  start: null,
  dismissed: new Set(),
  touchDismissed: new Set(),
  pendingQuiz: null,
  pendingTrain: null,
  queuedTouch: null,
  session: [],
  seekHold: null,
  fromPlay: false,
};

const chartState = { chart: null, series: null, lines: [] };

function score() {
  try {
    const saved = JSON.parse(localStorage.getItem(SCORE_KEY) || "{}");
    return {
      train: saved.train || 0,
      trainRight: saved.trainRight || 0,
      quiz: saved.quiz || 0,
      quizRight: saved.quizRight || 0,
    };
  } catch {
    return { train: 0, trainRight: 0, quiz: 0, quizRight: 0 };
  }
}
function saveScore(next) {
  localStorage.setItem(SCORE_KEY, JSON.stringify(next));
  paintScore();
}
function paintScore() {
  const s = score();
  const attempts = s.train + s.quiz;
  const right = s.trainRight + s.quizRight;
  $("scorePill").textContent = attempts ? `Score ${right}/${attempts}` : "Score 0/0";
}

function opts() {
  return {
    showAll: $("showAll").checked,
    show0d: $("show0d").checked,
    showSecondary: $("showSecondary").checked,
    showBox: $("showBox").checked,
    showGhost: $("showGhost").checked,
    showCross: $("showCross").checked,
    lock: $("lock").value,
  };
}

function minute() {
  return state.day?.bars[state.idx]?.m ?? 570;
}

function nativeStep() {
  const native = state.day?.barMinutes || 1;
  if (native >= state.interval) return 1;
  return state.interval / native;
}

function normalize(raw) {
  return {
    ...raw,
    bars: (raw.bars || []).map((b) => (Array.isArray(b) ? { m: b[0], o: b[1], h: b[2], l: b[3], c: b[4], v: b[5] || 0 } : b)),
  };
}

function availableDates() {
  return new Set(state.manifest?.symbols?.[state.symbol]?.dates || []);
}

async function boot() {
  const params = new URLSearchParams(location.search);
  if (params.get("t")) state.symbol = params.get("t").toUpperCase();
  if (params.get("d")) state.date = params.get("d");
  state.focus = params.get("focus");
  state.start = parseStart(params.get("start"));
  if (params.get("i") === "5") state.interval = 5;
  if (localStorage.getItem(BANNER_KEY) === "1") $("courseBanner").hidden = true;
  paintScore();
  try {
    const response = await fetch("/data/gex/manifest.json");
    state.manifest = await response.json();
  } catch {
    state.manifest = { symbols: {}, tradingDays: tradingDays(HISTORY_START, todayET()) };
  }
  paintTickers();
  bind();
  await loadDay();
}

function paintTickers() {
  const wrap = $("tickers");
  wrap.replaceChildren();
  for (const symbol of ["SPY", "QQQ", "SPX", "NDX"]) {
    const dates = state.manifest?.symbols?.[symbol]?.dates || [];
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = symbol;
    button.setAttribute("aria-pressed", symbol === state.symbol ? "true" : "false");
    button.disabled = dates.length === 0;
    if (!dates.length) button.title = "No file yet";
    button.addEventListener("click", () => {
      state.symbol = symbol;
      state.focus = null;
      const datesNow = state.manifest.symbols[symbol].dates;
      if (!datesNow.includes(state.date)) state.date = datesNow[datesNow.length - 1];
      paintTickers();
      loadDay();
    });
    wrap.append(button);
  }
}

function bind() {
  $("scoreExport").addEventListener("click", exportScorecard);
  $("scoreClear").addEventListener("click", () => {
    if (!loadScorecard().length) return;
    if (!confirm("Clear every logged call in this browser?")) return;
    localStorage.removeItem(CARD_KEY);
    render();
  });
  $("dismissBanner").addEventListener("click", () => {
    localStorage.setItem(BANNER_KEY, "1");
    $("courseBanner").hidden = true;
  });
  $("dateBtn").addEventListener("click", openCal);
  $("todayBtn").addEventListener("click", () => {
    state.date = todayET();
    state.focus = null;
    $("bothPrints").setAttribute("aria-pressed", "true");
    loadDay();
  });
  $("bothPrints").addEventListener("click", () => {
    const on = $("bothPrints").getAttribute("aria-pressed") !== "true";
    $("bothPrints").setAttribute("aria-pressed", on ? "true" : "false");
    render();
  });
  $("calClose").addEventListener("click", () => $("cal").close());
  $("calPrev").addEventListener("click", () => shiftMonth(-1));
  $("calNext").addEventListener("click", () => shiftMonth(1));
  for (const button of $("intervals").querySelectorAll("button")) {
    button.addEventListener("click", () => {
      state.interval = Number(button.dataset.interval);
      for (const peer of $("intervals").querySelectorAll("button")) {
        peer.setAttribute("aria-pressed", peer === button ? "true" : "false");
      }
      render();
    });
  }
  $("play").addEventListener("click", () => {
    if (state.playing) stop();
    else if ($("card").dataset.blocking === "1") resume();
    else play();
  });
  $("step").addEventListener("click", () => {
    if ($("card").dataset.blocking === "1") return;
    stop();
    advance("step");
  });
  $("back").addEventListener("click", () => {
    stop();
    state.idx = Math.max(0, state.idx - nativeStep());
    render();
  });
  for (const button of document.querySelectorAll("[data-speed]")) {
    button.addEventListener("click", () => {
      state.speed = Number(button.dataset.speed);
      for (const peer of document.querySelectorAll("[data-speed]")) {
        peer.setAttribute("aria-pressed", peer === button ? "true" : "false");
      }
    });
  }
  for (const button of document.querySelectorAll("[data-jump]")) {
    button.addEventListener("click", () => requestSeek(Number(button.dataset.jump)));
  }
  for (const id of ["show0d", "showAll", "showSecondary", "showBox", "showGhost", "showCross", "lock", "autoPause", "training", "quizOn"]) {
    $(id).addEventListener("change", () => render());
  }
  document.addEventListener("keydown", (event) => {
    if (event.target.matches("input, select, textarea") || event.metaKey || event.ctrlKey) return;
    if (event.key === " ") {
      event.preventDefault();
      $("play").click();
    } else if (event.key === "ArrowRight") advance("step");
    else if (event.key === "ArrowLeft") $("back").click();
  });
  window.addEventListener("resize", placeBand);
}

async function loadDay() {
  stop();
  state.dismissed = new Set();
  state.touchDismissed = new Set();
  state.pendingQuiz = null;
  state.pendingTrain = null;
  state.queuedTouch = null;
  state.session = [];
  state.idx = 0;
  $("card").replaceChildren();
  $("card").dataset.blocking = "";
  const known = availableDates();
  $("dateBtn").textContent = state.date;
  if (!known.has(state.date)) {
    state.day = null;
    $("workspace").hidden = true;
    $("empty").hidden = false;
    const sampleHint = state.manifest?.symbols?.SPY?.dates?.slice(-1)[0];
    $("empty").replaceChildren();
    const p = document.createElement("p");
    p.textContent = known.size
      ? `No file for ${state.symbol} on ${state.date}. Pick a green day. Today stays empty until the daily job writes it.`
      : `No files for ${state.symbol} yet.`;
    $("empty").append(p);
    if (sampleHint && state.symbol !== "SPY") {
      /* ticker buttons already explain this */
    }
    if (state.manifest?.symbols?.SPY?.dates?.length && !known.size) {
      const button = document.createElement("button");
      button.className = "btn";
      button.type = "button";
      button.textContent = "Open the latest SPY day";
      button.addEventListener("click", () => {
        state.symbol = "SPY";
        state.date = state.manifest.symbols.SPY.dates.at(-1);
        paintTickers();
        loadDay();
      });
      $("empty").append(button);
    }
    $("symPill").textContent = `${state.symbol} · ${state.date}`;
    $("regimePill").textContent = "No file";
    $("regimePill").className = "pill quiet";
    $("clock").textContent = "--:-- ET";
    $("regime").textContent = "";
    return;
  }
  const response = await fetch(`/data/gex/${state.symbol}/${state.date}.json`);
  state.day = normalize(await response.json());
  $("empty").hidden = true;
  $("workspace").hidden = false;
  const native = state.day.barMinutes || 1;
  for (const button of $("intervals").querySelectorAll("button")) {
    const want = Number(button.dataset.interval);
    button.disabled = native > want;
    button.title = button.disabled ? `This file is ${native}-minute bars. Finer candles are outside the free history window.` : "";
  }
  if (native > state.interval) state.interval = native >= 5 ? 5 : native;
  const start = state.start ?? 570;
  state.idx = indexAtMinute(state.day.bars, start);
  state.start = null;
  paintSample();
  ensureChart();
  render();
  const latest = coachLog().at(-1);
  if (state.focus && latest && minute() - latest.m < 30) showCoach(latest, { review: true });
}

function paintSample() {
  const banner = $("sampleBanner");
  if (state.day?.sample || state.day?.notice) {
    banner.hidden = false;
    banner.textContent = state.day.notice || "SAMPLE. Invented tape. Not a real session.";
  } else banner.hidden = true;
}

function ensureChart() {
  if (chartState.chart || !LC) return;
  chartState.chart = LC.createChart($("chart"), {
    autoSize: true,
    layout: {
      background: { type: "solid", color: "#FBF8F1" },
      textColor: "#3B403E",
      fontFamily: "-apple-system, Segoe UI, Roboto, Arial, sans-serif",
      fontSize: 12,
      attributionLogo: false,
    },
    grid: { vertLines: { color: "rgba(26,29,28,0.05)" }, horzLines: { color: "rgba(26,29,28,0.06)" } },
    rightPriceScale: { borderColor: "#E6DECF" },
    timeScale: {
      borderColor: "#E6DECF",
      timeVisible: true,
      secondsVisible: false,
      tickMarkFormatter: (t) => fmtMin(new Date(t * 1000).getUTCHours() * 60 + new Date(t * 1000).getUTCMinutes()).replace(" ET", ""),
    },
    localization: { timeFormatter: (t) => fmtMin(new Date(t * 1000).getUTCHours() * 60 + new Date(t * 1000).getUTCMinutes()) },
    crosshair: { mode: LC.CrosshairMode.Normal },
  });
  chartState.series = chartState.chart.addCandlestickSeries({
    upColor: "#FBF8F1",
    downColor: "#1A1D1C",
    borderUpColor: "#1A1D1C",
    borderDownColor: "#1A1D1C",
    wickUpColor: "#1A1D1C",
    wickDownColor: "#1A1D1C",
    priceLineVisible: false,
    lastValueVisible: true,
    autoscaleInfoProvider: (original) => {
      const base = original();
      if (!base || !state.day) return base;
      const price = state.day.bars[state.idx]?.c;
      if (price == null) return base;
      let min = base.priceRange.minValue;
      let max = base.priceRange.maxValue;
      const view = opts();
      const box = view.showBox ? boxAt(state.day.boxes, minute()) : null;
      if (box) {
        min = Math.min(min, box.low);
        max = Math.max(max, box.high);
      }
      const snap = activeSnapshot(state.day.snapshots, minute(), view.lock);
      for (const level of listChartLevels(snap, view)) {
        if (Math.abs(level.price - price) / price < 0.035) {
          min = Math.min(min, level.price);
          max = Math.max(max, level.price);
        }
      }
      const pad = (max - min) * 0.08 || 0.4;
      return { priceRange: { minValue: min - pad, maxValue: max + pad } };
    },
  });
  chartState.chart.subscribeCrosshairMove((param) => {
    const tip = $("tip");
    if (!param.time) {
      tip.hidden = true;
      return;
    }
    const minuteNow = new Date(param.time * 1000).getUTCHours() * 60 + new Date(param.time * 1000).getUTCMinutes();
    const card = coachLog().find((row) => Math.abs(row.m - minuteNow) <= (state.interval || 1));
    if (!card) {
      tip.hidden = true;
      return;
    }
    tip.hidden = false;
    tip.textContent = `${fmtMin(card.m)} update: ${card.changed}`;
  });
  chartState.chart.timeScale().subscribeVisibleLogicalRangeChange(placeBand);
}

function displayBars() {
  const revealed = state.day.bars.slice(0, state.idx + 1);
  const native = state.day.barMinutes || 1;
  return resample(revealed, Math.max(native, state.interval));
}

function styleFor(level) {
  const focusIds = FOCUS[state.focus] || [];
  const focused = focusIds.includes(level.id);
  const color = level.id === "HVL" ? "#1F8A5B" : level.id.startsWith("P") || level.id === "pT" ? "#C53D32" : "#1A1D1C";
  return {
    color: level.ghost ? "rgba(107,110,103,0.9)" : color,
    lineWidth: focused ? 3 : level.primary ? 2 : 1,
    lineStyle: level.ghost || level.bookId === "dte0" ? LC.LineStyle.Dashed : LC.LineStyle.Solid,
    title: `${level.ghost ? "was " : ""}${level.bookId === "dte0" ? "0D " : ""}${level.name} ${fmtPx(level.price)}`,
  };
}

function render() {
  if (!state.day) return;
  const m = minute();
  const view = opts();
  const snap = activeSnapshot(state.day.snapshots, m, view.lock);
  const prior = priorSnapshot(state.day.snapshots, m, view.lock);
  $("symPill").textContent = `${state.day.symbol} · ${state.day.date}${state.day.sample ? " · SAMPLE" : ""}`;
  $("clock").textContent = fmtMin(m);
  const regime = dayRegime(state.day, m);
  const pill = $("regimePill");
  if (regime) {
    const where = regime.above == null ? "" : regime.above ? " · above flip" : " · below flip";
    const when = regime.when === "open" ? "At the open" : "Pre-market";
    pill.textContent = `${when}: ${regime.sign} gamma${where}`;
    pill.className = `pill ${regime.sign === "positive" ? "pos" : regime.sign === "negative" ? "neg" : regime.sign === "flat" ? "flat" : "quiet"}`;
    const disagree = regime.dteSign && regime.dteSign !== regime.sign
      ? ` The same-day book is ${regime.dteSign}. Total gamma above uses the all-expiry book.`
      : "";
    $("regime").textContent = `${regime.line} Net gamma ${fmtGex(regime.netGex)}.${disagree}`;
  } else if (snap) {
    pill.textContent = "Close print";
    pill.className = "pill quiet";
    $("regime").textContent = "This file has the closing chain only, so there is no open regime.";
  } else {
    pill.textContent = "No print yet";
    pill.className = "pill quiet";
    $("regime").textContent = "";
  }
  const focusNote = $("focusNote");
  if (state.focus) {
    focusNote.hidden = false;
    focusNote.textContent = `Highlighted from the lesson: ${state.focus}.`;
  } else focusNote.hidden = true;

  paintSnapshots();
  if (!chartState.series) return;
  const bars = displayBars();
  chartState.series.setData(bars.map((b) => ({
    time: barTime(b.m),
    open: b.o,
    high: b.h,
    low: b.l,
    close: b.c,
  })));
  for (const line of chartState.lines) {
    try { chartState.series.removePriceLine(line); } catch { /* already gone */ }
  }
  chartState.lines = [];
  const levels = listChartLevels(snap, view).concat(ghostLevels(prior, snap, view));
  for (const level of levels) {
    chartState.lines.push(chartState.series.createPriceLine({
      price: level.price,
      axisLabelVisible: !level.ghost,
      ...styleFor(level),
    }));
  }
  if (view.showCross && state.day.crossCheck?.levels) {
    for (const [id, row] of Object.entries(state.day.crossCheck.levels)) {
      if (row?.strike == null) continue;
      if (!["P1", "HVL", "C1"].includes(id)) continue;
      const name = id === "HVL" ? "chain flip" : id === "P1" ? "chain put" : "chain call";
      chartState.lines.push(chartState.series.createPriceLine({
        price: row.strike,
        axisLabelVisible: true,
        color: "#5B4B8A",
        lineWidth: 2,
        lineStyle: LC.LineStyle.Dashed,
        title: `${name} ${fmtPx(row.strike)}`,
      }));
    }
  }
  const times = new Set(bars.map((b) => barTime(b.m)));
  const markers = coachLog().map((card) => {
    const host = bars.find((b) => b.m <= card.m && card.m < b.m + Math.max(state.day.barMinutes || 1, state.interval));
    return host ? {
      time: barTime(host.m),
      position: "aboveBar",
      color: "#1F8A5B",
      shape: "circle",
      text: "Update",
    } : null;
  }).filter((marker) => marker && times.has(marker.time))
    .filter((marker, index, list) => list.findIndex((item) => item.time === marker.time) === index);
  chartState.series.setMarkers(markers);
  const count = bars.length;
  chartState.chart.timeScale().setVisibleLogicalRange({
    from: Math.max(-1, count - 80),
    to: count + 3,
  });
  placeBand();
  paintProfile();
  paintFlow();
  paintScorecard();
  paintLog();
  paintSummary();
  const last = state.idx >= state.day.bars.length - 1;
  $("play").textContent = state.playing ? "Pause" : $("card").dataset.blocking === "1" ? "Resume" : last ? "Replay" : "Play";
}

function fmtVol(n) {
  const v = Math.abs(Number(n) || 0);
  const sign = n < 0 ? "−" : "";
  if (v >= 1e6) return `${sign}${(v / 1e6).toFixed(2)}M`;
  if (v >= 1e3) return `${sign}${(v / 1e3).toFixed(1)}k`;
  return `${sign}${Math.round(v)}`;
}

function revealedBars() {
  const m = minute();
  return (state.day?.bars || []).filter((bar) => bar.m <= m);
}

function paintProfile() {
  const host = $("profile");
  if (!state.day || !chartState.series) {
    host.hidden = true;
    return;
  }
  const bars = revealedBars();
  const profile = volumeProfile(bars);
  host.replaceChildren();
  if (!profile.bins.length) {
    host.hidden = true;
  } else {
    host.hidden = false;
    const max = Math.max(...profile.bins.map((row) => row.volume));
    for (const row of profile.bins) {
      const y = chartState.series.priceToCoordinate(row.price);
      if (y == null) continue;
      const bar = document.createElement("i");
      if (row.price === profile.poc) bar.className = "poc";
      bar.style.top = `${y}px`;
      bar.style.width = `${Math.max(4, (row.volume / max) * 72)}px`;
      bar.title = `Volume at ${fmtPx(row.price)}`;
      host.append(bar);
    }
  }
}

function paintFlow() {
  const host = $("flow");
  if (!host || !state.day) return;
  const bars = revealedBars();
  const flow = estimatedFlow(bars);
  const last = flow.at(-1);
  const profile = volumeProfile(bars);
  host.replaceChildren();
  const title = document.createElement("h3");
  title.textContent = "Order flow";
  host.append(title);
  const est = document.createElement("p");
  est.className = "est";
  const index = state.day.symbol === "SPX" || state.day.symbol === "NDX";
  est.textContent = `Estimated, not a real footprint. These files have no bid, no ask, and no aggressor flag. A candle that closes up counts as buy volume. A candle that closes down counts as sell volume. Delta is buy volume minus sell volume. A bar with at least 8× the volume of earlier ordinary bars is left out, because the public chart sometimes prints a spike.${index ? " On an index, the volume is the figure on the public chart, not a share tape." : ""}`;
  host.append(est);
  const learn = document.createElement("a");
  learn.href = "/learn/order-flow/#plain-english";
  learn.textContent = "Order flow in plain English";
  host.append(learn);
  if (!last) {
    host.append(paragraph("No volume on the candles revealed so far."));
    return;
  }
  host.append(paragraph(last.spike
    ? `Latest revealed bar: the public chart printed ${fmtVol(last.volume)}, at least 8× the ordinary bars before it. That spike is left out of delta so one print does not swamp the session.`
    : `Latest revealed bar: estimated buy ${fmtVol(last.buy)}, estimated sell ${fmtVol(last.sell)}, estimated delta ${fmtVol(last.delta)}.`));
  host.append(paragraph(`Cumulative delta, estimated, from the open through this candle: ${fmtVol(last.cumDelta)}.`));
  if (profile.poc != null) {
    const poc = document.createElement("p");
    poc.append(document.createTextNode(`Developing volume profile: POC ${fmtPx(profile.poc)}, value area ${fmtPx(profile.val)} to ${fmtPx(profile.vah)}. `));
    const link = document.createElement("a");
    link.href = "/learn/order-flow/#profile";
    link.textContent = "What POC and value area mean";
    poc.append(link);
    host.append(poc);
  }
  const touch = latestTouch();
  if (!touch) {
    host.append(paragraph("No GEX level touch on the candles revealed so far."));
    return;
  }
  const seen = state.day.bars.filter((bar) => bar.m <= minute());
  const read = touchFlow(seen, touch.index, touch.price, touch.approach);
  const names = { "push-through": "push-through", absorption: "absorption", tag: "a tag of the level" };
  const line = document.createElement("p");
  line.append(document.createTextNode(`${fmtMin(touch.minute)} ${touch.name} at ${fmtPx(touch.price)}: estimated delta ${fmtVol(read.delta)}. The candle looks like ${names[read.pressure] || read.pressure}. `));
  const wall = document.createElement("a");
  wall.href = "/learn/order-flow/#wall";
  wall.textContent = "Absorption vs push-through";
  line.append(wall);
  if (touch.id === "HVL") {
    line.append(document.createTextNode(" "));
    const flip = document.createElement("a");
    flip.href = "/learn/order-flow/#flip";
    flip.textContent = "Gamma flip, chop, and trend";
    line.append(flip);
  }
  host.append(line);
  const why = document.createElement("p");
  const whyLink = document.createElement("a");
  whyLink.href = "/learn/order-flow/#why-it-matters";
  whyLink.textContent = "Why this matters at a GEX level";
  why.append(whyLink);
  host.append(why);
  const guide = document.createElement("p");
  const way = read.stance === "continuation" ? "with the push" : "back the way price came";
  guide.textContent = `2:1 ${read.stance} guide, ${way}. Not a hard stop and not a filled order. Entry ${fmtPx(read.entry)}, guide stop ${fmtPx(read.stop)}, guide target ${fmtPx(read.target)}. Outcome on candles already revealed: ${read.guide}. If one later candle spans both prices, the path inside that candle is unknown, so the guide is unclear.`;
  host.append(guide);
  const scalp = document.createElement("a");
  scalp.href = "/learn/order-flow/#scalp";
  scalp.textContent = "How to read the guide";
  host.append(scalp);
}

function loadScorecard() {
  try {
    const rows = JSON.parse(localStorage.getItem(CARD_KEY) || "[]");
    return Array.isArray(rows) ? rows : [];
  } catch {
    return [];
  }
}

function saveScorecard(rows) {
  localStorage.setItem(CARD_KEY, JSON.stringify(rows));
}

function flipSideAt(minute) {
  const snap = activeSnapshot(state.day.snapshots, minute, opts().lock);
  const hvl = snap?.books?.all?.levels?.HVL?.strike;
  if (hvl == null) return "unknown";
  const prev = [...state.day.bars].reverse().find((bar) => bar.m < minute);
  const px = prev ? prev.c : state.day.bars.find((bar) => bar.m === minute)?.o;
  if (px == null) return "unknown";
  return px > hvl ? "above" : "below";
}

function nextMinute(minute) {
  const next = state.day.bars.find((bar) => bar.m > minute);
  return next ? next.m : minute + 1;
}

function refreshScorecard() {
  const rows = loadScorecard();
  if (!state.day) return rows;
  const now = minute();
  const sessionDone = state.idx >= state.day.bars.length - 1;
  let changed = false;
  for (const row of rows) {
    if (row.symbol !== state.day.symbol || row.date !== state.day.date) continue;
    const seen = state.day.bars.filter((bar) => bar.m <= now);
    const scored = scoreManagedCall(seen, {
      side: row.side,
      entry: row.entry,
      stop: row.stop,
      target: row.target,
      houseRule: row.houseRule,
      fromMinute: row.fromMinute,
      sessionDone,
    });
    const same = row.outcome === scored.outcome && row.r === scored.r && row.resolved === scored.resolved && row.giveback === scored.giveback;
    if (!same) {
      row.outcome = scored.outcome;
      row.r = scored.r;
      row.saw1r = scored.saw1r;
      row.giveback = scored.giveback;
      row.resolved = scored.resolved;
      changed = true;
    }
  }
  if (changed) saveScorecard(rows);
  return rows;
}

function fmtR(value) {
  if (!Number.isFinite(value)) return "—";
  const sign = value > 0 ? "+" : "";
  return `${sign}${value.toFixed(2)}R`;
}

function paintScorecard() {
  const form = $("scoreForm");
  const stats = $("scoreStats");
  const log = $("scoreLog");
  if (!form || !stats || !log) return;
  const rows = refreshScorecard();
  const touch = state.day ? latestTouch() : null;
  const key = touch ? `${state.day.symbol}|${state.day.date}|${touch.minute}|${touch.id}|${touch.bookId || "all"}` : "";
  if (form.dataset.key !== key) {
    form.dataset.key = key;
    form.replaceChildren();
    if (!touch) {
      form.append(paragraph("Play to a put wall, call wall, or gamma flip, then log the call."));
    } else {
      const logged = rows.some((row) => row.id === key);
      const approach = touch.approach === "below" ? "below" : "above";
      const setup = document.createElement("select");
      setup.id = "scoreSetup";
      for (const [value, label] of [["fade", "Fade (reversal)"], ["break", "Break (continuation)"]]) {
        const option = document.createElement("option");
        option.value = value;
        option.textContent = label;
        setup.append(option);
      }
      const side = document.createElement("select");
      side.id = "scoreSide";
      for (const value of ["long", "short"]) {
        const option = document.createElement("option");
        option.value = value;
        option.textContent = value[0].toUpperCase() + value.slice(1);
        side.append(option);
      }
      const suggest = () => (setup.value === "fade" ? (approach === "above" ? "long" : "short") : (approach === "above" ? "short" : "long"));
      side.value = suggest();
      const entry = numberField("scoreEntry", "Entry", null);
      const stop = numberField("scoreStop", "Stop guide", null);
      const target = numberField("scoreTarget", "Target guide", null);
      const refill = () => {
        const next = defaultGuides(state.day.bars[touch.index], touch.price, side.value);
        const entryPx = Math.round(next.entry * 100) / 100;
        const stopPx = Math.round(next.stop * 100) / 100;
        const sign = side.value === "short" ? -1 : 1;
        const risk = sign * (entryPx - stopPx);
        entry.value = Number.isFinite(entryPx) ? entryPx.toFixed(2) : "";
        stop.value = Number.isFinite(stopPx) ? stopPx.toFixed(2) : "";
        target.value = risk > 0 ? (entryPx + sign * 2 * risk).toFixed(2) : "";
      };
      refill();
      const syncTarget = () => {
        const entryPx = Number(entry.value);
        const stopPx = Number(stop.value);
        const sign = side.value === "short" ? -1 : 1;
        const risk = sign * (entryPx - stopPx);
        if (risk > 0) target.value = (entryPx + sign * 2 * risk).toFixed(2);
      };
      entry.addEventListener("change", syncTarget);
      stop.addEventListener("change", syncTarget);
      setup.addEventListener("change", () => {
        side.value = suggest();
        refill();
      });
      side.addEventListener("change", refill);
      const fields = document.createElement("div");
      fields.className = "fields";
      fields.append(labeled("Call", setup), labeled("Side", side), labeled("Entry", entry), labeled("Stop guide", stop), labeled("Target guide", target));
      form.append(paragraph(`${fmtMin(touch.minute)} ${touch.name} at ${fmtPx(touch.price)}, approached from ${approach}. Price is ${flipSideAt(touch.minute)} the flip on the print already on the clock.`));
      form.append(fields);
      const button = document.createElement("button");
      button.className = "btn primary";
      button.type = "button";
      button.textContent = logged ? "Already logged" : "Log this call";
      button.disabled = logged;
      button.addEventListener("click", () => logScoreCall(touch, key));
      form.append(button);
      const learn = document.createElement("a");
      learn.href = "/learn/order-flow/#scorecard";
      learn.textContent = "How to use the scorecard";
      form.append(document.createElement("br"), learn);
    }
  }
  stats.replaceChildren();
  const table = document.createElement("table");
  const head = document.createElement("tr");
  for (const label of ["Setup", "Count", "Win rate", "Average R", "Winners turned losers"]) {
    const cell = document.createElement("th");
    cell.textContent = label;
    head.append(cell);
  }
  table.append(head);
  for (const group of summarizeScorecard(rows)) {
    const tr = document.createElement("tr");
    const give = group.saw1r ? `${group.givebacks} of ${group.saw1r} that reached +1R` : "—";
    const cells = [
      group.label,
      String(group.count),
      group.winRate == null ? "—" : `${Math.round(group.winRate * 100)}%`,
      fmtR(group.averageR),
      give,
    ];
    for (const text of cells) {
      const td = document.createElement("td");
      td.textContent = text;
      tr.append(td);
    }
    table.append(tr);
  }
  stats.append(table);
  log.replaceChildren();
  const recent = [...rows].reverse().slice(0, 8);
  if (!recent.length) log.append(paragraph("No calls logged yet."));
  for (const row of recent) {
    const line = document.createElement("p");
    line.className = "logline";
    const result = row.resolved ? `${row.outcome}, ${fmtR(row.r)}` : row.outcome;
    line.textContent = `${row.date} ${row.symbol} ${fmtMin(row.minute)} ${row.setup} ${row.side} ${row.levelName}: ${result}`;
    log.append(line);
  }
}

function labeled(text, control) {
  const label = document.createElement("label");
  label.className = "field";
  label.append(document.createTextNode(text), control);
  return label;
}

function numberField(id, name, value) {
  const input = document.createElement("input");
  input.id = id;
  input.name = name;
  input.type = "number";
  input.step = "0.01";
  input.value = Number.isFinite(value) ? value.toFixed(2) : "";
  return input;
}

function logScoreCall(touch, id) {
  const entry = Number($("scoreEntry").value);
  const stop = Number($("scoreStop").value);
  const target = Number($("scoreTarget").value);
  const side = $("scoreSide").value;
  const row = {
    id,
    symbol: state.day.symbol,
    date: state.day.date,
    minute: touch.minute,
    levelId: touch.id,
    levelName: touch.name,
    levelPrice: touch.price,
    setup: $("scoreSetup").value,
    side,
    flipSide: flipSideAt(touch.minute),
    entry,
    stop,
    target,
    fromMinute: nextMinute(touch.minute),
    houseRule: $("houseRule").checked,
    outcome: "open",
    r: null,
    saw1r: false,
    giveback: false,
    resolved: false,
  };
  const scored = scoreManagedCall(state.day.bars.filter((bar) => bar.m <= minute()), {
    ...row,
    sessionDone: state.idx >= state.day.bars.length - 1,
  });
  if (!scored.ok) {
    $("scoreForm").append(paragraph("The stop has to sit on the losing side of the entry, and the target on the winning side."));
    return;
  }
  Object.assign(row, {
    outcome: scored.outcome,
    r: scored.r,
    saw1r: scored.saw1r,
    giveback: scored.giveback,
    resolved: scored.resolved,
  });
  const rows = loadScorecard().filter((item) => item.id !== id);
  rows.push(row);
  saveScorecard(rows);
  $("scoreForm").dataset.key = "";
  paintScorecard();
}

function exportScorecard() {
  const rows = loadScorecard();
  const header = ["date", "symbol", "time", "level", "levelPrice", "setup", "side", "flipSide", "entry", "stop", "target", "houseRule", "outcome", "r", "saw1r", "giveback"];
  const lines = [header.join(",")];
  for (const row of rows) {
    const cells = [
      row.date, row.symbol, fmtMin(row.minute), row.levelName, row.levelPrice, row.setup, row.side, row.flipSide,
      row.entry, row.stop, row.target, row.houseRule ? "yes" : "no", row.outcome,
      Number.isFinite(row.r) ? row.r.toFixed(4) : "", row.saw1r ? "yes" : "no", row.giveback ? "yes" : "no",
    ];
    lines.push(cells.map((cell) => `"${String(cell ?? "").replaceAll('"', '""')}"`).join(","));
  }
  const blob = new Blob([lines.join("\n")], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "gex-scorecard.csv";
  link.click();
  URL.revokeObjectURL(url);
}

function latestTouch() {
  const view = opts();
  const bars = state.day.bars;
  let found = null;
  for (let i = 0; i <= state.idx && i < bars.length; i++) {
    const hits = touchesAt(bars, state.day.snapshots, i, view);
    if (hits[0]) found = { ...hits[0], index: i };
  }
  return found;
}

function placeBand() {
  const band = $("band");
  if (!state.day || !chartState.series || !$("showBox").checked) {
    band.hidden = true;
    return;
  }
  const box = boxAt(state.day.boxes, minute());
  if (!box) {
    band.hidden = true;
    return;
  }
  const y1 = chartState.series.priceToCoordinate(box.high);
  const y2 = chartState.series.priceToCoordinate(box.low);
  if (y1 == null || y2 == null) {
    band.hidden = true;
    return;
  }
  let scale = 68;
  try { scale = chartState.chart.priceScale("right").width() || 68; } catch { /* default */ }
  band.hidden = false;
  band.style.top = `${Math.min(y1, y2)}px`;
  band.style.height = `${Math.max(8, Math.abs(y2 - y1))}px`;
  band.style.right = `${scale}px`;
  band.classList.toggle("focus", state.focus === "box");
}

function paintSnapshots() {
  const wrap = $("snapshots");
  wrap.replaceChildren();
  const reveal = $("bothPrints").getAttribute("aria-pressed") === "true";
  const pairs = [["Pre-market print", preSnapshot(state.day)], ["Opening print", openSnapshot(state.day)]];
  for (const [title, snap] of pairs) {
    const card = document.createElement("article");
    card.className = "card";
    const h = document.createElement("h3");
    h.textContent = title;
    card.append(h);
    if (!snap) {
      card.append(paragraph("Not in this file yet."));
    } else if (!reveal && snap.m > minute()) {
      card.append(paragraph(`Hidden until ${fmtMin(snap.m)}. Later prints stay off the replay until the clock gets there.`));
    } else {
      h.textContent = `${title} · ${fmtMin(snap.m)}`;
      card.append(bookList(snap));
    }
    wrap.append(card);
  }
}

function bookList(snap) {
  const dl = document.createElement("dl");
  dl.className = "level-list";
  for (const [id, label] of [["dte0", "Same-day"], ["all", "All-expiry"]]) {
    const book = snap.books?.[id];
    if (!book) continue;
    const dt = document.createElement("dt");
    dt.textContent = `${label} · spot ${fmtPx(snap.spot)}`;
    const dd = document.createElement("dd");
    const bits = ["P1", "HVL", "C1"].map((key) => `${key === "HVL" ? "flip" : key === "P1" ? "put" : "call"} ${fmtPx(book.levels?.[key]?.strike)}`);
    dd.textContent = `${bits.join(" · ")} · net ${fmtGex(book.netGex)}`;
    dl.append(dt, dd);
  }
  return dl;
}

function coachLog() {
  if (!state.day || opts().lock !== "live") return [];
  const m = minute();
  const rows = [];
  for (let i = 1; i < state.day.snapshots.length; i++) {
    const snap = state.day.snapshots[i];
    if (snap.m > m) break;
    const card = buildCoach(state.day.snapshots[i - 1], snap, priceAt(snap.m), boxAt(state.day.boxes, snap.m));
    if (card) rows.push(card);
  }
  return rows;
}

function priceAt(target) {
  let px = state.day.bars[0]?.o;
  for (const bar of state.day.bars) {
    if (bar.m <= target && bar.m <= minute()) px = bar.c;
  }
  return px;
}

function paintLog() {
  const log = $("log");
  log.replaceChildren();
  const rows = coachLog();
  if (!rows.length) {
    const p = document.createElement("p");
    p.className = "fine";
    p.textContent = opts().lock === "live"
      ? "No level change yet at this clock."
      : "Updates stay off while the map is locked.";
    log.append(p);
    return;
  }
  for (const card of rows) {
    const button = document.createElement("button");
    button.className = "btn ghost";
    button.type = "button";
    button.textContent = `${fmtMin(card.m)}: ${card.moves.slice(0, 2).map((mv) => `${mv.name} ${fmtPx(mv.from)} -> ${fmtPx(mv.to)}`).join("; ")}`;
    button.addEventListener("click", () => showCoach(card, { review: true }));
    log.append(button);
  }
}

function eventBetween(fromIdx, toIdx) {
  const view = opts();
  for (let i = fromIdx + 1; i <= toIdx; i++) {
    const bar = state.day.bars[i];
    const prevM = state.day.bars[i - 1]?.m ?? -1;
    if (view.lock === "live" && $("autoPause").checked) {
      const snap = state.day.snapshots.find((s) => s.m > prevM && s.m <= bar.m && !state.dismissed.has(s.at));
      if (snap) {
        const prevSnap = state.day.snapshots[state.day.snapshots.indexOf(snap) - 1];
        const card = prevSnap && buildCoach(prevSnap, snap, bar.c, boxAt(state.day.boxes, bar.m));
        if (card) return { idx: i, card };
      }
    }
    if ($("training").checked) {
      const hits = touchesAt(state.day.bars, visibleSnapshots(state.day.snapshots, bar.m, view.lock).length
        ? state.day.snapshots
        : state.day.snapshots, i, view);
      const hit = hits.find((item) => !state.touchDismissed.has(`${item.key}@${item.minute}`));
      if (hit) return { idx: i, touch: hit };
    }
  }
  return null;
}

function advance(mode) {
  if (!state.day) return false;
  if (state.idx >= state.day.bars.length - 1) {
    if (mode === "play") stop();
    render();
    return false;
  }
  const dest = Math.min(state.day.bars.length - 1, state.idx + (mode === "seek" ? 0 : nativeStep()));
  if (mode === "seek") {
    render();
    return false;
  }
  const event = eventBetween(state.idx, dest);
  state.idx = event ? event.idx : dest;
  render();
  settleGrades();
  if (event?.card) {
    stop();
    state.fromPlay = mode === "play";
    const touch = $("training").checked ? touchesAt(state.day.bars, state.day.snapshots, state.idx, opts())[0] : null;
    state.queuedTouch = touch && !state.touchDismissed.has(`${touch.key}@${touch.minute}`) ? touch : null;
    showCoach(event.card, { blocking: true });
    return false;
  }
  if (event?.touch) {
    stop();
    state.fromPlay = mode === "play";
    showTouch(event.touch);
    return false;
  }
  if (state.idx >= state.day.bars.length - 1) {
    stop();
    render();
    flushFlash();
    return false;
  }
  flushFlash();
  return true;
}

function play() {
  if (state.idx >= state.day.bars.length - 1) state.idx = 0;
  state.playing = true;
  const loop = () => {
    if (!state.playing) return;
    const keep = advance("play");
    if (keep && state.playing) {
      const delay = { 1: 340, 2: 170, 4: 85, 8: 45 }[state.speed] || 170;
      state.timer = setTimeout(loop, delay);
    }
  };
  loop();
}
function stop() {
  state.playing = false;
  if (state.timer) clearTimeout(state.timer);
  state.timer = null;
  if ($("play") && state.day) $("play").textContent = $("card").dataset.blocking === "1" ? "Resume" : "Play";
}
function resume() {
  if (state.blockingAt) state.dismissed.add(state.blockingAt);
  state.blockingAt = null;
  $("card").dataset.blocking = "";
  $("card").replaceChildren();
  if (state.pendingQuiz) {
    const note = document.createElement("p");
    note.className = "fine";
    note.textContent = `Quiz locked in: ${state.pendingQuiz.call}. It grades at the next level touch or the next print.`;
    $("card").append(note);
  }
  if (state.queuedTouch) {
    const touch = state.queuedTouch;
    state.queuedTouch = null;
    showTouch(touch);
    return;
  }
  if (state.fromPlay) play();
  else render();
}

function showCoach(card, { blocking = false, review = false } = {}) {
  const root = $("card");
  root.replaceChildren();
  root.dataset.blocking = blocking ? "1" : "";
  const box = document.createElement("article");
  box.className = "coach";
  box.append(heading("Coach"));
  box.append(kicker("What changed"), paragraph(card.changed));
  box.append(kicker("Why"), paragraph(card.whyText));
  box.append(kicker("What it means now"), paragraph(card.means));
  box.append(kicker("What a trader would watch"), paragraph(card.watch));
  const learn = document.createElement("a");
  learn.href = card.learn;
  learn.textContent = "Learn why";
  box.append(learn);
  const fine = document.createElement("p");
  fine.className = "fine";
  fine.textContent = "An if/then plan, not a trade call. Not financial advice. No guaranteed result.";
  box.append(fine);
  if (!review && $("quizOn").checked && blocking) {
    box.append(kicker("What do you expect next?"));
    const choices = document.createElement("div");
    choices.className = "choices";
    for (const call of ["reversal", "continuation", "chop"]) {
      const button = document.createElement("button");
      button.className = "btn";
      button.type = "button";
      button.textContent = call[0].toUpperCase() + call.slice(1);
      button.addEventListener("click", () => answerQuiz(card, call));
      choices.append(button);
    }
    box.append(choices);
  }
  if (state.flash?.length) {
    for (const text of state.flash) box.append(paragraph(text));
    state.flash = [];
  }
  if (blocking) {
    state.blockingAt = card.at;
    const go = document.createElement("button");
    go.className = "btn primary";
    go.type = "button";
    go.textContent = "Continue";
    go.addEventListener("click", () => {
      state.dismissed.add(card.at);
      resume();
    });
    box.append(go);
  }
  root.append(box);
  if (blocking) $("play").textContent = "Resume";
}

function answerQuiz(card, call) {
  const end = windowEndIndex(state.day.bars, state.idx, state.day.snapshots, 30);
  state.pendingQuiz = { call, bias: card.bias, from: state.day.bars[state.idx].c, gradeAt: end, box: boxWidth() };
  const note = document.createElement("p");
  note.className = "fine";
  note.textContent = `You said ${call}. We'll grade it at the next level touch or the next print.`;
  $("card").querySelector(".coach")?.append(note);
}

function showTouch(hit) {
  state.touchDismissed.add(`${hit.key}@${hit.minute}`);
  const root = $("card");
  root.replaceChildren();
  root.dataset.blocking = "1";
  const box = document.createElement("article");
  box.className = "coach";
  if (state.flash?.length) {
    for (const text of state.flash) box.append(paragraph(text));
    state.flash = [];
  }
  box.append(heading("Training"));
  box.append(paragraph(`Price reached the ${hit.name} at ${fmtPx(hit.price)} (${hit.bookId === "dte0" ? "same-day" : "all-expiry"}).`));
  box.append(paragraph("Reversal means the push fails and price closes back on the side it came from. Continuation means price accepts beyond the level and is still beyond about 30 minutes later, or at the next print. Do not trade the first touch by itself."));
  const choices = document.createElement("div");
  choices.className = "choices";
  for (const call of ["reversal", "continuation"]) {
    const button = document.createElement("button");
    button.className = "btn";
    button.type = "button";
    button.textContent = call[0].toUpperCase() + call.slice(1);
    button.addEventListener("click", () => {
      state.pendingTrain = { call, hit, gradeAt: windowEndIndex(state.day.bars, state.idx, state.day.snapshots, 30), idx: state.idx };
      resume();
    });
    choices.append(button);
  }
  box.append(choices);
  root.append(box);
  $("play").textContent = "Resume";
}

function settleGrades() {
  const notes = [];
  if (state.pendingQuiz && state.idx >= state.pendingQuiz.gradeAt) {
    const quiz = state.pendingQuiz;
    state.pendingQuiz = null;
    const outcome = gradePath(quiz.bias, quiz.from, state.day.bars[state.idx].c, quiz.box);
    const right = outcome === quiz.call;
    const saved = score();
    saved.quiz += 1;
    if (right) saved.quizRight += 1;
    saveScore(saved);
    state.session.push({ kind: "quiz", call: quiz.call, outcome, right });
    notes.push(`Quiz: you said ${quiz.call}. The tape did ${outcome}. ${right ? "That matches." : "Not this time."}`);
  }
  if (state.pendingTrain && state.idx >= state.pendingTrain.gradeAt) {
    const train = state.pendingTrain;
    state.pendingTrain = null;
    const future = state.day.bars.slice(train.idx + 1, train.gradeAt + 1);
    const result = resolveTouch(train.hit.approach, train.hit.price, future, state.day.bars[train.idx]);
    const outcome = trainingCall(result);
    const right = outcome === train.call;
    const saved = score();
    saved.train += 1;
    if (right) saved.trainRight += 1;
    saveScore(saved);
    state.session.push({ kind: "level", call: train.call, outcome, result, right, name: train.hit.name });
    const words = { held: "held", broke: "broke", overshot: "overshot, then came back" };
    notes.push(`Level: the ${train.hit.name} ${words[result]}. You said ${train.call}. ${right ? "That matches." : "Not this time."}`);
  }
  if (notes.length) state.flash = (state.flash || []).concat(notes);
}

function flushFlash() {
  if (!state.flash?.length) return;
  for (const text of state.flash) noteResult(text);
  state.flash = [];
}

function noteResult(text) {
  const p = document.createElement("p");
  p.textContent = text;
  const host = $("card").querySelector(".coach") || $("card");
  host.append(p);
}

function boxWidth() {
  const box = boxAt(state.day.boxes, minute());
  return box ? box.high - box.low : 0;
}

function paintSummary() {
  const node = $("summary");
  if (!state.day || state.idx < state.day.bars.length - 1) {
    node.hidden = true;
    return;
  }
  node.hidden = false;
  node.replaceChildren();
  node.append(heading("Day summary"));
  const regime = dayRegime(state.day, minute());
  node.append(paragraph(regime ? regime.line : "No regime print."));
  const changes = document.createElement("ul");
  for (const card of coachLog()) {
    const li = document.createElement("li");
    li.textContent = `${fmtMin(card.m)}: ${card.changed}`;
    changes.append(li);
  }
  if (!changes.childElementCount) {
    const li = document.createElement("li");
    li.textContent = "No level changes on the clocks in this file.";
    changes.append(li);
  }
  node.append(changes);
  const behavior = document.createElement("ul");
  for (const row of behaviorReport(state.day).slice(0, 12)) {
    const li = document.createElement("li");
    li.textContent = `${fmtMin(row.minute)} ${row.bookId === "dte0" ? "same-day" : "all-expiry"} ${row.name} ${fmtPx(row.price)}: ${row.result}.`;
    behavior.append(li);
  }
  node.append(behavior);
  const right = state.session.filter((item) => item.right).length;
  node.append(paragraph(state.session.length
    ? `This replay: ${right}/${state.session.length} calls matched the tape. Lifetime score is on the badge.`
    : "No quiz or training calls on this replay."));
  const fine = document.createElement("p");
  fine.className = "fine";
  fine.textContent = "Held means price closed back on the side it came from. Broke means a close beyond the level that was still beyond at the end of the window. Overshot means a deep wick through, then a close back. Not a trade record.";
  node.append(fine);
}

function requestSeek(target) {
  if (!state.day) return;
  const dest = indexAtMinute(state.day.bars, target);
  if ($("training").checked && dest > state.idx) {
    state.seekHold = dest;
    const root = $("card");
    root.replaceChildren();
    const box = document.createElement("article");
    box.className = "coach";
    box.append(paragraph("That jump reveals later bars. In training mode the rest of the day stays hidden until you choose to show it."));
    const go = document.createElement("button");
    go.className = "btn";
    go.type = "button";
    go.textContent = "Show it";
    go.addEventListener("click", () => {
      state.idx = state.seekHold;
      state.seekHold = null;
      root.replaceChildren();
      render();
      settleGrades();
    });
    const stay = document.createElement("button");
    stay.className = "btn ghost";
    stay.type = "button";
    stay.textContent = "Stay here";
    stay.addEventListener("click", () => root.replaceChildren());
    const row = document.createElement("div");
    row.className = "choices";
    row.append(go, stay);
    box.append(row);
    root.append(box);
    return;
  }
  stop();
  state.idx = dest;
  render();
  settleGrades();
}

function heading(text) {
  const node = document.createElement("h3");
  node.textContent = text;
  return node;
}
function kicker(text) {
  const node = document.createElement("p");
  node.className = "kicker";
  node.textContent = text;
  return node;
}
function paragraph(text) {
  const node = document.createElement("p");
  node.textContent = text;
  return node;
}

let calMonth = null;
function openCal() {
  calMonth = state.date.slice(0, 7);
  paintCal();
  $("cal").showModal();
}
function shiftMonth(delta) {
  const [y, m] = calMonth.split("-").map(Number);
  const next = new Date(Date.UTC(y, m - 1 + delta, 1));
  calMonth = next.toISOString().slice(0, 7);
  paintCal();
}
function paintCal() {
  const [y, m] = calMonth.split("-").map(Number);
  const label = new Date(Date.UTC(y, m - 1, 1)).toLocaleString("en-US", { month: "long", year: "numeric", timeZone: "UTC" });
  $("calLabel").textContent = label;
  const today = todayET();
  const start = HISTORY_START.slice(0, 7);
  const end = today.slice(0, 7);
  $("calPrev").disabled = calMonth <= start;
  $("calNext").disabled = calMonth >= end;
  const grid = $("calGrid");
  grid.replaceChildren();
  for (const name of ["Mon", "Tue", "Wed", "Thu", "Fri"]) {
    const cell = document.createElement("div");
    cell.className = "wd";
    cell.textContent = name;
    grid.append(cell);
  }
  const last = new Date(Date.UTC(y, m, 0)).toISOString().slice(0, 10);
  const days = tradingDays(`${calMonth}-01`, last).filter((iso) => iso <= today && iso.slice(0, 7) === calMonth);
  const known = availableDates();
  for (const iso of days) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "day";
    button.textContent = String(Number(iso.slice(8)));
    const has = known.has(iso);
    if (!has) {
      button.classList.add("off");
      button.disabled = true;
      button.title = "No file yet";
    } else if ((state.manifest?.symbols?.[state.symbol]?.sampleDates || []).includes(iso) || state.manifest?.symbols?.[state.symbol]?.sample) {
      button.classList.add("sample");
      button.title = "Sample tape";
    }
    button.addEventListener("click", () => {
      state.date = iso;
      state.focus = null;
      $("cal").close();
      loadDay();
    });
    grid.append(button);
  }
}

boot();
