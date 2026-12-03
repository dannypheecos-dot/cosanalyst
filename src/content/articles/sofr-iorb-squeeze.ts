import type { Article } from "@/content/types";

const NYFED = "https://www.newyorkfed.org/markets/reference-rates/sofr";
const FRED_SOFR = "https://fred.stlouisfed.org/series/SOFR";
const FRED_IORB = "https://fred.stlouisfed.org/series/IORB";
const FRED_REPO = "https://fred.stlouisfed.org/series/RPONTTLD";
const FRED_RESERVES = "https://fred.stlouisfed.org/series/WRESBAL";
const H41 = "https://www.federalreserve.gov/Releases/h41/Current/";
const FOMC = "https://www.federalreserve.gov/monetarypolicy/fomccalendars.htm";
const TRACKER = "/funding-tracker/";

const ALT =
  "CosAnalyst card: Cash got tight at month-end. Overnight cash cost more than the Fed pays banks. SOFR vs IORB, +9 bp. Education only.";

const article: Article = {
  slug: "sofr-iorb-squeeze",
  title: "Cash got tight at month-end. Here's what that means.",
  titleTag: "Cash got tight at month-end. Here's what that means.",
  dek: "At the end of November, it cost more to borrow cash overnight — even with U.S. Treasuries as collateral — than the Fed pays banks to park money. Banks then turned to the Fed's own overnight window for nearly $99 billion over three sessions. That squeeze is already easing. Here's how to tell whether it was just the calendar, or something to keep watching.",
  metaDescription:
    "Overnight cash cost more than the Fed pays banks at the end of November. Here's what the SOFR–IORB squeeze means for stocks, crypto and the dollar, and the catalysts that would ease it or make it worse.",
  date: "2026-12-03",
  section: "macro",
  also: ["markets"],
  kicker: "Funding",
  asOf: "Published 6:00 a.m. PT, Thursday, December 3, 2026",
  displayTime: "Dec 3, 2026 · 6:00 AM PT",
  publishedAt: "2026-12-03T06:00:00-08:00",
  ogImage: "/funding-tracker/assets/og-sofr-iorb-squeeze.png",
  ogAlt: ALT,
  body: [
    {
      type: "figure",
      src: "/funding-tracker/assets/og-sofr-iorb-squeeze.png",
      alt: ALT,
      width: 1200,
      height: 630,
      caption:
        "SOFR minus IORB was +9 basis points on December 2, down from +13 on November 30. Education only. Not financial advice.",
    },
    {
      type: "lede",
      text: "Short answer: at the end of November, overnight cash cost more than the interest the Fed pays banks, and banks borrowed nearly $99 billion from the Fed's own overnight window over three sessions. Most of that was the calendar — month-end window dressing plus a large Treasury settlement — and the squeeze is already easing. The spread is not back to normal yet. The live readings, the chart, and the thresholds are on the [Funding Liquidity Tracker](" +
        TRACKER +
        ").",
    },
    {
      type: "p",
      text: "On Monday, November 30, the going rate to borrow cash overnight against Treasuries — SOFR — printed at 4.03%. The Fed pays banks 3.90% just to leave cash sitting at the Fed. That 13 basis-point gap, 0.13 percentage points, does not sound like much. In this market, it is wide. Banks also borrowed $41.7 billion from the Fed's standing overnight loan window that day, after $23.2 billion the previous Friday and another $34.0 billion on December 1. Those three sessions add up to $98.8 billion, the largest three-session total of 2026.",
    },
    {
      type: "p",
      text: "A basis point is one hundredth of a percentage point. SOFR is the typical rate for an overnight loan backed by U.S. Treasuries. IORB is the interest the Fed pays banks on reserves. When cash is plentiful, banks lend spare money into that overnight market whenever it pays more than IORB, and that usually keeps the two rates close. When SOFR stays above IORB, spare cash is harder to find, and borrowers pay extra even with the safest collateral there is.",
    },
    {
      type: "p",
      text: "Two calendar facts explain most of what happened. First, large banks often shrink certain positions at month-end so their regulatory reports look tidier — a habit known as window dressing — which means they lend less overnight cash just when others still need it. Second, Reuters reported that an $82 billion settlement of newly issued 2-year, 5-year and 7-year Treasury notes, plus 10-year inflation-protected securities, landed on November 30. When investors pay for new Treasuries, cash leaves the banking system and sits in the Treasury's checking account at the Fed. Bank reserves were already under $3 trillion. That combination made overnight cash expensive.",
    },
    {
      type: "p",
      text: "It matters because a lot of trading is funded overnight. When that cash gets scarce and expensive, leveraged positions get trimmed. The first places this usually shows up are crypto, high-beta tech, and smaller stocks, and the dollar often firms up at the same time. That is not a forecast of a crash. It is the usual transmission. The other side of the same story is also familiar: if the Fed answers a funding squeeze by buying more Treasury bills, cash flows back into the system, and markets have historically liked that.",
    },
    {
      type: "p",
      text: "September 2019 is the example people reach for, and it is worth keeping in proportion. IORB did not exist yet. The comparable rate, interest on excess reserves, was 2.10%. Official SOFR, the typical trade, jumped to 5.25% on September 17, 2019, and the most expensive 1% of that day's reported trades printed at 9%. The Fed had to inject cash to restore order. A 9 or 13 basis-point gap today is not that event. It is a reminder of why this spread is worth a dedicated page.",
    },
    {
      type: "p",
      text: "The squeeze is already fading. The official December 2 SOFR print, published around 5:00 a.m. PT this morning, was 3.99%, which is 9 basis points above IORB. Use of the Fed's overnight window fell to $2.6 billion the same day. The Treasury's account at the Fed, which had swollen on settlement day, closed December 1 at $942.1 billion, down $89.7 billion from the day before — cash starting to move back out of the government's account. Market commentary reported by Reuters had described the episode as mostly a month-end effect that should ease as December began. That part is happening. The part that is not finished is the spread itself: +9 basis points on an ordinary Wednesday, with no large coupon settlement that day, is still tight.",
    },
    {
      type: "figure",
      src: "/funding-tracker/assets/spread-chart.svg",
      alt: "SOFR minus IORB, in basis points, from October 1 to December 2, 2026. The spread rose from about 2 basis points on November 20 to 13 on November 30, then eased to 9 on December 2.",
      width: 700,
      height: 280,
      caption:
        "Daily SOFR minus IORB, in basis points, from October 1 through December 2, 2026. Source: New York Fed SOFR and Federal Reserve IORB via FRED. The full checklist lives on the [Funding Liquidity Tracker](" +
        TRACKER +
        ").",
    },
    {
      type: "callout",
      text:
        "Follow the live checklist. The [Funding Liquidity Tracker](" +
        TRACKER +
        ") keeps the official readings, a 60-day chart of the spread, a catalyst checklist with explicit thresholds, and the December calendar — and it will be updated every few days. The all-clear is a spread back around 0 to 2 basis points on a quiet mid-month day, with almost no one using the Fed's overnight window. The risk-off tells are a spread that stays above 5 to 10 basis points on ordinary days, repeated heavy use of the Fed window, falling bank reserves, a year-end spike wider than last year's 22 basis points, or a firming dollar that breaks higher.",
    },
    {
      type: "p",
      text: "Two dates deserve a circle on the calendar. Tuesday, December 15 is a mid-month coupon settlement for 3-year, 10-year and 30-year Treasuries, and it is also the corporate estimated-tax date. Thursday, December 31 is year-end, and it lands on the same day that 2-year, 5-year and 7-year notes and 5-year TIPS are scheduled to settle. Last New Year's Eve the spread printed at 22 basis points. The Fed also meets December 8 and 9, with a policy statement at 11:00 a.m. PT on December 9. Reserve-management bill purchases are paused this period; an announcement that the Fed will buy $40 billion a month or more would be the surprise that puts cash back in.",
    },
    {
      type: "p",
      text:
        "For anyone trading indexes, options, crypto or swings, the practical read is simple. This is a reason to be a little more careful into mid-December and especially into year-end, not a reason to expect a crash. Same-day index options depend less on overnight funding than a multi-day swing does, though a firmer dollar or a risk-off tape can still cut follow-through. The [tracker](" +
        TRACKER +
        ") is where the next prints will be scored against those thresholds.",
    },
    {
      type: "p",
      text: "Open the [funding liquidity tracker](" + TRACKER + ").",
    },
    {
      type: "callout",
      text: "Not financial advice. Everything on this site is education and research, not a recommendation to buy or sell any security. Trade only money you can afford to lose. Past conditions in funding markets do not predict future returns.",
    },
    {
      type: "p",
      text:
        "Primary sources: the [New York Fed SOFR page](" +
        NYFED +
        ") and [FRED SOFR](" +
        FRED_SOFR +
        ") and [IORB](" +
        FRED_IORB +
        ") series; Fed overnight repo take-up via [FRED RPONTTLD](" +
        FRED_REPO +
        "); bank reserves via [FRED WRESBAL](" +
        FRED_RESERVES +
        ") and the [H.4.1 release](" +
        H41 +
        "); the Treasury General Account from the Daily Treasury Statement; the [FOMC calendar](" +
        FOMC +
        "); and Reuters reporting on the November 30 settlement. Treasury auction dates are from the tentative Q4 2026 schedule and can change.",
    },
  ],
};

export default article;
