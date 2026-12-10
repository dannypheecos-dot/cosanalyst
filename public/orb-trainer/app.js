/* ORB Replay Trainer · CosAnalyst. Static, no network calls beyond ./data. */
(function () {
  "use strict";
  // ---- Practice badge thresholds ----
  var BADGE = { reps: 50, acc: 0.55, avgR: 0 };
  var HARD_EXIT_M = 660;           // 11:00 ET
  var BASE_URL = "https://cosanalyst.com/orb-trainer/";
  var STRAT_KEY = "cosOrbStrategy";

  var RS = null;                    // data/ruleset.json: which setups are rule trades vs sit-outs
  var NAMES = {};                   // setup key -> display name (from the ruleset)
  var SIGNAMES = {
    mid_break: "Mid break", mid_reject: "Mid rejection", rscalp: "R-scalp (first close outside the range)",
    or_break: "Range break", bnr: "Break and retest (BNR)", break_back: "Break-back", three_bar: "Three-bar at a key level"
  };
  var RULES = {
    mid_break: { long: "Price had been below the mid and just closed back above it. Sellers couldn't hold it down, and a failed bearish move is one of the most bullish things you'll see. The bias flips bullish, and the trade aims for the ORH.", short: "Price had been above the mid and just closed back below it. Buyers couldn't hold it up, and a failed bullish move is one of the most bearish things you'll see. The bias flips bearish, and the trade aims for the ORL." },
    mid_reject: "Price tested the mid and couldn't close through it. The bias you already had stays in place, so you trade away from the mid toward the range edge. A close through the mid would have flipped the bias.",
    rscalp: "This is the first strong close outside the opening range. It's a quick risk-box scalp: the stop goes back at the broken edge and the target is a few points of follow-through. You need a decisive close, not just a wick poke.",
    or_break: "Price closed outside the range again. Above the ORH is an uptrend, and below the ORL is a downtrend. The stop sits back inside the range at the broken edge. A close back inside means the breakout is wrong.",
    bnr: "Price broke out, came back to test the broken edge, held it, and closed back outside. That retest is the continuation entry. The stop goes back inside the range, and the target is follow-through beyond the edge.",
    break_back: "Price had been outside the range and closed back inside through the edge. That close exits any breakout trade, and it often starts a reversal. The mid is the first target and the far edge is next.",
    three_bar: "A trend candle, then a pause candle, then a break of the trend candle's body. The stop goes beyond the pause candle. The trainer only counts three-bars that form at the ORH, the mid or the ORL, because random three-bars are noise."
  };

  var STRATS = window.ORB_STRATEGIES;
  var strat = STRATS.get("mid-orb");
  var gapIndex = null;
  function readStrategyId() {
    var q = new URLSearchParams(location.search).get("strategy");
    if (q && STRATS.get(q)) return q;
    try { var saved = localStorage.getItem(STRAT_KEY); if (saved && STRATS.get(saved)) return saved; } catch (e) {}
    return "mid-orb";
  }
  function shareUrl() {
    return BASE_URL + "?strategy=" + encodeURIComponent(strat.id);
  }
  function updateShare() {
    var u = encodeURIComponent(shareUrl()), t = encodeURIComponent(strat.shareText);
    $("shX").href = "https://twitter.com/intent/tweet?text=" + t + "&url=" + u;
    $("shTg").href = "https://t.me/share/url?url=" + u + "&text=" + t;
    $("shFb").href = "https://www.facebook.com/sharer/sharer.php?u=" + u;
    $("shRd").href = "https://www.reddit.com/submit?url=" + u + "&title=" + encodeURIComponent(strat.shareTitle);
    $("shSms").href = "sms:?&body=" + t + "%20" + u;
  }
  function applyCopy() {
    $("heroKicker").textContent = strat.kicker;
    $("heroTitle").textContent = strat.title;
    $("heroLede").innerHTML = strat.lede;
    $("studyNote").innerHTML = strat.study;
    $("idleStudyRest").textContent = strat.study.replace(/^.*?<\/b>\s*/, "").replace(/<[^>]+>/g, "");
    $("idleSteps").innerHTML = strat.idleSteps.map(function (s) { return "<li>" + s + "</li>"; }).join("");
    $("idleTf").innerHTML = strat.idleTf;
    $("rulesKicker").textContent = strat.rulesKicker;
    $("rulesTitle").textContent = strat.rulesTitle;
    $("rulesIntro").textContent = strat.rulesIntro;
    $("noteATitle").textContent = strat.noteATitle;
    $("noteABody").innerHTML = strat.noteA;
    $("noteBTitle").textContent = strat.noteBTitle;
    $("noteBBody").innerHTML = strat.noteB;
    document.querySelector("[data-side=long]").textContent = strat.longLabel;
    document.querySelector("[data-side=short]").textContent = strat.shortLabel;
    $("poolWrap").hidden = !strat.pool;
    document.querySelectorAll("#stratToggle [data-strategy]").forEach(function (b) {
      var on = b.getAttribute("data-strategy") === strat.id;
      b.setAttribute("aria-selected", on ? "true" : "false");
    });
    updateShare();
  }
  function buildToggle() {
    var box = $("stratToggle");
    box.innerHTML = STRATS.order.map(function (id) {
      var s = STRATS.get(id);
      return '<button type="button" role="tab" data-strategy="' + s.id + '" aria-selected="false">' + s.label + "</button>";
    }).join("");
    box.addEventListener("click", function (e) {
      var b = e.target.closest("[data-strategy]");
      if (!b || b.getAttribute("data-strategy") === strat.id) return;
      setStrategy(b.getAttribute("data-strategy"));
    });
  }
  function setStrategy(id, opts) {
    var next = STRATS.get(id) || STRATS.get("mid-orb");
    strat = next;
    try { localStorage.setItem(STRAT_KEY, strat.id); } catch (e) {}
    if (!opts || !opts.keepUrl) {
      var url = new URL(location.href);
      if (strat.id === "mid-orb" && !url.searchParams.get("strategy") && opts && opts.initial) {
        /* default URL stays clean */
      } else {
        url.searchParams.set("strategy", strat.id);
        history.replaceState(null, "", url.pathname + url.search + url.hash);
      }
    }
    S = loadStats();
    rulesBuilt = false;
    applyCopy();
    renderStats();
    if (!opts || !opts.initial) { state = "idle"; loadDay(); }
  }
  var LC = window.LightweightCharts;
  var $ = function (id) { return document.getElementById(id); };
  var C = { ink: "#1A1D1C", ink2: "#3B403E", muted: "#8B8D86", line: "#E6DECF", mint: "#1F8A5B", mintL: "#70E0A5", red: "#C53D32", paper: "#FBF8F1", hollow: "#FBF8F1" };

  // ---------- stats ----------
  function blankStats() { return { reps: 0, right: 0, taken: 0, wins: 0, sumR: 0, streak: 0, best: 0, missed: 0, by: {}, seen: [], days: 0 }; }
  function loadStats() { try { var s = JSON.parse(localStorage.getItem(strat.statsKey)); return s && typeof s.reps === "number" ? Object.assign(blankStats(), s) : blankStats(); } catch (e) { return blankStats(); } }
  function saveStats() { try { localStorage.setItem(strat.statsKey, JSON.stringify(S)); } catch (e) {} }
  var S = blankStats();

  // ---------- chart ----------
  var chartEl = $("chart");
  var chart = LC.createChart(chartEl, {
    autoSize: true,
    layout: { background: { type: "solid", color: C.paper }, textColor: C.ink2, fontFamily: "-apple-system,Segoe UI,Roboto,Arial,sans-serif", fontSize: 12, attributionLogo: false },
    grid: { vertLines: { color: "rgba(26,29,28,0.05)" }, horzLines: { color: "rgba(26,29,28,0.06)" } },
    rightPriceScale: { borderColor: C.line, scaleMargins: { top: 0.08, bottom: 0.08 } },
    timeScale: { borderColor: C.line, timeVisible: true, secondsVisible: false, rightOffset: 2, tickMarkFormatter: function (t) { return hhmm(t); } },
    localization: { timeFormatter: function (t) { return hhmm(t) + " ET"; } },
    crosshair: { mode: LC.CrosshairMode.Normal },
    handleScale: { axisPressedMouseMove: { time: false, price: true } }
  });
  var series = chart.addCandlestickSeries({
    upColor: C.hollow, downColor: C.ink, borderUpColor: C.ink, borderDownColor: C.ink, wickUpColor: C.ink, wickDownColor: C.ink,
    priceLineVisible: false, lastValueVisible: true,
    autoscaleInfoProvider: function (orig) { return autoRange() || orig(); }
  });
  // Scale to today's revealed bars + levels + active trade lines (prior-day context never squeezes the view).
  function autoRange() {
    if (!D || idx < 0) return null;
    var lo = Infinity, hi = -Infinity;
    for (var i = 0; i <= idx; i++) { if (D.l[i] < lo) lo = D.l[i]; if (D.h[i] > hi) hi = D.h[i]; }
    if (strat.id === "gap-and-go" && D.gg) { lo = Math.min(lo, D.gg.pdc, D.gg.low); hi = Math.max(hi, D.gg.pdc, D.gg.high); }
    else if (idx >= 14) { lo = Math.min(lo, D.orl); hi = Math.max(hi, D.orh); }
    if (trade && trade.stop) { lo = Math.min(lo, trade.stop, trade.target); hi = Math.max(hi, trade.stop, trade.target); }
    var pad = (hi - lo) * 0.06 || 1;
    return { priceRange: { minValue: lo - pad, maxValue: hi + pad } };
  }
  function hhmm(t) { var d = new Date(t * 1000); var h = d.getUTCHours(), m = d.getUTCMinutes(); return (h > 12 ? h - 12 : h) + ":" + (m < 10 ? "0" : "") + m; }
  var TODAY0 = Date.UTC(2000, 0, 4) / 1000, PREV0 = Date.UTC(2000, 0, 3) / 1000;
  function tOf(base, m) { return base + m * 60; }

  // ---------- state ----------
  var D = null, idx = -1, nextDec = 0, state = "idle", timer = null, lines = {}, markers = [], trade = null, log = [], forwardTo = -1, index = null, decQueue = [];
  var allBars = [], pendingMarks = [];

  function clearLines() { Object.keys(lines).forEach(function (k) { try { series.removePriceLine(lines[k]); } catch (e) {} }); lines = {}; }
  function setLine(key, price, opts) {
    if (lines[key]) { lines[key].applyOptions(Object.assign({ price: price }, opts || {})); return; }
    lines[key] = series.createPriceLine(Object.assign({ price: price, lineWidth: 1, lineStyle: LC.LineStyle.Solid, axisLabelVisible: true }, opts || {}));
  }
  function dropLine(key) { if (lines[key]) { series.removePriceLine(lines[key]); delete lines[key]; } }

  function fmt(x) { return D && D.sym === "SPY" ? x.toFixed(2) : x.toFixed(2); }
  function pts(x) { return (Math.round(x * 100) / 100).toFixed(2); }
  function clockOf(i) { var m = D.m[i]; var h = Math.floor(m / 60), mm = m % 60; return (h > 12 ? h - 12 : h) + ":" + (mm < 10 ? "0" : "") + mm; }

  function render() {
    var data = [];
    if (D.prev) for (var p = 0; p < D.prev.m.length; p++) data.push({ time: tOf(PREV0, D.prev.m[p]), open: D.prev.o[p], high: D.prev.h[p], low: D.prev.l[p], close: D.prev.c[p], color: "rgba(26,29,28,0.25)", borderColor: "rgba(26,29,28,0.35)", wickColor: "rgba(26,29,28,0.35)" });
    for (var i = 0; i < D.m.length; i++) {
      var t = tOf(TODAY0, D.m[i]);
      if (i <= idx) data.push({ time: t, open: D.o[i], high: D.h[i], low: D.l[i], close: D.c[i] });
      else data.push({ time: t });
    }
    series.setData(data);
    series.setMarkers(markers.slice().sort(function (a, b) { return a.time - b.time; }));
  }

  function fitView() {
    var n = (D.prev ? D.prev.m.length : 0) + D.m.length;
    chart.timeScale().setVisibleLogicalRange({ from: Math.max(0, (D.prev ? D.prev.m.length : 0) - 12), to: n + 1 });
  }

  // ---------- data ----------
  // Same ?v= as this script tag in index.html, so a fresh app.js also busts cached JSON (GitHub Pages max-age=14400).
  var ASSET_V = (function () {
    var src = (document.currentScript && document.currentScript.src) || "";
    var m = /[?&]v=([^&#]+)/.exec(src);
    return m ? decodeURIComponent(m[1]) : "20261210a";
  })();
  function withV(u) { return u + (u.indexOf("?") >= 0 ? "&" : "?") + "v=" + encodeURIComponent(ASSET_V); }
  function fetchJSON(u) { u = withV(u); return fetch(u, { cache: "no-cache" }).then(function (r) { if (!r.ok) throw new Error(u + " " + r.status); return r.json(); }); }
  var mode = "random", loadSeq = 0;
  function dayList() {
    if (strat.id === "gap-and-go") return (gapIndex && gapIndex.days) || [];
    var pool = $("pool").value;
    return index.days.filter(function (d) { return pool === "all" || d.pool === pool; });
  }
  function pickDay() {
    var list = dayList();
    if (!list.length) return null;
    var fresh = list.filter(function (d) { return S.seen.indexOf(d.id) < 0; });
    if (!fresh.length) { S.seen = S.seen.filter(function (id) { return !list.some(function (d) { return d.id === id; }); }); fresh = list; }
    var q = new URLSearchParams(location.search).get("day");
    if (q && list.some(function (d) { return d.id === q; })) return q;
    return fresh[Math.floor(Math.random() * fresh.length)].id;
  }
  var rsP = null;
  function loadRuleset() {
    if (!rsP) rsP = fetchJSON("data/ruleset.json").then(function (j) {
      RS = j; NAMES = {}; RS.byK = {};
      RS.setups.forEach(function (st) { NAMES[st.k] = st.name; RS.byK[st.k] = st; });
      window.ORB_RULES.setRuleset(RS); window.ORB_RULESET = RS; renderStats();
      return RS;
    });
    return rsP;
  }
  function loadDay(forcedId) {
    var seq = ++loadSeq;
    stop(); mode = forcedId ? "picked" : "random";
    $("loading").hidden = false; $("loading").textContent = forcedId ? "Loading that morning…" : "Loading a random morning…";
    var go = function () {
      var id = forcedId || pickDay();
      if (!id) { $("loading").hidden = false; $("loading").textContent = "No mornings in this strategy's pool."; return; }
      if (forcedId && strat.id === "gap-and-go" && gapIndex && !gapIndex.days.some(function (d) { return d.id === forcedId; })) {
        $("loading").hidden = false; $("loading").textContent = "That morning isn't a 0.30% gap day. Loading one that is…";
        id = pickDay();
      }
      return fetchJSON("data/days/" + id + ".json").then(function (day) { if (seq === loadSeq) startDay(day); });
    };
    var ready = index && (strat.id !== "gap-and-go" || gapIndex);
    (ready ? go() : Promise.all([fetchJSON("data/index.json"), fetchJSON("data/gap-days.json"), loadRuleset()]).then(function (a) { index = a[0]; gapIndex = a[1]; return go(); })).catch(function (e) { $("loading").hidden = false; $("loading").textContent = "Couldn't load replay data (" + e.message + ")."; });
  }
  function startDay(day) {
    D = day; idx = -1; nextDec = 0; trade = null; log = []; markers = []; pendingMarks = []; forwardTo = -1; clearLines();
    if (strat.id === "gap-and-go") {
      D.gg = window.ORB_STRATEGIES.analyzeGap(D);
      D.dec = D.gg ? [D.gg] : [];
    } else D.gg = null;
    if (D.prev) setLine("pdc", D.prev.pdc, { color: "rgba(26,29,28,0.35)", lineStyle: LC.LineStyle.Dotted, title: "Prior close", axisLabelVisible: false });
    if (mode === "picked") { $("sym").textContent = (D.sym === "SPY" ? "SPY" : "SPX") + " · " + niceDate(D.date, true); $("sym").className = "pill picked"; }
    else { $("sym").textContent = (D.sym === "SPY" ? "SPY" : "SPX") + " · date hidden"; $("sym").className = "pill"; }
    $("bias").textContent = strat.biasIdle; $("bias").className = "pill quiet";
    $("clock").textContent = "9:29 ET";
    step(); // reveal 9:30
    render(); fitView(); $("loading").hidden = true;
    show("pIdle"); setPlayLabel(); hideToast();
    window.__orb = { id: D.id, decs: D.dec.length, mode: mode, sym: D.sym, strategy: strat.id, date: mode === "picked" ? D.date : null, gap: D.gg || null };
  }

  // ---------- replay ----------
  function speed() { return +$("speed").value; }
  function delay() { return state === "forward" ? Math.max(40, 120 / Math.max(1, speed() / 3)) : 1000 / speed(); }
  function play() { if (!D || state === "decide" || state === "stop" || state === "result" || state === "done") return; if (state !== "forward") state = "playing"; setPlayLabel(); tick(); }
  function stop() { if (timer) { clearTimeout(timer); timer = null; } }
  function pause() { stop(); if (state === "playing") state = "paused"; setPlayLabel(); }
  function tick() {
    stop();
    if (!advance()) return;
    timer = setTimeout(tick, delay());
  }
  function step() {
    if (idx >= D.m.length - 1) { endDay(); return false; }
    idx++;
    onBar(idx);
    return true;
  }
  // returns true if playback should keep going
  function advance() {
    if (!step()) return false;
    render();
    if (state === "forward") {
      if (idx >= forwardTo) { state = "result"; showResult(); return false; }
      return true;
    }
    // skip decisions that were passed during a trade
    while (nextDec < D.dec.length && D.dec[nextDec].i < idx) nextDec++;
    if (nextDec < D.dec.length && D.dec[nextDec].i === idx) { stop(); state = "decide"; askDecision(D.dec[nextDec]); return false; }
    if (idx >= D.m.length - 1) { endDay(); return false; }
    return state === "playing";
  }
  function gapSigned(pct) { return (pct >= 0 ? "+" : "−") + Math.abs(pct).toFixed(2) + "%"; }
  function updateGapBias() {
    var g = D.gg, b = $("bias");
    if (!g) { b.textContent = strat.biasIdle; b.className = "pill quiet"; return; }
    var dir = g.gapPct >= 0 ? "Gap up " : "Gap down ";
    b.textContent = dir + gapSigned(g.gapPct) + " · " + g.candle + " candle";
    b.className = "pill " + (g.candle === "green" ? "bull" : g.candle === "red" ? "bear" : "quiet");
  }
  function onBar(i) {
    var m = D.m[i];
    $("clock").textContent = clockOf(i) + " ET";
    if (strat.id === "gap-and-go") {
      if (D.gg && i === D.gg.i) {
        $("clock").textContent = "9:35 ET";
        setLine("hi5", D.gg.high, { color: C.ink, lineWidth: 2, title: "5-min high" });
        setLine("lo5", D.gg.low, { color: C.ink, lineWidth: 2, title: "5-min low" });
        markers.push({ time: tOf(TODAY0, m), position: "aboveBar", color: C.muted, shape: "square", size: 0.4, text: "9:35" });
        toast("<b>9:35 ET · First candle closed.</b> Gap " + gapSigned(D.gg.gapPct) + " · " + D.gg.candle + " candle.", 4500);
        updateGapBias();
      }
      pendingMarks = pendingMarks.filter(function (p) { if (p.j <= i) { markers.push(p.mk); return false; } return true; });
      return;
    }
    if (m === 569 + ((RS && RS.anchorMinutes) || 15)) { // last range bar closed -> range locked
      setLine("orh", D.orh, { color: C.ink, lineWidth: 2, title: "ORH" });
      setLine("mid", D.mid, { color: C.mint, lineWidth: 2, lineStyle: LC.LineStyle.Dashed, title: "mid" });
      setLine("orl", D.orl, { color: C.ink, lineWidth: 2, title: "ORL" });
      var span = D.orh - D.orl;
      var msg = "<b>" + clockOf(i + 1 < D.m.length ? i + 1 : i) + " · Range locked.</b> ORH " + fmt(D.orh) + " · mid " + fmt(D.mid) + " · ORL " + fmt(D.orl) + " (" + pts(span) + " pts).";
      if (D.near === "high") msg += " Price closed the range at its <b>high</b>, so watch for a reversal. That's a warning, not an entry.";
      if (D.near === "low") msg += " Price closed the range at its <b>low</b>, so watch for a reversal. That's a warning, not an entry.";
      toast(msg, 4500);
    }
    if (m === 600) markers.push({ time: tOf(TODAY0, m), position: "aboveBar", color: C.muted, shape: "square", size: 0.4, text: "10:00" });
    if (m === HARD_EXIT_M) markers.push({ time: tOf(TODAY0, m), position: "aboveBar", color: C.red, shape: "square", size: 0.4, text: "11:00 exit" });
    if (m >= 570 + ((RS && RS.anchorMinutes) || 15)) updateBias(i);
    pendingMarks = pendingMarks.filter(function (p) { if (p.j <= i) { markers.push(p.mk); return false; } return true; });
  }
  function updateBias(i) {
    var c = D.c[i], b = $("bias"), up = false, dn = false;
    for (var k = 15; k <= i; k++) { if (D.c[k] > D.orh) { up = true; break; } if (D.c[k] < D.orl) { dn = true; break; } }
    if (up) { b.textContent = "Uptrend (broke ORH)"; b.className = "pill bull"; }
    else if (dn) { b.textContent = "Downtrend (broke ORL)"; b.className = "pill bear"; }
    else if (c > D.mid) { b.textContent = "Bullish (above mid)"; b.className = "pill bull"; }
    else if (c < D.mid) { b.textContent = "Bearish (below mid)"; b.className = "pill bear"; }
    else { b.textContent = "At mid"; b.className = "pill quiet"; }
  }

  // ---------- decisions ----------
  var cur = null;
  function askDecision(d) {
    cur = d; window.__orbCur = d; setPlayLabel(); hideToast();
    $("dPrompt").textContent = strat.decidePrompt;
    if (d.kind === "gap") {
      $("dTime").textContent = "Decision point · 9:35 ET";
      var dir = d.gapPct >= 0 ? "up" : "down";
      $("dContext").innerHTML = "Gap " + dir + " <b>" + gapSigned(d.gapPct) + "</b> from yesterday's close " + fmt(d.pdc) + ". First candle <b>" + d.candle + "</b>: open " + fmt(d.open) + ", 9:35 close " + fmt(d.close) + ". 5-min high " + fmt(d.high) + " · low " + fmt(d.low) + ".";
      show("pDecide"); focusPanel();
      return;
    }
    $("dTime").textContent = "Decision point · " + clockOf(d.i) + " ET";
    $("dContext").innerHTML = 'Entry is this bar\'s close: <b id="dEntry">' + fmt(d.entry) + '</b>. Range: ORH <span id="dOrh">' + fmt(D.orh) + '</span> · mid <span id="dMid">' + fmt(D.mid) + '</span> · ORL <span id="dOrl">' + fmt(D.orl) + "</span>";
    setLine("entry", d.entry, { color: C.ink2, lineStyle: LC.LineStyle.Dotted, title: "entry", lineWidth: 1 });
    show("pDecide"); focusPanel();
  }
  function planFor(side) {
    var d = cur;
    if (side === d.side) return { stop: d.stop, target: d.target, src: d.stopSrc, note: d.stopNote, tnote: d.tnote, mode: d.stopMode || "touch" };
    return { stop: d.opp.stop, target: d.opp.target, src: "trainer", note: "Trainer default: the same distance as the setup's stop, on the other side.", tnote: "same reward-to-risk as the setup", mode: "touch" };
  }
  function chooseSide(side) {
    if (cur && cur.kind === "gap") { trade = { side: side }; return gradeGap(); }
    if (side === "skip") { trade = { side: "skip" }; return runForward(); }
    var p = planFor(side);
    trade = { side: side, dir: side === "long" ? 1 : -1, entry: cur.entry, stop: p.stop, defStop: p.stop, target: p.target, src: p.src, note: p.note, tnote: p.tnote, mode: p.mode };
    state = "stop";
    $("sSide").textContent = side === "long" ? "Long" : "Short";
    $("sEntry").textContent = fmt(cur.entry);
    $("stopIn").step = D.sym === "SPY" ? "0.05" : "0.25";
    if (trade.target != null) setLine("target", trade.target, { color: C.mint, lineWidth: 2, title: "target" });
    updateStop(trade.stop);
    $("stopSrc").textContent = p.mode === "close" ? "Rule stop, close-based: you're out on the first 1-minute close beyond this line, not on a wick. Move it if you like; it stays close-based."
      : (p.src === "trainer" ? "Trainer default stop. " : "Rule stop. ") + p.note.replace(/^Trainer default: (.)/, function (_, ch) { return ch.toUpperCase(); });
    chartEl.classList.add("drag");
    render();
    show("pStop"); focusPanel();
  }
  function validStop(x) { return trade && isFinite(x) && trade.dir * (trade.entry - x) > 0.009 && (trade.target == null || trade.dir * (trade.target - x) > 0); }
  function rUnitOf(t) { var risk = Math.abs(t.entry - t.stop); return t.mode === "close" ? Math.max(risk, ((RS && RS.rFloorPctOfRange) || 0.1) * (D.orh - D.orl)) : risk; }
  function updateStop(x) {
    x = Math.round(x * 100) / 100;
    var ok = validStop(x);
    if (ok) trade.stop = x;
    $("stopIn").value = trade.stop.toFixed(2);
    var risk = Math.abs(trade.entry - trade.stop), ru = rUnitOf(trade);
    var info = "Risk <b>" + pts(risk) + "</b> pts";
    if (trade.target == null) info += " · no target (this case is a sit-out), so it rides to the stop or 11:00.";
    else { var rew = Math.abs(trade.target - trade.entry); info += " · target " + fmt(trade.target) + " (" + trade.tnote + ") · reward <b>" + pts(rew) + "</b> pts · <b>" + (rew / ru).toFixed(2) + "R</b> if it hits."; }
    if (ru > risk + 0.004) info += " 1R is floored at " + pts(ru) + " pts (10% of the range).";
    $("stopInfo").innerHTML = info + (ok ? "" : " <span style='color:#C53D32'>The stop has to sit on the losing side of entry.</span>");
    setLine("stop", trade.stop, { color: C.red, lineWidth: 2, title: trade.mode === "close" ? "stop on close (drag)" : "stop (drag)" });
  }
  // Mirrors tools/build_data.py sim2(): touch or close-based stop, touch target, 11:00 exit at the 10:59 close.
  function simulate(t, from) {
    var risk = rUnitOf(t), close = t.mode === "close";
    for (var j = from + 1; j < D.m.length; j++) {
      if (D.m[j] >= HARD_EXIT_M) { var px = D.c[j - 1]; return { res: "time", j: j - 1, px: px, r: round2(t.dir * (px - t.entry) / risk) }; }
      if (!close && (t.dir > 0 ? D.l[j] <= t.stop : D.h[j] >= t.stop)) return { res: "stop", j: j, px: t.stop, r: round2(t.dir * (t.stop - t.entry) / risk) };
      if (t.target != null && (t.dir > 0 ? D.h[j] >= t.target : D.l[j] <= t.target)) return { res: "target", j: j, px: t.target, r: round2(Math.abs(t.target - t.entry) / risk) };
      if (close && (t.dir > 0 ? D.c[j] < t.stop : D.c[j] > t.stop)) return { res: "stop", j: j, px: D.c[j], r: round2(t.dir * (D.c[j] - t.entry) / risk) };
    }
    var last = D.m.length - 1; return { res: "time", j: last, px: D.c[last], r: round2(t.dir * (D.c[last] - t.entry) / risk) };
  }
  function round2(x) { return Math.round(x * 100) / 100; }
  function runForward() {
    chartEl.classList.remove("drag");
    if (trade && trade.side !== "skip") setLine("stop", trade.stop, { color: C.red, lineWidth: 2, title: "stop" });
    var d = cur;
    if (trade.side !== "skip") { trade.out = simulate(trade, d.i); forwardTo = trade.out.j; }
    else { forwardTo = Math.max(d.out.j, d.opp.j); dropLine("entry"); }
    // Never run past the next setup: a wide custom stop shouldn't cost the rest of the day's reps.
    var nx = D.dec[nextDec + 1];
    trade.cut = false;
    if (nx && forwardTo >= nx.i) { forwardTo = nx.i - 1; trade.cut = true; }
    // Next setup on the very next bar: grade now, without advancing, so that pause isn't lost.
    if (nx && nx.i === d.i + 1 && trade.cut) { forwardTo = d.i; }
    else forwardTo = Math.max(forwardTo, d.i + 1);
    markers.push({ time: tOf(TODAY0, D.m[d.i]), position: trade.side === "short" ? "aboveBar" : "belowBar", color: trade.side === "long" ? C.mint : trade.side === "short" ? C.red : C.muted, shape: trade.side === "long" ? "arrowUp" : trade.side === "short" ? "arrowDown" : "circle", text: trade.side === "skip" ? "skip" : trade.side });
    state = "forward"; show(null); setPlayLabel();
    if (forwardTo <= idx) { state = "result"; render(); showResult(); return; }
    tick();
  }
  var TRIG = {
    mid_side_at: { long: "at the 10:00 close, price was above the mid", short: "at the 10:00 close, price was below the mid" },
    mid_break: { long: "price closed back above the mid after being below it", short: "price closed back below the mid after being above it" },
    mid_reject: { long: "price tested the mid from above and closed back above it", short: "price tested the mid from below and closed back below it" },
    rscalp: { long: "the first decisive close above ORH today", short: "the first decisive close below ORL today" },
    or_break: { long: "price closed above ORH again", short: "price closed below ORL again" },
    bnr: { long: "price retested ORH from above and held", short: "price retested ORL from below and held" },
    break_back: { long: "price closed back above ORL after closing below it", short: "price closed back below ORH after closing above it" },
    three_bar: { long: "trend bar, pause bar, then a close through the trend bar's body", short: "trend bar, pause bar, then a close through the trend bar's body" }
  };
  var STOPW = {
    mid_break: "the other side of the mid or the trigger candle, whichever is further", mid_reject: "the other side of the mid or the test candle, whichever is further",
    break_back: "beyond the trigger candle's extreme", rscalp: "back inside the range at the broken edge", or_break: "back inside the range at the broken edge",
    bnr: "back inside the range at the broken edge", three_bar: "beyond the pause candle"
  };
  function stOf(d) { return (RS && RS.byK[d.k]) || { role: d.role, name: d.k }; }
  function statTxt(s) { return s ? s.n.toLocaleString("en-US") + " trades, " + s.win + "% wins, " + (s.exp > 0 ? "+" : "−") + Math.abs(s.exp).toFixed(2) + " SPY pts/trade" : ""; }
  function ruleSummary(d) {
    var st = stOf(d), sug = d.side, opp = sug === "long" ? "short" : "long", cap = function (x) { return x.charAt(0).toUpperCase() + x.slice(1); };
    var rs = function (r) { return (r > 0 ? "+" : "") + r.toFixed(2) + "R"; };
    var trig = (TRIG[d.sig] || {})[sug] || "";
    var why, stopL;
    if (d.role === "edge") {
      why = "<b>Why " + cap(sug) + ":</b> This is one of our 2 rules: " + trig + ". Backtest: " + statTxt(st.stats) + ". A rule trade is taken every time, win or lose.";
      stopL = "<b>Rule stop:</b> the first 1-minute close back " + (d.stop === D.mid ? "through the mid" : sug === "long" ? "below the ORL" : "above the ORH") + " (" + fmt(d.stop) + "), close-based. Target " + fmt(d.target) + " (" + d.tnote + ").";
    } else {
      why = "<b>Why Skip:</b> " + (st.why || "No tested edge.") + (trig ? " (It fired because " + trig + ".)" : "");
      stopL = d.target == null ? "<b>If you'd held the " + sug + " anyway:</b> stop on a close back through the mid (" + fmt(d.stop) + "), no target, out by 11:00."
        : "<b>If you'd taken it:</b> stop " + fmt(d.stop) + " (" + (STOPW[d.sig] || "trainer default") + "), target " + fmt(d.target) + " (" + d.tnote + ").";
    }
    var res = d.out.res, at = clockOf(d.out.j) + " ET";
    var what = "<b>What happened" + (d.role === "edge" ? "" : " if taken") + ":</b> ";
    if (res === "target") what += "The " + sug + " hit its target at " + at + " for " + rs(d.out.r) + ".";
    else if (res === "stop") what += "The " + sug + " was stopped at " + at + (d.stopMode === "close" ? " on a close at " + fmt(d.out.px) : "") + " (" + rs(d.out.r) + ").";
    else what += "Neither stop nor target was hit, so the 11:00 ET exit closed the " + sug + " for " + rs(d.out.r) + ".";
    what += " Going " + opp + " instead would have made " + rs(d.opp.r) + ".";
    return [why, stopL, what];
  }
  function gradeGap() {
    stop();
    var d = cur, t = trade, right = t.side === d.correct;
    S.reps++;
    if (right) { S.right++; S.streak++; S.best = Math.max(S.best, S.streak); } else S.streak = 0;
    if (t.side !== "skip") S.taken++;
    var by = S.by[d.k] || (S.by[d.k] = { n: 0, right: 0, missed: 0 });
    by.n++; if (right) by.right++;
    var missed = t.side === "skip" && d.correct !== "skip";
    if (missed) { S.missed++; by.missed++; }
    saveStats(); renderStats();
    log.push({ i: d.i, k: d.k, kind: "gap", side: t.side, r: 0, right: right, correct: d.correct });
    var call = d.correct === "long" ? "Long (call)" : d.correct === "short" ? "Short (put)" : "Skip";
    var b = $("rBadge");
    b.textContent = right ? "Right" : "Miss";
    b.className = "rbadge " + (right ? "win" : "loss");
    $("rKind").textContent = right ? "Right read" : "Wrong read";
    if (d.correct === "skip") $("rTitle").textContent = right ? "No alert. The gap and the first candle don't agree." : "No alert on this open. The rule is to skip.";
    else $("rTitle").textContent = right ? "Take it. The gap and the first candle agree." : "This open qualifies. The rule is to take the " + (d.correct === "long" ? "call" : "put") + ".";
    var you = t.side === "skip" ? "You skipped" : "You went " + (t.side === "long" ? "long (call)" : "short (put)");
    $("rRead").innerHTML = you + ". Right read: <b class='" + (right ? "ok" : "no") + "'>" + call + "</b>.";
    $("rSetup").textContent = "Gap-and-Go · " + (d.correct === "skip" ? "no alert" : "alert");
    $("rSee").setAttribute("data-rule", "gap-and-go");
    var why = d.correct === "skip"
      ? "<li><b>Why Skip:</b> " + (d.candle === "flat" ? "The first candle closed flat, so it does not agree with the gap." : "The first candle closed " + d.candle + " and the gap was " + gapSigned(d.gapPct) + ". They have to point the same way.") + "</li>"
      : "<li><b>Why the " + (d.correct === "long" ? "call" : "put") + ":</b> the open gapped " + gapSigned(d.gapPct) + " and the first 5-minute candle closed " + d.candle + ".</li>";
    $("rSum").innerHTML = why +
      "<li><b>Guide exit, not a stock stop:</b> sell the option at +50% or at −50%, whichever comes first. If neither hits, close at 3:55 PM ET.</li>" +
      "<li><b>This morning:</b> the replay has SPY bars only, so it does not grade an R and does not invent whether +50% or −50% printed.</li>";
    state = "result";
    show("pResult"); focusPanel(); setPlayLabel();
  }
  function showResult() {
    stop();
    var d = cur, t = trade;
    // Right read = what the ruleset says: take the rule trade in its direction, Skip every sit-out setup.
    var right = t.side === d.correct;
    var sugR = d.out.r, oppR = d.opp.r, sugSide = d.side, oppSide = d.side === "long" ? "short" : "long";
    var r = t.side === "skip" ? 0 : t.out.r;
    // grade
    S.reps++; if (right) { S.right++; S.streak++; S.best = Math.max(S.best, S.streak); } else S.streak = 0;
    if (t.side !== "skip") { S.taken++; S.sumR += r; if (r > 0) S.wins++; }
    var by = S.by[d.k] || (S.by[d.k] = { n: 0, right: 0, missed: 0 }); by.n++; if (right) by.right++;
    var missed = t.side === "skip" && d.correct !== "skip";
    if (missed) { S.missed++; by.missed++; }
    saveStats(); renderStats();
    log.push({ i: d.i, k: d.k, side: t.side, r: r, right: right, correct: d.correct });
    if (t.side !== "skip") { var mk = { time: tOf(TODAY0, D.m[t.out.j]), position: "inBar", color: r > 0 ? C.mint : C.red, shape: "circle", size: 0.6, text: (r > 0 ? "+" : "") + r.toFixed(1) + "R" }; if (t.out.j <= idx) markers.push(mk); else pendingMarks.push({ j: t.out.j, mk: mk }); }
    render();
    var b = $("rBadge");
    var edge = d.role === "edge";
    if (t.side === "skip") { b.textContent = "Skip"; b.className = "rbadge flat"; $("rKind").textContent = right ? "Right read · sit-out setup" : "Missed a rule trade";
      $("rTitle").textContent = right ? (d.out.r > 0 ? "Good pass. It paid today, but it has no tested edge." : "Good pass. No tested edge, and it didn't pay today.") : "This was one of the 2 rules. The rule is to take it."; }
    else {
      b.textContent = (r > 0 ? "+" : "") + r.toFixed(2) + "R"; b.className = "rbadge " + (r > 0 ? "win" : r < 0 ? "loss" : "flat");
      var how = t.out.res === "stop" ? "Stopped out" : t.out.res === "target" ? "Target hit" : "11:00 ET hard exit";
      $("rKind").textContent = (right ? "Right read · rule trade · " : edge ? "Wrong side of the rule · " : "Sit-out setup, traded anyway · ") + (t.side === "long" ? "Long" : "Short");
      $("rTitle").textContent = how + " at " + fmt(t.out.px) + " (" + clockOf(t.out.j) + " ET)";
      if (t.cut) $("rKind").textContent += " · resolves later";
    }
    function sideTxt(s, rr) { return s.charAt(0).toUpperCase() + s.slice(1) + " with the default stop: <b class='" + (rr > 0 ? "ok" : "no") + "'>" + (rr > 0 ? "+" : "") + rr.toFixed(2) + "R</b>"; }
    var you = t.side === "skip" ? "You skipped" : "You went " + t.side + " (" + (r > 0 ? "+" : "") + r.toFixed(2) + "R)";
    var read = you + ". Right read: <b class='" + (right ? "ok" : "no") + "'>" + (d.correct === "skip" ? "Skip" : "Take the " + d.correct) + "</b>" + (right ? ", so you got it right." : ".") +
      (right && edge && r < 0 ? " It lost this time, and that's part of following a rule with a small edge." : "") + (!right && !edge && r > 0 ? " It paid today, but that's luck without a tested edge." : "");
    if (t.cut) read += " Your trade was still open when the next setup arrived. It's graded on how it finished, and the replay picks up at the next setup.";
    if (t.side !== "skip" && Math.abs(t.stop - t.defStop) > 0.004) read += " You moved your stop to " + fmt(t.stop) + " (the default was " + fmt(t.defStop) + ").";
    $("rRead").innerHTML = read;
    $("rSetup").textContent = (NAMES[d.k] || d.k) + (d.lvl ? " (at the " + d.lvl + ")" : "") + (edge ? " · rule trade" : " · sit out");
    $("rSee").setAttribute("data-rule", d.k);
    $("rSum").innerHTML = ruleSummary(d).map(function (x) { return "<li>" + x + "</li>"; }).join("");
    show("pResult"); focusPanel(); setPlayLabel();
  }
  function cont() {
    if (cur && cur.kind === "gap") {
      nextDec = D.dec.length;
      trade = null; cur = null; state = "playing"; show("pIdle"); play();
      return;
    }
    dropLine("entry"); dropLine("stop"); dropLine("target");
    nextDec++; trade = null; cur = null; state = "playing"; show("pIdle"); play();
  }
  function endDay() {
    stop(); state = "done"; setPlayLabel();
    if (S.seen.indexOf(D.id) < 0) S.seen.push(D.id); if (S.seen.length > 400) S.seen = S.seen.slice(-400);
    S.days = (S.days || 0) + 1; saveStats(); renderStats();
    var dd = new Date(D.date + "T12:00:00Z");
    var nice = dd.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric", timeZone: "UTC" });
    $("doneTitle").textContent = (mode === "picked" ? "You replayed " : "That was ") + (D.sym === "SPY" ? "SPY" : "SPX") + " on " + nice + ".";
    $("sym").textContent = (D.sym === "SPY" ? "SPY" : "SPX") + " · " + niceDate(D.date, true);
    var html = "";
    if (!log.length) html = "<div class='row'>No graded calls this session.</div>";
    log.forEach(function (x) {
      var name = x.kind === "gap" ? "Gap-and-Go" : (NAMES[x.k] || x.k);
      var score = x.kind === "gap" ? "read only" : (x.side === "skip" ? "0R" : "<b class='" + (x.r > 0 ? "pos" : "neg") + "'>" + (x.r > 0 ? "+" : "") + x.r.toFixed(2) + "R</b>");
      html += "<div class='row'><span>" + (x.kind === "gap" ? "9:35" : clockOf(x.i)) + " ET · " + name + "</span><span>You: " + x.side + " · right read: " + (x.correct === "skip" ? "skip" : "take " + x.correct) + " · " +
        score + (x.right ? " ✓" : " ✗") + "</span></div>";
    });
    var scored = log.filter(function (x) { return x.kind !== "gap"; });
    var tot = scored.reduce(function (a, x) { return a + x.r; }, 0);
    if (scored.length) html += "<div class='row'><span><b>Session total</b></span><span><b class='" + (tot > 0 ? "pos" : "neg") + "'>" + (tot > 0 ? "+" : "") + tot.toFixed(2) + "R</b> · " + log.filter(function (x) { return x.right; }).length + "/" + log.length + " right reads</span></div>";
    else if (log.length) html += "<div class='row'><span><b>Session</b></span><span>" + log.filter(function (x) { return x.right; }).length + "/" + log.length + " right reads · option result not replayed</span></div>";
    $("doneList").innerHTML = html;
    show("pDone"); focusPanel();
    window.__orbDone = true;
  }

  // ---------- UI ----------
  function show(id) { ["pIdle", "pDecide", "pStop", "pResult", "pDone"].forEach(function (p) { $(p).hidden = p !== id; }); }
  // Continue replay lives just under the chart controls (above the result card), so the chart stays in view on phones.
  function syncContinue() { $("contRow").hidden = state !== "result"; } // under the chart controls on phones/tablets; desktop keeps it in the side result panel (.cont-side)
  function focusPanel() {
    var p = $("panel"), t = $("trainer"), r = p.getBoundingClientRect();
    if (r.top >= 0 && r.bottom <= window.innerHeight) return;
    var tr = t.getBoundingClientRect();
    // keep the chart in view: align the trainer top first, then fall back to showing the panel
    if (r.bottom - tr.top <= window.innerHeight) window.scrollBy({ top: tr.top - 4, behavior: "smooth" });
    // Result: Continue replay now sits just under the chart controls, so never scroll past the chart to the result card.
    else if (state === "result") window.scrollBy({ top: tr.top - 4, behavior: "smooth" });
    else p.scrollIntoView({ behavior: "smooth", block: "end" });
  }
  function setPlayLabel() {
    syncContinue();
    var b = $("btnPlay"), busy = state === "decide" || state === "stop" || state === "result" || state === "done";
    b.textContent = state === "playing" || state === "forward" ? "❚❚ Pause" : "▶ Play";
    b.disabled = busy; $("btnStep").disabled = busy || state === "forward" || state === "playing";
  }
  var toastT = null;
  function toast(html, ms) { var t = $("toast"); t.innerHTML = html; t.hidden = false; clearTimeout(toastT); toastT = setTimeout(hideToast, ms || 4000); }
  function hideToast() { $("toast").hidden = true; }
  function pctTxt(a, b) { return b ? Math.round(100 * a / b) + "%" : "–"; }
  function renderStats() {
    var readOnly = strat.grade === "read";
    $("stReps").textContent = S.reps; $("stAcc").textContent = pctTxt(S.right, S.reps);
    $("stWinLabel").textContent = readOnly ? "option result (not replayed)" : "win rate (trades taken)";
    $("stAvgLabel").textContent = readOnly ? "average R (not used here)" : "average R per trade";
    $("stMissedLabel").textContent = readOnly ? "missed alerts (skipped a qualifying open)" : "missed rule trades (skipped one of the 2 rules)";
    var avg = S.taken ? S.sumR / S.taken : null;
    $("stWin").textContent = readOnly ? "–" : pctTxt(S.wins, S.taken);
    $("stAvgR").textContent = readOnly || avg === null ? "–" : (avg > 0 ? "+" : "") + avg.toFixed(2) + "R";
    $("stStreak").textContent = S.streak; $("stBest").textContent = S.best; $("stMissed").textContent = S.missed;
    var rows = "";
    if (readOnly) {
      var b0 = S.by["gap-and-go"];
      rows = "<tr><td>Gap-and-Go</td><td>" + (b0 ? b0.n : 0) + "</td><td>" + (b0 ? pctTxt(b0.right, b0.n) : "–") + "</td><td>" + (b0 ? b0.missed : 0) + "</td></tr>";
    } else if (RS) {
      Object.keys(NAMES).filter(function (k) { return RS.byK[k].role === "edge"; }).concat(Object.keys(NAMES).filter(function (k) { return RS.byK[k].role !== "edge"; })).forEach(function (k) { var b = S.by[k]; rows += "<tr><td>" + NAMES[k] + "</td><td>" + (b ? b.n : 0) + "</td><td>" + (b ? pctTxt(b.right, b.n) : "–") + "</td><td>" + (b ? b.missed : 0) + "</td></tr>"; });
    }
    $("stSetups").innerHTML = rows;
    var acc = S.reps ? S.right / S.reps : 0, earned = !readOnly && S.reps >= BADGE.reps && acc >= BADGE.acc && avg !== null && avg > BADGE.avgR;
    var bd = $("badge"); bd.className = "badge " + (earned ? "earned" : "locked");
    if (readOnly) {
      bd.textContent = "Practice reads: " + S.reps;
      $("badgeRule").textContent = "Gap-and-Go stats here are right reads on the open. The guide's +50% / −50% option record is in the Rules tab. This replay does not turn those reads into R. Stats are saved only in this browser.";
    } else {
      bd.textContent = earned ? "✓ Ready for real money (start small)" : "Ready for real money: " + Math.min(S.reps, BADGE.reps) + "/" + BADGE.reps + " reps";
      $("badgeRule").textContent = "The badge unlocks at " + BADGE.reps + " graded reps, " + Math.round(BADGE.acc * 100) + "%+ right reads and a positive average R. It's a practice milestone, not a promise of results. Stats are saved only in this browser.";
    }
  }

  $("btnPlay").addEventListener("click", function () { if (state === "playing" || state === "forward") pause(); else play(); });
  $("btnStep").addEventListener("click", function () { if (state === "idle" || state === "paused") { state = "paused"; advance(); setPlayLabel(); } });
  $("speed").addEventListener("input", function () { $("speedOut").textContent = speed() + "×"; });
  function niceDate(s, short) { return new Date(s + "T12:00:00Z").toLocaleDateString("en-US", { weekday: short ? "short" : "long", month: short ? "short" : "long", day: "numeric", year: "numeric", timeZone: "UTC" }); }
  document.querySelectorAll("[data-random]").forEach(function (b) { b.addEventListener("click", function () { state = "idle"; loadDay(); if (b.closest(".hero")) $("trainer").scrollIntoView({ behavior: "smooth", block: "start" }); }); });
  function gapCalOptions() {
    var deep = {};
    ((gapIndex && gapIndex.days) || []).forEach(function (d) { deep[d.date] = d.id; });
    return { pool: "deep", tabs: ["deep"], calendar: { deep: deep }, foot: strat.calFoot };
  }
  function openCalendar() {
    var launch = function () {
      var opt = strat.id === "gap-and-go" ? gapCalOptions() : ($("pool").value === "spx" ? "spx" : "deep");
      window.ORB_CAL.open(function (p) { state = "idle"; loadDay(p.id); $("trainer").scrollIntoView({ behavior: "smooth", block: "start" }); }, opt);
    };
    if (strat.id === "gap-and-go" && !gapIndex) fetchJSON("data/gap-days.json").then(function (j) { gapIndex = j; launch(); }).catch(function (e) { alert("Couldn't load gap days (" + e.message + ")."); });
    else launch();
  }
  document.querySelectorAll("[data-open-cal]").forEach(function (b) { b.addEventListener("click", function () {
    if (state === "playing" || state === "forward") pause();
    openCalendar();
  }); });
  $("btnNext").addEventListener("click", function () { state = "idle"; loadDay(); });
  $("pool").addEventListener("change", function () { state = "idle"; loadDay(); });
  document.querySelectorAll("[data-side]").forEach(function (b) { b.addEventListener("click", function () { if (state === "decide") chooseSide(b.getAttribute("data-side")); }); });
  $("btnBack").addEventListener("click", function () { if (state !== "stop") return; dropLine("stop"); dropLine("target"); chartEl.classList.remove("drag"); trade = null; state = "decide"; show("pDecide"); });
  $("btnConfirm").addEventListener("click", function () { if (state === "stop") runForward(); });
  document.querySelectorAll(".btnContinue").forEach(function (b) { b.addEventListener("click", function () { if (state === "result") cont(); }); });
  $("stopDefault").addEventListener("click", function () { if (trade) updateStop(trade.defStop); });
  $("stopIn").addEventListener("change", function () { if (trade) updateStop(parseFloat($("stopIn").value)); });
  document.querySelectorAll("[data-nudge]").forEach(function (b) { b.addEventListener("click", function () { if (!trade) return; var st = D.sym === "SPY" ? 0.05 : 0.25; updateStop(trade.stop + st * +b.getAttribute("data-nudge")); }); });
  $("btnReset").addEventListener("click", function () { if (confirm("Reset all your trainer stats on this device?")) { S = blankStats(); saveStats(); renderStats(); } });

  // drag / tap the stop line
  var dragging = false;
  function yOf(e) { var r = chartEl.getBoundingClientRect(); return e.clientY - r.top; }
  chartEl.addEventListener("pointerdown", function (e) {
    if (state !== "stop" || !trade) return;
    var p = series.coordinateToPrice(yOf(e)); if (p === null) return;
    dragging = true; chart.applyOptions({ handleScroll: false, handleScale: false });
    try { chartEl.setPointerCapture(e.pointerId); } catch (x) {}
    updateStop(p); e.preventDefault();
  }, true);
  chartEl.addEventListener("pointermove", function (e) { if (!dragging) return; var p = series.coordinateToPrice(yOf(e)); if (p !== null) updateStop(p); e.preventDefault(); }, true);
  function endDrag() { if (!dragging) return; dragging = false; chart.applyOptions({ handleScroll: true, handleScale: true }); }
  chartEl.addEventListener("pointerup", endDrag, true); chartEl.addEventListener("pointercancel", endDrag, true);

  // ---------- rules dialog ----------
  var dlg = $("rulesDlg"), rulesBuilt = false, rulesFor = null;
  function openRules(k) { loadRuleset().then(function () { openRules2(k); }); }
  function openRules2(k) {
    if (!rulesBuilt || rulesFor !== strat.id) {
      $("rulesBody").innerHTML = strat.rulesHtml ? strat.rulesHtml() : window.ORB_RULES.html();
      rulesBuilt = true; rulesFor = strat.id;
    }
    if (state === "playing" || state === "forward") { var wasFwd = state === "forward"; stop(); if (!wasFwd) state = "paused"; dlg.__resumeFwd = wasFwd; setPlayLabel(); }
    if (typeof dlg.showModal === "function") { if (!dlg.open) dlg.showModal(); } else dlg.setAttribute("open", "");
    if (k) jump(k); else $("rulesBody").scrollTop = 0;
  }
  function jump(k) {
    var info = window.ORB_RULES.by(k), row = document.getElementById("rule-" + k);
    var el = (info && document.getElementById(info.card)) || row; if (!el) return;
    if (row && row !== el && row.tagName === "TR") { row.classList.add("flash"); setTimeout(function () { row.classList.remove("flash"); }, 2400); }
    el.scrollIntoView({ block: "start" }); el.classList.add("flash"); try { el.focus({ preventScroll: true }); } catch (x) {}
    setTimeout(function () { el.classList.remove("flash"); }, 1600);
  }
  function closeRules() { if (dlg.open) { if (dlg.close) dlg.close(); else dlg.removeAttribute("open"); } }
  dlg.addEventListener("close", function () { if (dlg.__resumeFwd) { dlg.__resumeFwd = false; tick(); } });
  $("rulesClose").addEventListener("click", closeRules);
  dlg.addEventListener("click", function (e) { if (e.target === dlg) closeRules(); });
  document.querySelectorAll("[data-open-rules]").forEach(function (b) { b.addEventListener("click", function (e) { e.preventDefault(); openRules(); }); });
  $("rSee").addEventListener("click", function (e) { e.preventDefault(); openRules($("rSee").getAttribute("data-rule")); });
  window.__openRules = openRules;

  document.addEventListener("keydown", function (e) {
    if (e.target && /INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) return;
    if (e.key === " ") { e.preventDefault(); $("btnPlay").click(); }
    else if (e.key === "ArrowRight") $("btnStep").click();
    else if (state === "decide" && (e.key === "l" || e.key === "s" || e.key === "k")) chooseSide({ l: "long", s: "short", k: "skip" }[e.key]);
  });

  $("shCopy").addEventListener("click", function () {
    var done = function () { $("shCopy").textContent = "Copied ✓"; setTimeout(function () { $("shCopy").textContent = "Copy link"; }, 1800); };
    var link = shareUrl();
    if (navigator.clipboard) navigator.clipboard.writeText(link).then(done, function () { prompt("Copy this link:", link); });
    else prompt("Copy this link:", link);
  });
  if (navigator.share) { $("shNative").hidden = false; $("shNative").addEventListener("click", function () { navigator.share({ title: strat.label, text: strat.shareText, url: shareUrl() }).catch(function () {}); }); }

  $("rulesBody").addEventListener("click", function (e) { var c = e.target.closest("[data-rule]"); if (c) { e.preventDefault(); jump(c.getAttribute("data-rule")); } });

  buildToggle();
  setStrategy(readStrategyId(), { initial: true });
  setPlayLabel();
  loadDay();
})();
