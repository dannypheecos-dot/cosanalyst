/* ORB Replay Trainer: rule cards (member-facing, our own wording). Exposes window.ORB_RULES.
   The edge/sit-out split, names, numbers and stops come from data/ruleset.json (window.ORB_RULESET, loaded by app.js).
   This file only holds the wording and diagrams for the chart patterns. */
(function () {
  "use strict";
  var TF = "The opening range comes from the first 15 minutes (9:30–9:45 ET). The replay runs on 1-minute candles. After 9:45, every setup and entry is judged on 1-minute closes. The 2 rules use <b>close-based stops</b>: you're out on the first 1-minute close beyond the stop line, at that close. Sit-out setups use touch stops, and every target counts as hit when a 1-minute candle touches it. All trades must be out by the 11:00 ET hard exit.";
  // Reference cards (levels, warning, grading).
  var REF = [
    { k: "range", name: "The opening range (9:30–9:45 ET)", tag: "Levels",
      trigger: "The first 15-minute candle builds the range. ORH is its high and ORL its low, wicks included. The mid is the exact center. The range locks at 9:45 and is only good for today.",
      entry: "No trade by itself. It sets the levels both rules use.",
      stop: "None.",
      target: "None.",
      tf: TF,
      skip: "Bias after 9:45: a close above the mid is bullish and a close below it is bearish. Tomorrow gets a new range.",
      d: { path: [[8, 70], [24, 40], [40, 88], [56, 50], [72, 66]], shade: true } },
    { k: "nearext", name: "9:45 near-extreme warning", tag: "Warning, not an entry",
      trigger: "When the range locks at 9:45, price is closing at the range high or the range low.",
      entry: "None. The trainer shows a warning and doesn't pause.",
      stop: "None.",
      target: "None.",
      skip: "It's a heads-up that a reversal back toward the mid is more likely than a clean continuation.",
      d: { path: [[8, 80], [30, 60], [50, 44], [66, 38], [84, 46], [104, 58], [124, 66]], dot: [66, 38, "9:45"] } },
    { k: "grading", name: "How grading works", tag: "Read this",
      trigger: "At each pause you pick Long, Short or Skip. Entry is always the close of the pause bar.",
      entry: "<b>Rule trade:</b> the right read is to take it, in the rule's direction. Skipping it or going the other way is graded as a miss, even on a day it lost.",
      stop: "<b>Sit-out setup:</b> the right read is <b>Skip</b>, even on a day it would have paid. If you trade it anyway, you still get graded in R, and the replay shows what happened.",
      target: "R = points made ÷ points risked. For the 2 rules, the risk is the distance to the stop line, with a floor of 10% of the range width. If a stop and a target are hit in the same candle, the stop counts first. Everything is closed at <b>11:00 ET</b>.",
      tf: TF,
      skip: "Win rate and average R count only the trades you took. 'Missed' means you skipped a rule trade.",
      d: null }
  ];
  // Chart patterns we sit out. Keyed by signal; numbers come from the ruleset.
  var PAT = [
    { k: "p_mid_break", sig: "mid_break", name: "Mid break", tag: "Sit out",
      trigger: "A bar closes through the mid after the previous close was on the other side. It's a failed move: price couldn't hold one side, so the bias flips to the other.",
      entry: "The close of the bar that crossed the mid. Long when it crosses up, short when it crosses down.",
      stop: "<b>If you take it (trainer default):</b> just beyond the other side of the mid or the trigger candle's extreme, whichever is further (minimum risk 0.15 on SPY, 1.5 points on SPX).",
      target: "The range edge in the new direction (ORH for a long, ORL for a short), or 2R when that edge is less than 1R away.",
      skip: "A close back through the mid invalidates it. Skip when price is chopping back and forth across the mid with no follow-through.",
      d: { path: [[8, 48], [30, 72], [50, 80], [70, 70], [86, 58], [110, 46], [140, 40]], entry: [86, 58], stop: 74, target: 38 } },
    { k: "p_mid_reject", sig: "mid_reject", name: "Mid rejection", tag: "Sit out",
      trigger: "Price tests the mid from one side and the bar closes back on that same side. The test failed, so the bias you already had holds.",
      entry: "The close of the test bar, trading away from the mid. Long if the test came from above, short if it came from below.",
      stop: "<b>If you take it (trainer default):</b> just beyond the other side of the mid, or the test candle's extreme if that's further (minimum risk 0.15 on SPY, 1.5 points on SPX).",
      target: "The range edge you're trading toward, or 2R when it's less than 1R away.",
      skip: "A close through the mid flips the bias and kills the rejection. Skip a 'test' that doesn't actually reach the mid.",
      d: { path: [[8, 42], [30, 50], [52, 62], [66, 66], [80, 56], [110, 44], [140, 38]], entry: [80, 56], stop: 70, target: 38 } },
    { k: "p_rscalp", sig: "rscalp", name: "R-scalp (first close outside the range)", tag: "Sit out",
      trigger: "The first decisive close outside the range today, above ORH or below ORL. A wick poke doesn't count.",
      entry: "The close of the breakout bar, in the breakout direction.",
      stop: "<b>If you take it:</b> back inside the range at the broken edge (a hair beyond ORH/ORL). If that's tighter than the minimum risk (0.15 on SPY, 1.5 points on SPX), it's widened to the minimum.",
      target: "A fixed scalp of +0.50 on SPY (+5 points on SPX).",
      skip: "A later close back inside the range means the breakout is wrong, so you exit. That close can also start a break-back the other way.",
      d: { path: [[8, 66], [30, 50], [50, 44], [66, 40], [80, 30], [100, 22], [130, 14]], entry: [80, 30], stop: 41, target: 16 } },
    { k: "p_or_break", sig: "or_break", name: "Range break", tag: "Sit out",
      trigger: "Another close outside the range after the first one, for example price closes back inside and then breaks out again. Above ORH is an uptrend and below ORL is a downtrend.",
      entry: "The close of the breakout bar.",
      stop: "<b>If you take it:</b> back inside the range at the broken edge (minimum risk 0.15 on SPY, 1.5 points on SPX).",
      target: "+0.50 of follow-through on SPY (+5 points on SPX).",
      skip: "A close back inside the range exits it. Repeated in-and-out closes mean a choppy day, and Skip is often the right read.",
      d: { path: [[8, 60], [26, 34], [44, 44], [62, 42], [80, 30], [104, 22], [130, 16]], entry: [80, 30], stop: 41, target: 18 } },
    { k: "p_bnr", sig: "bnr", name: "Break and retest (BNR)", tag: "Sit out",
      trigger: "Price already broke out. Now a bar dips back to touch the broken edge, holds it, and closes back outside.",
      entry: "The close of the retest bar, in the breakout direction.",
      stop: "<b>If you take it:</b> back inside the range at the broken edge (minimum risk 0.15 on SPY, 1.5 points on SPX).",
      target: "+1.00 of follow-through on SPY (+10 points on SPX).",
      skip: "If the retest closes back inside the range, there's no BNR. That's a failed breakout, so look at the break-back instead.",
      d: { path: [[8, 60], [28, 40], [46, 22], [64, 30], [78, 38], [92, 30], [116, 18], [140, 10]], entry: [92, 30], stop: 41, target: 12 } },
    { k: "p_break_back", sig: "break_back", name: "Short break-back (failed ORH break)", tag: "Sit out",
      trigger: "Price had closed above the ORH, and then a bar closes back inside the range below it. The upside breakout failed. (The long version, off the ORL, is one of our 2 rules.)",
      entry: "The close of the bar that came back inside, shorting back toward the mid.",
      stop: "<b>If you take it (trainer default):</b> just beyond the trigger candle's extreme (minimum risk 0.15 on SPY, 1.5 points on SPX).",
      target: "The mid first. If the mid is less than 1R away, the far edge, or 2R when neither is far enough.",
      skip: "Price closing back outside the range invalidates it. Skip when the break-back bar is huge and the stop would be wider than the move to the mid.",
      d: { path: [[8, 56], [28, 34], [46, 24], [62, 28], [76, 44], [96, 56], [120, 64]], entry: [76, 44], stop: 24, target: 65 } },
    { k: "p_three_bar", sig: "three_bar", name: "Three-bar at a key level", tag: "Sit out",
      trigger: "A trend candle, then a smaller pause candle that stays inside it, then a close through the trend candle's body within the next four bars. The trainer only uses three-bars that form at the ORH, mid or ORL.",
      entry: "The close of the bar that breaks the trend candle's body.",
      stop: "<b>If you take it:</b> just beyond the pause (second) candle.",
      target: "The next level (mid, ORH or ORL), or 2R when there's no level at least 1R away.",
      skip: "A three-bar in the middle of nowhere is noise, so the trainer ignores those. If the pause candle is as big as the trend candle, it isn't a pause.",
      d: { bars: true, entry: [118, 50], stop: 70, target: 38 } },
  ];
  var RS = null, BY = {}, LIST = [];
  function setRuleset(rs) {
    RS = rs; BY = {}; LIST = [];
    var sig = {}; PAT.forEach(function (p) { sig[p.sig] = p; });
    rs.setups.forEach(function (st) {
      var card = st.role === "edge" ? "rule-" + st.k : st.engine === "mid_side_at" ? "rule-mid_side_10" : (sig[st.signal] ? "rule-" + sig[st.signal].k : "rule-grading");
      BY[st.k] = { k: st.k, name: st.name, role: st.role, card: card, st: st };
    });
    REF.forEach(function (r) { BY[r.k] = { k: r.k, name: r.name, card: "rule-" + r.k }; });
    PAT.forEach(function (p) { BY[p.k] = { k: p.k, name: p.name, card: "rule-" + p.k }; });
    LIST = rs.setups;
  }
  function pts(x) { return (x > 0 ? "+" : x < 0 ? "−" : "") + Math.abs(x).toFixed(2); }
  function statLine(s) { return s ? s.n.toLocaleString("en-US") + " trades · " + s.win + "% wins · <b>" + pts(s.exp) + "</b> SPY pts/trade" + (s.pf != null ? " · PF " + s.pf.toFixed(2) : "") : "No separate number: it's the rule's own sit-out case."; }
  function svg(d) {
    if (!d) return "";
    var s = '<svg class="rdiag" viewBox="0 0 160 104" role="img" aria-hidden="true"><g transform="translate(0,-4)">';
    if (d.shade) s += '<rect x="8" y="38" width="64" height="54" fill="#70E0A5" opacity=".12"/>';
    s += '<line x1="4" x2="156" y1="38" y2="38" stroke="#1A1D1C" stroke-width="1.5"/><line x1="4" x2="156" y1="92" y2="92" stroke="#1A1D1C" stroke-width="1.5"/>' +
      '<line x1="4" x2="156" y1="65" y2="65" stroke="#1F8A5B" stroke-width="1.5" stroke-dasharray="4 3"/>' +
      '<text x="156" y="35" text-anchor="end" font-size="8" fill="#1A1D1C">ORH</text><text x="156" y="62" text-anchor="end" font-size="8" fill="#1F8A5B">mid</text><text x="156" y="102" text-anchor="end" font-size="8" fill="#1A1D1C">ORL</text>';
    if (d.vline) s += '<line x1="' + d.vline + '" x2="' + d.vline + '" y1="14" y2="100" stroke="#8B8D86" stroke-dasharray="2 2"/><text x="' + (d.vline + 3) + '" y="20" font-size="8" fill="#6B6E67">10:00</text>';
    if (d.path) s += '<polyline fill="none" stroke="#1A1D1C" stroke-width="2" stroke-linejoin="round" points="' + d.path.map(function (p) { return p.join(","); }).join(" ") + '"/>';
    if (d.bars) { // trend, pause, break
      s += candle(70, 74, 52, 76, 50) + candle(86, 56, 60, 62, 54) + candle(102, 60, 56, 62, 54) + candle(118, 58, 50, 60, 48);
      s += '<text x="66" y="84" font-size="7" fill="#6B6E67">1</text><text x="82" y="70" font-size="7" fill="#6B6E67">2</text><text x="114" y="68" font-size="7" fill="#6B6E67">3</text>';
    }
    if (d.target) s += '<line x1="' + (d.entry[0] + 4) + '" x2="150" y1="' + d.target + '" y2="' + d.target + '" stroke="#1F8A5B" stroke-width="2.5"/><text x="' + (d.entry[0] + 6) + '" y="' + (d.target - 3) + '" font-size="8" fill="#1F8A5B" font-weight="700">target</text>';
    if (d.stop) s += '<line x1="' + (d.entry[0] + 4) + '" x2="150" y1="' + d.stop + '" y2="' + d.stop + '" stroke="#C53D32" stroke-width="2.5"/><text x="' + (d.entry[0] + 6) + '" y="' + (d.stop + 9) + '" font-size="8" fill="#C53D32" font-weight="700">stop</text>';
    if (d.entry) s += '<circle cx="' + d.entry[0] + '" cy="' + d.entry[1] + '" r="4" fill="#70E0A5" stroke="#1A1D1C"/><text x="' + (d.entry[0] - 7) + '" y="' + (d.entry[1] + 3) + '" text-anchor="end" font-size="8" fill="#1A1D1C" font-weight="700">entry</text>';
    if (d.dot) s += '<circle cx="' + d.dot[0] + '" cy="' + d.dot[1] + '" r="4" fill="#B7791F"/><text x="' + (d.dot[0] - 8) + '" y="' + (d.dot[1] - 7) + '" font-size="8" fill="#B7791F" font-weight="700">' + d.dot[2] + '</text>';
    return s + "</g></svg>";
  }
  function candle(x, o, c, lo, hi) { // y coords (smaller = higher)
    var top = Math.min(o, c), h = Math.max(2, Math.abs(o - c)), up = c < o;
    return '<line x1="' + x + '" x2="' + x + '" y1="' + hi + '" y2="' + lo + '" stroke="#1A1D1C" stroke-width="1.2"/><rect x="' + (x - 4) + '" y="' + top + '" width="8" height="' + h + '" fill="' + (up ? "#FBF8F1" : "#1A1D1C") + '" stroke="#1A1D1C" stroke-width="1.2"/>';
  }
  function card(r, extra, tag) {
    return '<article class="rcard" id="rule-' + r.k + '" tabindex="-1"><div class="rc-head"><h3>' + r.name + '</h3><span class="rtag' + (tag === "edge" ? " edge" : tag === "sit" ? " sit" : "") + '">' + r.tag + "</span></div>" + (extra || "") +
      '<div class="rc-body">' + svg(r.d) + "<dl>" +
      "<dt>Trigger</dt><dd>" + r.trigger + "</dd><dt>Entry</dt><dd>" + r.entry + "</dd><dt>Stop</dt><dd>" + r.stop + "</dd><dt>Target</dt><dd>" + r.target + "</dd><dt>" + (r.skipLabel || "Skip / invalidated") + "</dt><dd>" + r.skip + "</dd>" + (r.tf ? "<dt>Timeframe</dt><dd>" + r.tf + "</dd>" : "") + "</dl></div></article>";
  }
  function html() {
    if (!RS) return "<p>Loading the rules…</p>";
    var edges = RS.setups.filter(function (s) { return s.role === "edge"; });
    var sits = RS.setups.filter(function (s) { return s.role !== "edge"; });
    var nav = edges.map(function (s) { return '<a href="#rule-' + s.k + '" class="chip edge" data-rule="' + s.k + '">' + s.name + "</a>"; }).join("") +
      '<a href="#rule-sitout" class="chip" data-rule="sitout">Sit these out</a>' +
      REF.map(function (r) { return '<a href="#rule-' + r.k + '" class="chip" data-rule="' + r.k + '">' + r.name.replace(/ \(.*\)$/, "") + "</a>"; }).join("");
    var out = '<nav class="chips" aria-label="Jump to a rule">' + nav + "</nav>";
    out += '<p class="caveat"><b>Honest caveat:</b> ' + RS.caveat + (RS.replayNote ? " " + RS.replayNote : "") + "</p>";
    out += '<h3 class="rsec">Our ' + (edges.length === 2 ? "2" : edges.length) + " rules: take these</h3>";
    edges.forEach(function (s) {
      var c = s.card || {};
      out += card({ k: s.k, name: s.name, tag: "Take it", trigger: c.trigger, entry: c.entry, stop: c.stop, target: c.target, skip: c.skip, skipLabel: "Sit out when", d: c.d },
        '<p class="rstat edge">Backtest: ' + statLine(s.stats) + "</p>", "edge");
    });
    out += '<h3 class="rsec" id="rule-sitout" tabindex="-1">Sit these out</h3><p class="rsec-note">These fire often, so the trainer still pauses on them. The right answer is <b>Skip</b>. None of them showed a tested edge. Numbers are SPY points per trade from the same backtest.</p>';
    var bySig = {}; sits.forEach(function (s) { if (s.signal) (bySig[s.signal] = bySig[s.signal] || []).push(s); });
    var past = sits.filter(function (s) { return s.engine === "mid_side_at"; });
    PAT.forEach(function (p) {
      var rows = bySig[p.sig]; if (!rows) return;
      var tbl = '<table class="rnums"><tbody>' + rows.map(function (s) { return '<tr id="rule-' + s.k + '"><th>' + s.name + "</th><td>" + statLine(s.stats) + "</td></tr>"; }).join("") + "</tbody></table>";
      out += card({ k: p.k, name: p.name, tag: "Sit out", trigger: p.trigger, entry: "Right answer in the trainer: <b>Skip</b>. If you take it anyway, entry is the close of the trigger bar.", stop: p.stop, target: p.target, skip: p.skip, d: p.d }, tbl, "sit");
    });
    past.forEach(function (s) { out += '<p class="rsec-note" id="rule-' + s.k + '"><b>' + s.name + ":</b> " + s.why + " Right answer: <b>Skip</b>.</p>"; });
    out += '<h3 class="rsec">Reference</h3>';
    REF.forEach(function (r) { out += card(r); });
    return out;
  }
  window.ORB_RULES = { setRuleset: setRuleset, by: function (k) { return BY[k]; }, list: function () { return LIST; }, html: html };
})();
