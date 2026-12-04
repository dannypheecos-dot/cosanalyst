/* Strategy list for the ORB Replay Trainer.
   Add a strategy by appending its id to ORDER and its record to BY.
   Gap-and-Go rules are the /guides/gap-and-go/ page, not a new backtest. */
(function () {
  "use strict";
  // Guide: today's 9:30 ET open vs yesterday's regular-session close, at least 0.30%.
  var GAP_MIN_PCT = 0.30;
  // The 9:30–9:35 ET candle is the five 1-minute bars 9:30, 9:31, 9:32, 9:33 and 9:34.
  var OPEN_MIN = 570;
  var CLOSE_MIN = 574;

  function analyze(day) {
    if (!day || day.sym !== "SPY" || !day.prev || typeof day.prev.pdc !== "number" || !day.m) return null;
    var i0 = day.m.indexOf(OPEN_MIN), i4 = day.m.indexOf(CLOSE_MIN);
    if (i0 < 0 || i4 < 0 || i4 < i0) return null;
    var open = day.o[i0], close = day.c[i4], pdc = day.prev.pdc;
    var hi = -Infinity, lo = Infinity;
    for (var i = i0; i <= i4; i++) { if (day.h[i] > hi) hi = day.h[i]; if (day.l[i] < lo) lo = day.l[i]; }
    var gapPct = (open - pdc) / pdc * 100;
    var gapped = Math.abs(gapPct) + 1e-9 >= GAP_MIN_PCT;
    var candle = close > open ? "green" : close < open ? "red" : "flat";
    var up = gapPct >= GAP_MIN_PCT, dn = gapPct <= -GAP_MIN_PCT;
    var signal = null;
    if (gapped && up && candle === "green") signal = "long";
    else if (gapped && dn && candle === "red") signal = "short";
    return {
      i: i4, k: "gap-and-go", kind: "gap",
      role: signal ? "edge" : "sit",
      side: signal || (up ? "long" : "short"),
      correct: signal || "skip",
      gapPct: gapPct, gapped: gapped, candle: candle,
      open: open, close: close, high: hi, low: lo, pdc: pdc
    };
  }

  function gapRulesHtml() {
    return '' +
      '<p class="caveat"><b>From the Gap-and-Go guide.</b> These are that page\'s rules and its published numbers. This trainer does not add a new backtest. It also does not have option prices, so it grades the open (the gap and the first candle) and does not score +50% or −50% on a single morning.</p>' +
      '<article class="rcard" id="rule-gap-and-go" tabindex="-1"><div class="rc-head"><h3>The rule</h3><span class="rtag edge">Take it only when both agree</span></div>' +
      '<div class="rc-body"><dl>' +
      '<dt>Gap</dt><dd>Today\'s 9:30 AM ET opening price compared with yesterday\'s regular-session close. It needs to be <b>0.30% or more</b>.</dd>' +
      '<dt>First candle</dt><dd>The 9:30 to 9:35 AM ET 5-minute candle must close the same way as the gap. Green after a gap up, red after a gap down. Green means it closed above its open. Red means below.</dd>' +
      '<dt>Call</dt><dd>SPY opens at least 0.30% up and the first 5-minute candle closes green. That is a <b>call</b>. In the trainer, Long.</dd>' +
      '<dt>Put</dt><dd>SPY opens at least 0.30% down and the first 5-minute candle closes red. That is a <b>put</b>. In the trainer, Short.</dd>' +
      '<dt>No alert</dt><dd>Anything else. The candle disagrees, the candle closes flat, or the gap is smaller than 0.30%. About 3 of every 4 trading days have no alert. In the trainer, Skip.</dd>' +
      '<dt>Contract</dt><dd>A same-day (0DTE) SPY option, call after a gap up, put after a gap down, at the strike nearest the SPY price (rounded to the nearest $1). SPY only.</dd>' +
      '<dt>Entry</dt><dd>The alert\'s option price (the ask) right after 9:35 AM ET (6:35 AM PT).</dd>' +
      '<dt>Stop</dt><dd>Sell at <b>−50%</b> of that option price. This is an option price, not a stock price, and not a line on the SPY chart.</dd>' +
      '<dt>Target</dt><dd>Sell at <b>+50%</b> of that option price, whichever of the target or the stop comes first.</dd>' +
      '<dt>Close-out</dt><dd>If neither happens, close out at 3:55 PM ET (12:55 PM PT).</dd>' +
      '<dt>Also no alert</dt><dd>Holidays and half-days, an option bid-ask spread wider than $0.05, a stale option quote, or an alert that can\'t be posted by 9:37 AM ET.</dd>' +
      '</dl></div></article>' +
      '<h3 class="rsec">The guide\'s numbers</h3>' +
      '<p class="rsec-note">Sample: 169 qualifying signals. Date range: Feb 1, 2024 to Nov 30, 2026, about 703 full trading days. Prices: real same-day SPY option trades (1-minute prints), not a model.</p>' +
      '<ul class="rsec-note">' +
      '<li><b>68.6%</b> touched +50% at some point that day.</li>' +
      '<li><b>55.6%</b> reached +50% before hitting the −50% stop (94 of 169).</li>' +
      '<li><b>Profit factor 1.24</b> with +50% / −50% exits. Above 1.0 means it made money in the test, and 1.24 is modest.</li>' +
      '<li>Average result: about <b>+5.3%</b> of the premium per signal, with equal money in each trade.</li>' +
      '<li>About 5 signals a month (from 2 to 13), and no signal on about 3 of 4 days.</li>' +
      '<li>Median entry price $1.66 per share ($166 a contract). The median best gain reached was +85%.</li>' +
      '<li>The longest losing streak was 7 signals in a row.</li>' +
      '</ul>' +
      '<table class="rnums"><thead><tr><th>Slice</th><th>Signals</th><th>Profit factor</th></tr></thead><tbody>' +
      '<tr><th>Found on: Feb 2024 to Nov 2025</th><td>98</td><td>1.26</td></tr>' +
      '<tr><th>Checked on: the last 12 months (Dec 2025 to Nov 2026)</th><td>71</td><td>1.21</td></tr>' +
      '<tr><th>2024 only</th><td>44</td><td>1.18</td></tr>' +
      '<tr><th>2025 only</th><td>56</td><td>1.42</td></tr>' +
      '<tr><th>2026 only</th><td>69</td><td>1.14</td></tr>' +
      '<tr><th>Calls only</th><td>101</td><td>1.13</td></tr>' +
      '<tr><th>Puts only</th><td>68</td><td>1.41</td></tr>' +
      '<tr><th>Buying the opposite option on the same days</th><td>169</td><td>0.85</td></tr>' +
      '</tbody></table>' +
      '<p class="rsec-note">A hit rate alone isn\'t an edge. About 58% to 62% of all same-day SPY at-the-money options touch +50% at some point on any day. Entering one minute late dropped the profit factor from 1.24 to 1.15. Two minutes late dropped it to 1.05. Applied to Nov 2022 to Jan 2024 on a modeled price, the same rule had 70 signals and a profit factor of 0.74. About 260 rule and filter combinations were examined. The guide treats this as a candidate to test live, not a proven system. As of the Dec 2, 2026 close, the live test had 0 signals.</p>' +
      '<p class="rsec-note">This replay\'s date list is SPY mornings already on file whose 9:30 open is at least 0.30% from the prior close stored with that day. The guide\'s "about 1 alert in 4 days" counts full trading days where the candle also agrees. A half-day is not marked separately in these files.</p>';
  }

  var mid = {
    id: "mid-orb",
    label: "15-min Mid ORB",
    rangeMinutes: 15,
    hardExitMin: 660,
    grade: "r",
    statsKey: "cosOrbTrainer.v2",
    kicker: "ORB Replay Trainer",
    title: "Make the call before the market does.",
    lede: 'You get a random real morning with the date hidden. The 15-minute opening range forms, and the replay stops whenever a setup fires. Only <b>2 rules</b> earned a "take it" in our backtest. Everything else is practice at <b>sitting out</b>. Call <b>long</b>, <b>short</b> or <b>skip</b>, set your stop, and watch what happened. Every trade is graded in R.',
    study: "<b>Study the Rules tab first.</b> Take the 2 rules (10:00 mid-side, long break-back) and skip the rest.",
    rulesKicker: "ORB playbook",
    rulesTitle: "Rules",
    rulesIntro: "Two rules to take, then the setups to sit out, with the backtest numbers behind each. Educational only: no setup wins every time.",
    shareText: "Practice the opening range on real SPY and SPX mornings: pause at the setup, make the call, get graded in R.",
    shareTitle: "ORB Replay Trainer: practice SPY and SPX opening-range setups",
    longLabel: "Long",
    shortLabel: "Short",
    decidePrompt: "Something just triggered. Is it one of the 2 rules, or one to sit out?",
    idleSteps: [
      "Press <b>Play</b>. The first 15 minutes (9:30–9:45 ET) build the opening range. Once it locks, we draw the <b>ORH</b>, <b>mid</b> and <b>ORL</b>.",
      "When a setup fires, the replay pauses. Is it one of the <b>2 rules</b>? Take it in the rule's direction. Anything else, <b>Skip</b>.",
      "Take the default stop, or drag the red line (or tap the chart) to move it. Then confirm.",
      "The replay runs forward until your stop, your target or the <b>11:00 ET hard exit</b>, then shows the right read, the backtest number behind it and what happened."
    ],
    idleTf: "<b>Timeframe:</b> The opening range comes from the first 15 minutes (9:30–9:45 ET). The replay runs on 1-minute candles. After 9:45, every setup and entry is judged on 1-minute closes. The 2 rules use close-based stops (out on the first 1-minute close beyond the line). Sit-out setups use touch stops, and targets count as hit when a 1-minute candle touches them. All trades must be out by the 11:00 ET hard exit.",
    noteATitle: "Options view",
    noteA: "<p>When you trade this playbook live with 0DTE options, the plan is one strike <b>$1 out of the money</b>: calls on a long read, puts on a short read. <b>Every contract closes by 11:00 AM ET</b>, win or lose. That's why the trainer's hard exit is 11:00 ET.</p><p>The trainer grades in index points and R (your result divided by the risk to your stop), not dollars. Option premium moves with time decay and volatility, so the same R can be worth more or less in dollars from one day to the next. Learn the read first. Start live with one small contract and only money you can afford to lose.</p>",
    noteBTitle: "The levels",
    noteB: "<p><b>ORH / ORL</b> are the high and low of the first 15-minute candle (9:30–9:45 ET), wicks included. The <b>mid</b> is the dead center. A close above the mid is a bullish bias, and a close below it is bearish. A close outside the range means a trend. The range resets every morning.</p><p>Stops marked <b>trainer default</b> are a teaching placeholder (the other side of the mid, or the trigger candle's extreme). Setups with a stated rule use it: back inside the range for breakouts, and beyond the pause candle for three-bars.</p>",
    biasIdle: "Range forming",
    pool: true,
    calFoot: "Gray dates have no replay: market holidays, half days, days outside the pool, or mornings with fewer than 3 setups. The SPY pool is a sample of about 100 real SPY days a year."
  };

  var gap = {
    id: "gap-and-go",
    label: "Gap and Go",
    rangeMinutes: 5,
    hardExitMin: null,
    grade: "read",
    statsKey: "cosOrbTrainer.gap-and-go.v1",
    gapMinPct: GAP_MIN_PCT,
    analyze: analyze,
    rulesHtml: gapRulesHtml,
    kicker: "Gap and Go",
    title: "Does the open qualify, or do you sit out?",
    lede: 'SPY only. A day is in this pool when the 9:30 ET open is at least <b>0.30%</b> from yesterday\'s close. The replay pauses when the first <b>5-minute</b> candle closes at 9:35 ET. Long is a call, short is a put, and skip is no alert. The guide\'s target and stop are <b>+50%</b> and <b>−50%</b> of the option price. This replay grades that read. It does not invent an option result.',
    study: "<b>Study the Rules tab first.</b> Both the gap and the first candle have to agree. If they don't, the right read is Skip.",
    rulesKicker: "Gap-and-Go",
    rulesTitle: "Rules",
    rulesIntro: "The Gap-and-Go guide, in the trainer. Educational only: no setup wins every time.",
    shareText: "Practice Gap-and-Go on real SPY opens: a 0.30% gap and a first 5-minute candle that agrees.",
    shareTitle: "Gap and Go practice: the first 5-minute candle",
    longLabel: "Long (call)",
    shortLabel: "Short (put)",
    decidePrompt: "The first 5-minute candle just closed. Does Gap-and-Go fire?",
    idleSteps: [
      "Press <b>Play</b>. The first five 1-minute bars build the 9:30–9:35 ET candle. Yesterday's close stays on the chart.",
      "The replay pauses at 9:35 ET. If the gap is at least 0.30% <b>and</b> the candle closes the same way, take it: Long for a gap up, Short for a gap down.",
      "If the candle disagrees, or it closes flat, <b>Skip</b>. There is no alert.",
      "The guide then uses the option price: target +50%, stop −50%, or a 3:55 PM ET close-out. This file has no option prints, so the grade is the read, not an R."
    ],
    idleTf: "<b>Timeframe:</b> Gap-and-Go uses the first 5-minute candle (9:30–9:35 ET) and yesterday's regular-session close. The replay still draws 1-minute candles. The gap threshold in this trainer is the guide's <b>0.30%</b>.",
    noteATitle: "The option exits",
    noteA: "<p>The guide buys one same-day SPY option at the ask just after 9:35 ET, at the strike nearest the stock (rounded to the nearest $1). The target is <b>+50%</b> of that option price. The stop is <b>−50%</b>. If neither hits, the test closes at <b>3:55 PM ET</b>.</p><p>Those are option prices. This replay has the stock bars only, so it cannot show whether +50% or −50% printed on a given morning. The published record is in the Rules tab.</p>",
    noteBTitle: "What the chart is marking",
    noteB: "<p><b>Yesterday's close</b> is the dashed line. The gap is today's 9:30 open minus that close, divided by that close.</p><p>The <b>5-min high</b> and <b>5-min low</b> are the first candle, wicks included. Green means the 9:35 close is above the 9:30 open. Red means below. A flat close is not an agreement, so the right read is Skip.</p>",
    biasIdle: "Waiting for 9:35",
    pool: false,
    calFoot: "Only SPY mornings whose 9:30 open is at least 0.30% from the prior close in the file. Gray dates are outside that gap. The guide's about-1-in-4 figure is alerts (gap plus an agreeing candle) on full trading days, not this list."
  };

  var ORDER = [mid.id, gap.id];
  var BY = {};
  BY[mid.id] = mid;
  BY[gap.id] = gap;

  window.ORB_STRATEGIES = {
    order: ORDER,
    byId: BY,
    gapMinPct: GAP_MIN_PCT,
    analyzeGap: analyze,
    get: function (id) { return BY[id] || null; }
  };
})();
