import type { Article } from "@/content/types";

const article: Article = {
  slug: "liquidity-clock-macro-trap-map-study",
  title: "Liquidity Clock — Macro Trap Map: 5-Day Empirical Audit of 8 Daily NY Macro Windows",
  dek: "We audited 227 valid 1-minute macro windows across ES, NQ, SPY, GC, EURUSD, and BTCUSD (Dec 11–17, 2026). 84.6% swept a pre-window level and 85.9% reclaimed — but only 21.8% reached the opposite side before window close.",
  date: "2026-12-17",
  section: "research",
  also: ["markets", "equities", "crypto"],
  kicker: "Empirical Study · Indicator Guide",
  asOf: "2026-12-17 20:30 PT",
  publishedAt: "2026-12-17T20:30:00-08:00",
  ogImage: "/og/liquidity-clock-macro-trap-map-study.png",
  ogAlt:
    "CosAnalyst empirical study of 227 1-minute NY macro windows across ES, NQ, SPY, GC, EURUSD, and BTCUSD showing sweep, reclaim, opposite-side traverse, and MAE rates",
  body: [
    {
      type: "lede",
      text: "Short New York time windows — often called ICT macros — are widely claimed to trigger rapid stop-runs and reversals across futures, equities, gold, FX, and crypto. Before trusting the narrative, we audited the exact 8-window clock on 227 real 1-minute windows across six markets over five consecutive trading days (Dec 11–17, 2026).",
    },
    {
      type: "stats",
      items: [
        { label: "Valid windows tested", value: "227 / 240", note: "6 symbols · 5 days" },
        { label: "Swept ≥ 1 side", value: "84.6%", note: "192 windows" },
        { label: "1m reclaim (of swept)", value: "85.9%", note: "165 reclaims" },
        { label: "Reached opposite side", value: "21.8%", note: "36 of 165 reclaims" },
      ],
    },
    {
      type: "figure",
      src: "/og/liquidity-clock-macro-trap-map-study.png",
      alt: "Per-window sweep and opposite-side traverse rates alongside lookback and mode MAE tradeoffs across 227 1-minute macro windows",
      caption:
        "5-day 1-minute audit across ES, NQ, SPY, GC, EURUSD, and BTCUSD (Dec 11–17, 2026). Baseline: 20-minute pre-window range, confirmed 2/2 swings, zero lookahead.",
    },
    { type: "h2", text: "What the Liquidity Clock Maps (Rules vs. Labeled Adaptations)" },
    {
      type: "p",
      text: "The Liquidity Clock — Macro Trap Map indicator anchors eight daily windows to America/New_York time regardless of your chart or exchange timezone: London (02:33–03:00, 04:03–04:30), NY AM (08:50–09:10, 09:50–10:10, 10:50–11:10), Lunch (11:50–12:10), and NY PM (13:10–13:40, 15:15–15:45 ET). At each window open, it marks the high and low price just built, then tracks whether price wicks beyond one side (SWEEP) and closes a confirmed 1-minute candle back inside (RECLAIM).",
    },
    {
      type: "list",
      items: [
        "Pre-window range lookback (adaptation, default 20m): Solid red/teal lines mark the highest high and lowest low of the N minutes immediately before the window opens. Because the original framework does not specify a duration, we tested 10, 20, and 30 minutes.",
        "Confirmed swing levels (adaptation, default 2/2 pivots): Optional dotted orange lines mark the latest pivot high and pivot low confirmed at or before the window open (max age 60 minutes). No post-open bar can leak into the level.",
        "SWEEP / RECLAIM markers (proxy only): A wick beyond the reference level fires SWEEP once per side; a confirmed 1-minute close back inside fires RECLAIM once. This is a testable structural proxy, not a full market-structure-shift or fair-value-gap entry engine.",
      ],
    },
    { type: "h2", text: "Per-Symbol Audit (20m Range Baseline, 1-Minute Bars)" },
    {
      type: "p",
      text: "Every scheduled window was logged without cherry-picking — including neither-swept (no-trade) and both-swept sessions. US equity index futures and ETFs respected the pre-window boundaries far more cleanly than gold or EURUSD.",
    },
    {
      type: "table",
      caption: "Baseline 20m pre-window range (Dec 11, 14–17, 2026). MAE = median max adverse excursion beyond the swept level as % of pre-window range width.",
      columns: [
        "Symbol",
        "Valid",
        "Swept ≥ 1",
        "Both Swept",
        "1m Reclaim",
        "Opposite Side",
        "Median MAE",
      ],
      rows: [
        ["ES (ES=F)", "40 / 40", "35 (87.5%)", "6 (15.0%)", "34 (97.1%)", "6 (17.6%)", "28.2%"],
        ["NQ (NQ=F)", "40 / 40", "35 (87.5%)", "8 (20.0%)", "33 (94.3%)", "8 (24.2%)", "20.3%"],
        ["SPY (ext. hrs)", "35 / 40", "31 (88.6%)", "8 (22.9%)", "29 (93.5%)", "8 (27.6%)", "22.0%"],
        ["SPY (cash only)", "25 / 40", "21 (84.0%)", "5 (20.0%)", "21 (100.0%)", "5 (23.8%)", "33.0%"],
        ["GC (GC=F)", "40 / 40", "36 (90.0%)", "7 (17.5%)", "31 (86.1%)", "7 (22.6%)", "44.7%"],
        ["EURUSD", "40 / 40", "30 (75.0%)", "1 (2.5%)", "18 (60.0%)", "2 (11.1%)", "60.0%"],
        ["BTCUSD", "32 / 40", "25 (78.1%)", "5 (15.6%)", "20 (80.0%)", "5 (25.0%)", "36.2%"],
      ],
    },
    { type: "h2", text: "Per-Window Breakdown: Where Full Traverses Actually Happened" },
    {
      type: "p",
      text: "Not all eight windows behave alike. In this five-day sample, the Lunch Macro (11:50–12:10 ET) produced zero full opposite-side traverses across 20 confirmed reclaims (0.0%), while NY PM Macro 1 (13:10–13:40 ET), NY AM Macro 1 (08:50–09:10 ET), and London Macro 2 (04:03–04:30 ET) accounted for the bulk of clean range-to-range moves.",
    },
    {
      type: "table",
      caption: "All 6 symbols combined across 5 trading days (20m baseline).",
      columns: [
        "Macro Window (ET)",
        "Valid",
        "Swept ≥ 1",
        "Both Swept",
        "1m Reclaim",
        "Opposite Side",
        "Median MAE",
      ],
      rows: [
        ["London 1 (02:33–03:00)", "24", "23 (95.8%)", "2 (8.3%)", "20 (87.0%)", "2 (10.0%)", "25.0%"],
        ["London 2 (04:03–04:30)", "29", "27 (93.1%)", "8 (27.6%)", "22 (81.5%)", "8 (36.4%)", "50.0%"],
        ["NY AM 1 (08:50–09:10)", "29", "24 (82.8%)", "5 (17.2%)", "16 (66.7%)", "6 (37.5%)", "17.9%"],
        ["NY AM 2 (09:50–10:10)", "29", "25 (86.2%)", "3 (10.3%)", "23 (92.0%)", "3 (13.0%)", "33.0%"],
        ["NY AM 3 (10:50–11:10)", "29", "26 (89.7%)", "5 (17.2%)", "25 (96.2%)", "5 (20.0%)", "47.1%"],
        ["Lunch (11:50–12:10)", "29", "23 (79.3%)", "0 (0.0%)", "20 (87.0%)", "0 (0.0%)", "27.2%"],
        ["NY PM 1 (13:10–13:40)", "29", "21 (72.4%)", "8 (27.6%)", "19 (90.5%)", "8 (42.1%)", "38.5%"],
        ["NY PM 2 (15:15–15:45)", "29", "23 (79.3%)", "4 (13.8%)", "20 (87.0%)", "4 (20.0%)", "20.9%"],
      ],
    },
    { type: "h2", text: "Variant Matrix: 10m vs 20m vs 30m, Range vs Swing, and 5m Degradation" },
    {
      type: "table",
      caption: "Parameter sensitivity across all 6 symbols (5 days).",
      columns: [
        "Variant",
        "Valid",
        "Swept ≥ 1",
        "Both Swept",
        "Reclaim",
        "Opposite Side",
        "Median MAE",
      ],
      rows: [
        ["10m Range Only", "227", "216 (95.2%)", "57 (25.1%)", "183 (84.7%)", "65 (35.5%)", "57.9%"],
        ["20m Range (Default)", "227", "192 (84.6%)", "35 (15.4%)", "165 (85.9%)", "36 (21.8%)", "32.7%"],
        ["30m Range Only", "227", "179 (78.9%)", "11 (4.8%)", "152 (84.9%)", "12 (7.9%)", "25.0%"],
        ["Swing Only (1/1)", "221", "199 (90.0%)", "57 (25.8%)", "157 (78.9%)", "62 (39.5%)", "119.8%"],
        ["Swing Only (2/2)", "221", "200 (90.5%)", "54 (24.4%)", "141 (70.5%)", "58 (41.1%)", "100.0%"],
        ["Swing Only (3/3)", "222", "186 (83.8%)", "43 (19.4%)", "129 (69.4%)", "46 (35.7%)", "96.2%"],
        ["5m Chart Spot-Check", "222", "187 (84.2%)", "39 (17.6%)", "136 (72.7%)", "40 (29.4%)", "33.3%"],
      ],
    },
    { type: "h2", text: "Recommended Default Settings" },
    {
      type: "list",
      items: [
        "Timeframe: 1-minute primary. On 5-minute charts, reclaim detection drops from 85.9% to 72.7% and odd boundaries (02:33, 04:03 ET) straddle whole bars.",
        "Lookback: 20 minutes. A 10m box whipsaws (57.9% median MAE, 25.1% both-swept); a 30m box is too wide for a 20-minute window to traverse (7.9% opposite-side reach).",
        "Level mode: Both (range solid, swing dotted) with 2/2 pivots (60m max age). The 20m range provides the cleaner structural boundary (32.7% MAE), while dotted swings show inner liquidity without triggering 100%+ overshoot.",
        "Midpoint & Lunch: Enable the range midpoint as an intermediate landmark (since only 21.8% of reclaims reach the full opposite boundary), and consider toggling Lunch Macro off on index charts.",
      ],
    },
    {
      type: "callout",
      text: "Book fact, not a ticket. Liquidity Clock — Macro Trap Map is a structural marking indicator, not a trading strategy. This study reports empirical level behavior over a 5-day sample without win-rate or profitability claims. Educational research only — not financial advice.",
    },
  ],
};

export default article;
