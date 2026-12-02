/* Vertical spread math. Pure functions; also loaded by tests in Node. */
(function (root) {
  "use strict";
  // Reference levels snapshot (Schwab quotes, Nov 30 2026 ~11:15 AM PT). Setups jitter around these.
  var SYMBOLS = {
    SPY: { name: "SPY", ref: 733.63, step: 1, widths: [1, 2, 3, 4, 5], tick: 0.01, iv: 0.15, note: "ETF option · $1 strikes · American style" },
    XSP: { name: "XSP", ref: 735.27, step: 1, widths: [1, 2, 3, 4, 5], tick: 0.01, iv: 0.15, note: "Mini-SPX · 1/10 of SPX · cash-settled" },
    SPX: { name: "SPX", ref: 7352.92, step: 5, widths: [5, 10, 15, 20, 25, 30], tick: 0.05, iv: 0.15, note: "Index option · 5-pt strikes · cash-settled" }
  };
  var TYPES = {
    bull_call: { label: "Bull call spread", kind: "debit", dir: "bullish", right: "call" },
    bear_put: { label: "Bear put spread", kind: "debit", dir: "bearish", right: "put" },
    bull_put: { label: "Bull put spread", kind: "credit", dir: "bullish", right: "put" },
    bear_call: { label: "Bear call spread", kind: "credit", dir: "bearish", right: "call" }
  };
  var MULT = 100;
  function r2(x) { return Math.round(x * 100) / 100; }
  function roundTo(x, t) { return r2(Math.round(x / t) * t); }
  function ncdf(x) { // Abramowitz-Stegun
    var t = 1 / (1 + 0.2316419 * Math.abs(x)), d = 0.3989423 * Math.exp(-x * x / 2);
    var p = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274))));
    return x > 0 ? 1 - p : p;
  }
  function bs(S, K, T, v, right) {
    if (T <= 0) return right === "call" ? Math.max(S - K, 0) : Math.max(K - S, 0);
    var d1 = (Math.log(S / K) + 0.5 * v * v * T) / (v * Math.sqrt(T)), d2 = d1 - v * Math.sqrt(T);
    var c = S * ncdf(d1) - K * ncdf(d2);
    return right === "call" ? c : c - S + K; // r = 0
  }
  // Build a spread object. longK/shortK are the strikes of the bought and sold legs.
  function make(o) {
    var t = TYPES[o.type], s = {
      sym: o.sym, type: o.type, label: t.label, kind: t.kind, dir: t.dir, right: t.right,
      longK: o.longK, shortK: o.shortK, width: Math.abs(o.longK - o.shortK), price: o.price, spot: o.spot, dte: o.dte
    };
    var w = s.width, p = s.price;
    if (s.kind === "debit") { s.maxLoss = p; s.maxProfit = r2(w - p); s.breakeven = r2(s.dir === "bullish" ? s.longK + p : s.longK - p); s.line = s.breakeven; }
    else { s.maxProfit = p; s.maxLoss = r2(w - p); s.breakeven = r2(s.dir === "bullish" ? s.shortK - p : s.shortK + p); s.line = s.shortK; }
    s.maxLoss$ = Math.round(s.maxLoss * MULT); s.maxProfit$ = Math.round(s.maxProfit * MULT);
    s.rr = r2(s.maxProfit / s.maxLoss); // reward per $1 risked
    return s;
  }
  // Per-share P&L at expiry for underlying price P.
  function pnlAt(s, P) {
    var w = s.width, intrinsic;
    if (s.type === "bull_call") intrinsic = Math.min(Math.max(P - s.longK, 0), w);
    else if (s.type === "bear_put") intrinsic = Math.min(Math.max(s.longK - P, 0), w);
    else if (s.type === "bull_put") intrinsic = Math.min(Math.max(s.shortK - P, 0), w);
    else intrinsic = Math.min(Math.max(P - s.shortK, 0), w);
    return r2(s.kind === "debit" ? intrinsic - s.price : s.price - intrinsic);
  }
  function pnl$(s, P) { return Math.round(pnlAt(s, P) * MULT); }
  // full win when P is beyond the short strike in the trade's direction; full loss beyond the long strike the other way.
  function outcome(s, P) {
    var v = pnlAt(s, P), up = s.dir === "bullish";
    var fullWin = s.kind === "debit" ? (up ? P >= s.shortK : P <= s.shortK) : (up ? P >= s.shortK : P <= s.shortK);
    var fullLoss = s.kind === "debit" ? (up ? P <= s.longK : P >= s.longK) : (up ? P <= s.longK : P >= s.longK);
    if (fullWin) return "full win";
    if (fullLoss) return "full loss";
    if (Math.abs(v) < 1e-9) return "breakeven";
    return v > 0 ? "partial win" : "partial loss";
  }
  // Signed points the underlying must move (from spot) to reach breakeven; <=0 means already on the winning side.
  function moveToBreakeven(s) { return r2(s.dir === "bullish" ? s.breakeven - s.spot : s.spot - s.breakeven); }
  function inProfitNow(s) { return pnlAt(s, s.spot) > 0; }
  // Random setup generator. rnd: function returning [0,1).
  function generate(symKey, rnd, typeKey) {
    rnd = rnd || Math.random;
    var cfg = SYMBOLS[symKey], keys = Object.keys(TYPES);
    var type = typeKey || keys[Math.floor(rnd() * 4)], t = TYPES[type];
    var spot = r2(cfg.ref * (1 + (rnd() - 0.5) * 0.02));
    var dte = [0.25, 1, 2, 3, 5, 7][Math.floor(rnd() * 6)];
    var w = cfg.widths[Math.floor(rnd() * cfg.widths.length)];
    var atm = Math.round(spot / cfg.step) * cfg.step, up = t.dir === "bullish";
    // offset of the long strike (debit) or short strike (credit), in strike steps
    var off, longK, shortK;
    if (t.kind === "debit") {
      off = Math.floor(rnd() * 7) - 3; // ITM..OTM
      longK = up ? atm + off * cfg.step : atm - off * cfg.step;
      shortK = up ? longK + w : longK - w;
    } else {
      off = Math.floor(rnd() * 8) - 1; // mostly OTM
      off = off * Math.max(1, Math.round(w / cfg.step / 2));
      shortK = up ? atm - off * cfg.step : atm + off * cfg.step;
      longK = up ? shortK - w : shortK + w;
    }
    var T = dte / 365, v = cfg.iv;
    var val = Math.abs(bs(spot, longK, T, v, t.right) - bs(spot, shortK, T, v, t.right));
    var minP = Math.max(cfg.tick, roundTo(w * 0.04, cfg.tick)), maxP = r2(w - minP);
    var price = Math.min(Math.max(roundTo(val, cfg.tick), minP), maxP);
    return make({ sym: symKey, type: type, longK: longK, shortK: shortK, price: price, spot: spot, dte: dte });
  }
  var API = { SYMBOLS: SYMBOLS, TYPES: TYPES, MULT: MULT, r2: r2, roundTo: roundTo, bs: bs, make: make, pnlAt: pnlAt, pnl$: pnl$, outcome: outcome, moveToBreakeven: moveToBreakeven, inProfitNow: inProfitNow, generate: generate };
  if (typeof module !== "undefined" && module.exports) module.exports = API; else root.SpreadCalc = API;
})(this);
