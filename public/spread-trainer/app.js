(function () {
  "use strict";
  var C = window.SpreadCalc, $ = function (id) { return document.getElementById(id); };
  var SHARE_URL = "https://cosanalyst.com/spread-trainer/";
  var SHARE_TEXT = "Vertical Spread Trainer: debits, credits, breakevens and the line in the sand on SPY, XSP and SPX.";
  var ROUND = 20, LS = "cosSpreadTrainer.v1";
  var TOPICS = {
    type: "Spread type & direction", risk: "Max risk", reward: "Max reward", be: "Breakeven", rr: "Risk : reward",
    line: "Line in the sand", expiry: "P&L at expiry", zone: "Where price is now", compare: "Probability vs R:R"
  };
  var COL = { ink: "#1A1D1C", muted: "#6B6E67", line: "#DDD4C3", mint: "#1F8A5B", mintF: "rgba(112,224,165,.28)", red: "#C53D32", redF: "rgba(197,61,50,.12)", amber: "#B7791F", paper: "#FBF8F1" };

  // ---------- formatting ----------
  function px(s, v) { return C.SYMBOLS[s.sym].step >= 5 ? v.toFixed(2).replace(/\.00$/, "") : v.toFixed(2); }
  function k(v) { return String(v); }
  function usd(v) { var a = Math.abs(v); return (v < 0 ? "−$" : "$") + a.toLocaleString("en-US"); }
  function sgn$(v) { return (v > 0 ? "+" : "") + usd(v); }
  function leg(s, side) { var K = side === "long" ? s.longK : s.shortK; return (side === "long" ? "Buy " : "Sell ") + s.sym + " " + k(K) + (s.right === "call" ? "C" : "P"); }
  function dteTxt(d) { return d < 1 ? "0DTE (expires today)" : d + (d === 1 ? " day" : " days") + " to expiry"; }
  function setupHTML(s, hidePrice) {
    var pay = s.kind === "debit" ? "you pay" : "you collect";
    return '<div class="setup"><div class="legs"><span class="lg long">' + leg(s, "long") + '</span><span class="lg short">' + leg(s, "short") + '</span></div>' +
      '<div class="meta"><span><b>' + s.sym + ' now</b> ' + px(s, s.spot) + '</span><span><b>Net</b> ' + s.price.toFixed(2) + (hidePrice ? "" : " (" + pay + ")") + '</span><span><b>Width</b> ' + s.width + '</span><span>' + dteTxt(s.dte) + '</span><span>1 contract (×100)</span></div></div>';
  }
  function shuffle(a, r) { r = r || Math.random; for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  // options: array of strings, first is correct. Dedupe, shuffle, return {choices, answer}
  function opts(correct, distract, fill) {
    var seen = {}, out = [correct]; seen[correct] = 1;
    distract.forEach(function (d) { if (!seen[d] && out.length < 4) { seen[d] = 1; out.push(d); } });
    for (var i = 1; fill && out.length < 4 && i < 50; i++) { var f = fill(i); if (!seen[f]) { seen[f] = 1; out.push(f); } }
    shuffle(out); return { choices: out, answer: out.indexOf(correct) };
  }
  function line$(s) { return s.kind === "credit" ? "short strike " + k(s.shortK) : "breakeven " + px(s, s.breakeven); }
  function dirWord(s) { return s.dir === "bullish" ? "above" : "below"; }
  function core(s) {
    var d = s.kind === "debit";
    return "<p><b>" + s.label + "</b>: " + s.dir + " " + s.kind + ". " + (d ? "You pay " + s.price.toFixed(2) + " (" + usd(s.maxLoss$) + "). Max loss = the debit = " + usd(s.maxLoss$) + ". Max profit = width − debit = " + s.width + " − " + s.price.toFixed(2) + " = " + s.maxProfit.toFixed(2) + " (" + usd(s.maxProfit$) + "). Breakeven = long strike " + (s.dir === "bullish" ? "+" : "−") + " debit = " + px(s, s.breakeven) + "."
      : "You collect " + s.price.toFixed(2) + " (" + usd(s.maxProfit$) + "). Max profit = the credit = " + usd(s.maxProfit$) + ". Max loss = width − credit = " + s.width + " − " + s.price.toFixed(2) + " = " + s.maxLoss.toFixed(2) + " (" + usd(s.maxLoss$) + "). Breakeven = short strike " + (s.dir === "bullish" ? "−" : "+") + " credit = " + px(s, s.breakeven) + ".") +
      " Risk " + usd(s.maxLoss$) + " to make " + usd(s.maxProfit$) + " → 1 : " + s.rr.toFixed(2) + ".</p>";
  }

  // ---------- question builders ----------
  var B = {};
  B.type = function (s) {
    var all = ["Bull call · bullish debit", "Bear put · bearish debit", "Bull put · bullish credit", "Bear call · bearish credit"];
    var map = { bull_call: 0, bear_put: 1, bull_put: 2, bear_call: 3 };
    var o = opts(all[map[s.type]], all.filter(function (_, i) { return i !== map[s.type]; }));
    return { prompt: "What is this spread, and which way does it need " + s.sym + " to go?", hidePrice: true, choices: o.choices, answer: o.answer,
      explain: "<p>You " + (s.right === "call" ? "trade calls" : "trade puts") + " and you " + (s.kind === "debit" ? "<b>buy</b> the strike closer to the money, so you pay a <b>debit</b>." : "<b>sell</b> the strike closer to the money, so you collect a <b>credit</b>.") + " Rule of thumb: the leg nearer the money is the one in charge.</p>" + core(s) };
  };
  B.risk = function (s) {
    var o = opts(usd(s.maxLoss$), [usd(s.maxProfit$), usd(s.width * 100), usd(s.price * 100 === s.maxLoss$ ? s.width * 100 + s.maxLoss$ : Math.round(s.price * 100)), usd(Math.round(s.maxLoss$ / 2))], function (i) { return usd(s.maxLoss$ + i * 25); });
    return { prompt: "What is the most you can lose on 1 contract?", choices: o.choices, answer: o.answer, explain: core(s) };
  };
  B.reward = function (s) {
    var o = opts(usd(s.maxProfit$), [usd(s.maxLoss$), usd(s.width * 100), usd(s.kind === "credit" ? s.width * 100 + s.maxProfit$ : Math.round(s.price * 100)), usd(Math.round(s.maxProfit$ * 2))], function (i) { return usd(s.maxProfit$ + i * 25); });
    return { prompt: "What is the most you can make on 1 contract?", choices: o.choices, answer: o.answer, explain: core(s) };
  };
  B.be = function (s) {
    var p = s.price, d = s.kind === "debit";
    var wrong = [s.dir === "bullish" ? (d ? s.longK - p : s.shortK + p) : (d ? s.longK + p : s.shortK - p),
      d ? (s.dir === "bullish" ? s.shortK - p : s.shortK + p) : (s.dir === "bullish" ? s.longK + p : s.longK - p), d ? s.longK : s.shortK];
    var st = C.SYMBOLS[s.sym].step;
    var o = opts(px(s, s.breakeven), wrong.map(function (v) { return px(s, C.r2(v)); }), function (i) { return px(s, C.r2(s.breakeven + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * st)); });
    return { prompt: "Where is the breakeven at expiry?", choices: o.choices, answer: o.answer, explain: core(s) };
  };
  B.rr = function (s) {
    var inv = C.r2(s.maxLoss / s.maxProfit), f = function (x) { return "1 : " + x.toFixed(2); };
    var o = opts(f(s.rr), [f(inv), f(C.r2(s.width / s.price)), f(C.r2(s.price / s.width))], function (i) { return f(C.r2(s.rr * (1 + (i % 2 ? 1 : -1) * 0.25 * Math.ceil(i / 2)) + 0.01 * i)); });
    return { prompt: "Risk : reward, per $1 risked?", choices: o.choices, answer: o.answer,
      explain: core(s) + "<p>Reward ÷ risk = " + s.maxProfit.toFixed(2) + " ÷ " + s.maxLoss.toFixed(2) + " = " + s.rr.toFixed(2) + ". " + (s.rr < 1 ? "You risk more than you can make, so this needs to win often to pay." : "You can make more than you risk, so it can win less often and still pay.") + "</p>" };
  };
  B.line = function (s) {
    var cands = [["Short strike " + k(s.shortK), s.kind === "credit"], ["Breakeven " + px(s, s.breakeven), s.kind === "debit"], ["Long strike " + k(s.longK), false], [s.sym + " now " + px(s, s.spot), false]];
    var corr = cands.filter(function (c) { return c[1]; })[0][0];
    var o = opts(corr, cands.filter(function (c) { return !c[1]; }).map(function (c) { return c[0]; }));
    var ex = s.kind === "credit"
      ? "<p>For a credit spread the line in the sand is the <b>short strike " + k(s.shortK) + "</b>. Keep " + s.sym + " " + dirWord(s) + " it at expiry and you keep the whole " + usd(s.maxProfit$) + ". Cross it and the credit starts leaking; past breakeven " + px(s, s.breakeven) + " you are losing; past the long strike " + k(s.longK) + " you take the full " + usd(s.maxLoss$) + " loss.</p>"
      : "<p>For a debit spread the line in the sand is the <b>breakeven " + px(s, s.breakeven) + "</b>. " + s.sym + " has to finish " + dirWord(s) + " it just to get your debit back. Full win at or " + dirWord(s) + " the short strike " + k(s.shortK) + "; full loss " + (s.dir === "bullish" ? "at or below" : "at or above") + " the long strike " + k(s.longK) + ".</p>";
    return { prompt: "Where is the line in the sand " + s.sym + " has to be on the right side of at expiry?", choices: o.choices, answer: o.answer, explain: ex + core(s) };
  };
  B.expiry = function (s) {
    var lo = Math.min(s.longK, s.shortK), hi = Math.max(s.longK, s.shortK), w = s.width, st = C.SYMBOLS[s.sym].step;
    var r = Math.random(), P;
    if (r < 0.55) P = lo + Math.random() * w; else P = r < 0.78 ? lo - Math.random() * w : hi + Math.random() * w;
    P = st >= 5 ? Math.round(P * 2) / 2 : C.r2(Math.round(P * 4) / 4);
    s.expiryP = P;
    var v = C.pnl$(s, P), out = C.outcome(s, P), cap = function (t) { return t.charAt(0).toUpperCase() + t.slice(1); };
    var corr = cap(out) + " · " + sgn$(v);
    var d = ["Full win · " + sgn$(s.maxProfit$), "Full loss · " + sgn$(-s.maxLoss$), (v >= 0 ? "Partial loss · " : "Partial win · ") + sgn$(-v), "Partial win · " + sgn$(Math.round((C.pnlAt(s, P) + s.price) * 100))].filter(function (x) { return x !== corr; });
    var o = opts(corr, d);
    var intr = C.r2((s.kind === "debit" ? C.pnlAt(s, P) + s.price : s.price - C.pnlAt(s, P)));
    return { prompt: s.sym + " finishes at <b>" + px(s, P) + "</b> at expiry. What happened?", choices: o.choices, answer: o.answer,
      explain: "<p>At " + px(s, P) + " the spread is worth " + intr.toFixed(2) + " (intrinsic value, capped at the " + w + " width). " + (s.kind === "debit" ? "You paid " + s.price.toFixed(2) + ", so P&L = " + intr.toFixed(2) + " − " + s.price.toFixed(2) : "You collected " + s.price.toFixed(2) + " and owe " + intr.toFixed(2) + ", so P&L = " + s.price.toFixed(2) + " − " + intr.toFixed(2)) + " = " + C.pnlAt(s, P).toFixed(2) + " → <b>" + sgn$(v) + "</b>.</p>" + core(s) };
  };
  B.zone = function (s) {
    var m = C.moveToBreakeven(s), up = s.dir === "bullish", pts = function (x) { return px(s, Math.abs(x)) + " pts"; };
    var corr = m <= 0 ? "Winning already · " + pts(m) + " of cushion" : "Not yet · needs " + (up ? "a rise" : "a drop") + " of " + pts(m);
    var d = [m <= 0 ? "Not yet · needs " + (up ? "a rise" : "a drop") + " of " + pts(m) : "Winning already · " + pts(m) + " of cushion",
      "Not yet · needs " + (up ? "a drop" : "a rise") + " of " + pts(m), m <= 0 ? "Winning already · " + pts(C.r2(s.spot - s.shortK)) + " of cushion" : "Not yet · needs " + (up ? "a rise" : "a drop") + " of " + pts(C.r2(s.shortK - s.spot))];
    var o = opts(corr, d, function (i) { return "Not yet · needs " + (up ? "a rise" : "a drop") + " of " + pts(C.r2(Math.abs(m) + i * C.SYMBOLS[s.sym].step)); });
    var now = C.pnl$(s, s.spot);
    return { prompt: "If " + s.sym + " froze here at " + px(s, s.spot) + " until expiry, is the trade winning? How far is breakeven?", choices: o.choices, answer: o.answer,
      explain: "<p>Breakeven is " + px(s, s.breakeven) + "; " + s.sym + " is " + px(s, s.spot) + ". " + (m <= 0 ? "Price is already on the winning side by " + pts(m) + ". Frozen here, you'd finish " + sgn$(now) + "." : "Price is " + pts(m) + " on the wrong side. It has to " + (up ? "rise" : "fall") + " that far just to break even; frozen here you'd finish " + sgn$(now) + ".") + (s.kind === "credit" ? " Credits start out with price already on the winning side most of the time: you are paid to wait." : " Debits usually need the move to happen: you pay for direction.") + "</p>" + core(s) };
  };
  B.compare = function (s0) {
    var otm = function (x) { return x.dir === "bullish" ? x.spot - x.shortK : x.shortK - x.spot; };
    var cfg = C.SYMBOLS[s0.sym], type = Math.random() < 0.5 ? "bull_put" : "bear_call", a, b, tries = 0;
    do { a = C.generate(s0.sym, Math.random, type); var shiftK = (a.dir === "bullish" ? -1 : 1) * cfg.step * (1 + Math.floor(Math.random() * 3)) * Math.max(1, a.width / cfg.step / 2);
      var T = a.dte / 365, sk = a.shortK + shiftK, lk = a.longK + shiftK;
      var val = Math.abs(C.bs(a.spot, lk, T, cfg.iv, a.right) - C.bs(a.spot, sk, T, cfg.iv, a.right));
      var p = Math.max(cfg.tick, C.roundTo(val, cfg.tick));
      b = C.make({ sym: a.sym, type: type, longK: lk, shortK: sk, price: p, spot: a.spot, dte: a.dte }); tries++;
    } while (!(b.price < a.price && otm(a) > 0) && tries < 500);
    var swap = Math.random() < 0.5, A = swap ? b : a, Bb = swap ? a : b; // b is farther OTM
    var askProb = Math.random() < 0.5, far = otm(A) > otm(Bb) ? "A" : "B";
    var better = A.rr > Bb.rr ? "A" : "B";
    var corr = askProb ? far : better;
    var lab = function (x, n) { return n + ": sell " + k(x.shortK) + " / buy " + k(x.longK) + " for " + x.price.toFixed(2); };
    var o = { choices: [lab(A, "A"), lab(Bb, "B")], answer: corr === "A" ? 0 : 1 };
    return { compare: [A, Bb], prompt: askProb ? "Two " + a.label.toLowerCase() + "s, same width. Which one is <b>more likely</b> to keep the credit?" : "Two " + a.label.toLowerCase() + "s, same width. Which has the <b>better reward : risk</b>?", choices: o.choices, answer: o.answer,
      explain: "<p>A: short " + k(A.shortK) + ", " + px(A, Math.abs(A.spot - A.shortK)) + " pts from price, risk " + usd(A.maxLoss$) + " to make " + usd(A.maxProfit$) + " (1 : " + A.rr.toFixed(2) + ").<br>B: short " + k(Bb.shortK) + ", " + px(Bb, Math.abs(Bb.spot - Bb.shortK)) + " pts from price, risk " + usd(Bb.maxLoss$) + " to make " + usd(Bb.maxProfit$) + " (1 : " + Bb.rr.toFixed(2) + ").</p><p>The trade-off: the <b>farther</b> short strike (" + far + ") gives price more room, so it wins more often, but it pays less and risks more. The <b>closer</b> short strike pays a bigger credit for a better ratio, and it loses more often. Neither is free.</p>" };
  };

  // ---------- diagram ----------
  function diagram(s, opt) {
    opt = opt || {}; var W = Math.max(340, Math.min(640, (window.innerWidth || 640) - 40)), H = Math.round((opt.h || 230) * (W < 500 ? 1.15 : 1)), padL = 46, padR = 14, top = 18, bot = 44;
    var ks = [s.longK, s.shortK, s.spot, s.breakeven].concat(opt.P != null ? [opt.P] : []);
    var lo = Math.min.apply(0, ks), hi = Math.max.apply(0, ks), pad = Math.max(s.width * 0.9, (hi - lo) * 0.15);
    lo -= pad; hi += pad;
    var X = function (v) { return padL + (v - lo) / (hi - lo) * (W - padL - padR); };
    var maxA = Math.max(s.maxProfit, s.maxLoss), Y = function (v) { return top + (H - top - bot) * (0.5 - v / (2 * maxA) * 0.9); };
    var o = ['<svg viewBox="0 0 ' + W + " " + H + '" class="dg" role="img" aria-label="Payoff at expiry">'];
    function ln(x1, y1, x2, y2, c, w, dash) { o.push('<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="' + c + '" stroke-width="' + (w || 1) + '"' + (dash ? ' stroke-dasharray="' + dash + '"' : "") + "/>"); }
    function tx(x, y, t, c, anc, wt, sz) { o.push('<text x="' + x + '" y="' + y + '" fill="' + (c || COL.ink) + '" text-anchor="' + (anc || "middle") + '" font-size="' + (sz || 12) + '" font-weight="' + (wt || 600) + '">' + t + "</text>"); }
    var y0 = Y(0), rev = !!opt.reveal, up = s.dir === "bullish";
    if (rev) { // zones
      var sx = X(s.shortK), lx = X(s.longK);
      var winA = up ? [sx, W - padR] : [padL, sx], lossA = up ? [padL, lx] : [lx, W - padR];
      o.push('<rect x="' + winA[0] + '" y="' + top + '" width="' + (winA[1] - winA[0]) + '" height="' + (H - top - bot) + '" fill="' + COL.mintF + '"/>');
      o.push('<rect x="' + lossA[0] + '" y="' + top + '" width="' + (lossA[1] - lossA[0]) + '" height="' + (H - top - bot) + '" fill="' + COL.redF + '"/>');
      tx((winA[0] + winA[1]) / 2, top + 13, "full win", COL.mint, "middle", 700, 11);
      tx((lossA[0] + lossA[1]) / 2, top + 13, "full loss", COL.red, "middle", 700, 11);
    }
    ln(padL, y0, W - padR, y0, COL.line, 1.5);
    tx(padL - 6, y0 + 4, "$0", COL.muted, "end", 500, 11);
    if (rev) {
      tx(padL - 6, Y(s.maxProfit) + 4, "+" + s.maxProfit$, COL.mint, "end", 600, 11);
      tx(padL - 6, Y(-s.maxLoss) + 4, "−" + s.maxLoss$, COL.red, "end", 600, 11);
      var pts = [lo, Math.min(s.longK, s.shortK), Math.max(s.longK, s.shortK), hi].map(function (p) { return X(p) + "," + Y(C.pnlAt(s, p)); });
      o.push('<polyline points="' + pts.join(" ") + '" fill="none" stroke="' + COL.ink + '" stroke-width="2.5"/>');
      var bx = X(s.breakeven); ln(bx, top, bx, H - bot, COL.amber, 1.5, "4 3"); tx(bx, H - bot + 30, "BE " + px(s, s.breakeven), COL.amber, "middle", 700, 11);
      var lx2 = X(s.line); ln(lx2, top, lx2, H - bot, COL.ink, 3); tx(lx2, top - 4, "line in the sand", COL.ink, "middle", 700, 11);
    }
    [["long", s.longK, COL.mint], ["short", s.shortK, COL.red]].forEach(function (a) {
      var x = X(a[1]); ln(x, top, x, H - bot, a[2], 1.5, rev ? "" : "2 3");
      tx(x, H - bot + 15, (a[0] === "long" ? "Buy " : "Sell ") + k(a[1]), a[2], "middle", 700, 12);
    });
    var cx = X(s.spot); o.push('<path d="M' + (cx - 6) + "," + (H - 4) + " L" + (cx + 6) + "," + (H - 4) + " L" + cx + "," + (H - 13) + ' Z" fill="' + COL.ink + '"/>');
    ln(cx, top, cx, H - 13, COL.ink, 1, "1 3"); tx(cx + 9, H - 4, "now " + px(s, s.spot), COL.ink, "start", 600, 11);
    if (opt.P != null && rev) { var px2 = X(opt.P), py = Y(C.pnlAt(s, opt.P)); o.push('<circle cx="' + px2 + '" cy="' + py + '" r="6" fill="' + (C.pnlAt(s, opt.P) >= 0 ? COL.mint : COL.red) + '" stroke="#fff" stroke-width="2"/>'); tx(px2, py - 10, "expiry " + px(s, opt.P) + " → " + sgn$(C.pnl$(s, opt.P)), COL.ink, "middle", 700, 12); }
    o.push("</svg>"); return o.join("");
  }

  // ---------- state ----------
  var store; try { store = JSON.parse(localStorage.getItem(LS)) || {}; } catch (e) { store = {}; }
  store.topics = store.topics || {}; store.best = store.best || 0; store.rounds = store.rounds || [];
  function save() { try { localStorage.setItem(LS, JSON.stringify(store)); } catch (e) {} }
  var round = null, q = null;
  function plan() { var t = Object.keys(TOPICS), seq = []; while (seq.length < ROUND) seq = seq.concat(shuffle(t.slice())); return seq.slice(0, ROUND); }
  function pickSym() { var v = $("symSel").value; if (v !== "MIX") return v; return ["SPY", "XSP", "SPX"][Math.floor(Math.random() * 3)]; }
  function start() { round = { i: 0, seq: plan(), right: 0, streak: 0, topics: {} }; $("summary").hidden = true; $("quiz").hidden = false; next(); }
  function next() {
    if (round.i >= ROUND) return finish();
    var topic = round.seq[round.i], s = C.generate(pickSym());
    q = B[topic](s); q.topic = topic; q.s = s; q.done = false;
    $("qnum").textContent = "Question " + (round.i + 1) + " of " + ROUND;
    $("qtopic").textContent = TOPICS[topic];
    $("qsym").textContent = s.sym; $("qsym").title = C.SYMBOLS[s.sym].note;
    $("setup").innerHTML = q.compare ? '<div class="setup"><div class="meta"><span><b>' + s.sym + " now</b> " + px(q.compare[0], q.compare[0].spot) + "</span><span>" + dteTxt(q.compare[0].dte) + "</span><span>1 contract (×100)</span></div></div>" : setupHTML(s, q.hidePrice);
    $("prompt").innerHTML = q.prompt;
    drawQ(false);
    var box = $("choices"); box.innerHTML = "";
    q.choices.forEach(function (c, i) { var b = document.createElement("button"); b.type = "button"; b.className = "choice"; b.innerHTML = c; b.addEventListener("click", function () { answer(i); }); box.appendChild(b); });
    $("feedback").hidden = true; $("btnNext").hidden = true;
    renderStats();
  }
  function drawQ(rev) {
    if (q.compare) $("diagram").innerHTML = q.compare.map(function (x, i) { return '<div class="cmp"><span class="cmpl">' + "AB"[i] + "</span>" + diagram(x, { reveal: rev, h: 170 }) + "</div>"; }).join("");
    else $("diagram").innerHTML = diagram(q.s, { reveal: rev, P: q.s.expiryP });
    $("dgnote").textContent = rev ? "Payoff at expiry for 1 contract. Green = full win zone, red = full loss zone, dashed amber = breakeven, heavy line = line in the sand." : "Price ladder: your strikes and where " + q.s.sym + " is now. Answer to reveal the payoff.";
  }
  function answer(i) {
    if (q.done) return; q.done = true;
    var ok = i === q.answer, btns = $("choices").children;
    for (var j = 0; j < btns.length; j++) { btns[j].disabled = true; if (j === q.answer) btns[j].classList.add("right"); else if (j === i) btns[j].classList.add("wrong"); }
    round.i++; if (ok) { round.right++; round.streak++; } else round.streak = 0;
    store.best = Math.max(store.best, round.streak);
    var t = store.topics[q.topic] = store.topics[q.topic] || [0, 0]; t[1]++; if (ok) t[0]++;
    var rt = round.topics[q.topic] = round.topics[q.topic] || [0, 0]; rt[1]++; if (ok) rt[0]++;
    save();
    $("feedback").hidden = false; $("feedback").className = "feedback " + (ok ? "ok" : "no");
    $("fbHead").textContent = ok ? "Right." : "Not quite. Answer: " + q.choices[q.answer].replace(/<[^>]+>/g, "");
    $("fbBody").innerHTML = q.explain;
    drawQ(true);
    $("btnNext").hidden = false; $("btnNext").textContent = round.i >= ROUND ? "See my mastery summary" : "Next question →";
    $("btnNext").focus({ preventScroll: true });
    renderStats();
  }
  function finish() {
    $("quiz").hidden = true; $("summary").hidden = false;
    var pct = Math.round(round.right / ROUND * 100);
    store.rounds.push({ t: Date.now(), score: round.right }); store.rounds = store.rounds.slice(-30); save();
    var rows = Object.keys(TOPICS).map(function (tk) {
      var r = round.topics[tk] || [0, 0], a = store.topics[tk] || [0, 0], p = r[1] ? r[0] / r[1] : null, pa = a[1] ? Math.round(a[0] / a[1] * 100) : null;
      var lvl = p == null ? "—" : p >= 0.8 ? '<span class="lv m">Mastered</span>' : p >= 0.5 ? '<span class="lv s">Shaky</span>' : '<span class="lv r">Review</span>';
      return "<tr><td>" + TOPICS[tk] + "</td><td>" + (r[1] ? r[0] + "/" + r[1] : "—") + "</td><td>" + lvl + "</td><td>" + (pa == null ? "—" : pa + "%") + "</td></tr>";
    }).join("");
    var verdict = pct >= 85 ? "You read spreads like a pro. You can tell where the line is and what's at risk before you click buy." : pct >= 65 ? "Solid. Run another round and focus on the topics marked Shaky or Review." : "Go back through the four spreads in Learn, then run another round. It clicks fast.";
    $("sumBody").innerHTML = '<p class="big">' + round.right + " / " + ROUND + " <small>(" + pct + "%)</small></p><p>" + verdict + "</p>" +
      '<div class="tblwrap"><table><thead><tr><th>Topic</th><th>This round</th><th>Level</th><th>All-time</th></tr></thead><tbody>' + rows + "</tbody></table></div>";
    renderStats();
  }
  function renderStats() {
    var tot = 0, ok = 0; Object.keys(store.topics).forEach(function (tk) { ok += store.topics[tk][0]; tot += store.topics[tk][1]; });
    $("stScore").textContent = round ? round.right + "/" + round.i : "0/0";
    $("stStreak").textContent = round ? round.streak : 0;
    $("stBest").textContent = store.best;
    $("stAll").textContent = tot ? Math.round(ok / tot * 100) + "% of " + tot : "—";
  }

  // ---------- learn examples ----------
  (function () {
    var ex = [
      C.make({ sym: "SPY", type: "bull_call", longK: 733, shortK: 736, price: 1.40, spot: 733.6, dte: 0.25 }),
      C.make({ sym: "SPY", type: "bear_put", longK: 734, shortK: 731, price: 1.35, spot: 733.6, dte: 0.25 }),
      C.make({ sym: "SPY", type: "bull_put", longK: 726, shortK: 729, price: 0.60, spot: 733.6, dte: 0.25 }),
      C.make({ sym: "SPY", type: "bear_call", longK: 741, shortK: 738, price: 0.55, spot: 733.6, dte: 0.25 })];
    function drawEx() { ex.forEach(function (s, i) { var el = $("ex" + i); if (el) el.innerHTML = diagram(s, { reveal: true, h: 200 }) + '<p class="small">' + leg(s, "long") + " · " + leg(s, "short") + " · " + (s.kind === "debit" ? "pay " : "collect ") + s.price.toFixed(2) + ". Risk " + usd(s.maxLoss$) + " to make " + usd(s.maxProfit$) + ". Breakeven " + s.breakeven.toFixed(2) + ".</p>"; }); }
    drawEx(); var rw = window.innerWidth; window.addEventListener("resize", function () { if (Math.abs(window.innerWidth - rw) > 60) { rw = window.innerWidth; drawEx(); if (q) drawQ(q.done); } });
  })();

  $("btnStart").addEventListener("click", function () { start(); $("trainer").scrollIntoView({ behavior: "smooth" }); });
  $("btnNext").addEventListener("click", next);
  $("btnAgain").addEventListener("click", start);
  $("btnReset").addEventListener("click", function () { if (confirm("Clear your saved scores?")) { store = { topics: {}, best: 0, rounds: [] }; save(); renderStats(); } });
  $("symSel").addEventListener("change", function () { if (round && !q.done) next(); });
  (function () {
    var u = encodeURIComponent(SHARE_URL), t = encodeURIComponent(SHARE_TEXT);
    $("shX").href = "https://twitter.com/intent/tweet?text=" + t + "&url=" + u;
    $("shTg").href = "https://t.me/share/url?url=" + u + "&text=" + t;
    $("shFb").href = "https://www.facebook.com/sharer/sharer.php?u=" + u;
    $("shRd").href = "https://www.reddit.com/submit?url=" + u + "&title=" + encodeURIComponent("Vertical Spread Trainer: debits, credits and the line in the sand");
    $("shSms").href = "sms:?&body=" + t + "%20" + u;
    $("shCopy").addEventListener("click", function () { (navigator.clipboard ? navigator.clipboard.writeText(SHARE_URL) : Promise.reject()).then(function () { $("shCopy").textContent = "Copied ✓"; }, function () { prompt("Copy this link:", SHARE_URL); }); });
    if (navigator.share) { $("shNative").hidden = false; $("shNative").addEventListener("click", function () { navigator.share({ title: "Vertical Spread Trainer", text: SHARE_TEXT, url: SHARE_URL }).catch(function () {}); }); }
  })();
  window.__spread = { B: B, C: C, get q() { return q; }, get round() { return round; } };
  start();
})();
