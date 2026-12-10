import type { Article } from "@/content/types";

const FOMC = "https://www.federalreserve.gov/newsevents/pressreleases/monetary20261209a.htm";
const IMPL = "https://www.federalreserve.gov/newsevents/pressreleases/monetary20261209a1.htm";
const NYFED = "https://www.newyorkfed.org/markets/reference-rates/sofr";
const FRED_RESERVES = "https://fred.stlouisfed.org/series/WRESBAL";
const H41 = "https://www.federalreserve.gov/Releases/h41/Current/";
const DTS = "https://fiscaldata.treasury.gov/";
const TRACKER = "/funding-tracker/";

const ALT =
  "The Fed raised rates and the dollar hit a new high. Overnight cash is still calm. | CosAnalyst";

const article: Article = {
  slug: "2026-12-10-fed-hike-dollar-breakout",
  title: "The Fed raised rates and the dollar hit a new high. Overnight cash is still calm.",
  titleTag: "The Fed raised rates and the dollar hit a new high. Overnight cash is still calm.",
  dek: "On Wednesday the Fed raised rates a quarter point. This morning the dollar index pushed just past its 52-week high. And yet the overnight funding market — the plumbing that leveraged traders live on — barely moved. Here's what that combination means, and the dates that will tell us whether the calm holds.",
  metaDescription:
    "The Fed raised rates a quarter point and the dollar pushed to a marginal 52-week high, but overnight cash is calm at +1 bp. What it means for stocks, crypto and the dollar, and what to watch next.",
  date: "2026-12-10",
  section: "macro",
  also: ["markets"],
  kicker: "Funding",
  asOf: "Published 6:50 a.m. PT, Thursday, December 10, 2026. Figures below use official prints from the Federal Reserve, the New York Fed and the U.S. Treasury. Dollar index quotes are approximate.",
  displayTime: "Dec 10, 2026 · 6:50 AM PT",
  publishedAt: "2026-12-10T14:50:00Z",
  ogImage: "/funding-tracker/assets/og-fed-hike-dollar-breakout.png",
  ogAlt: ALT,
  body: [
    {
      type: "figure",
      src: "/funding-tracker/assets/og-fed-hike-dollar-breakout.png",
      alt: ALT,
      width: 1200,
      height: 630,
      caption:
        "The Fed raised its target range to 4.00–4.25% and the dollar tested a new high, while SOFR minus IORB was +1 basis point. Education only. Not financial advice.",
    },
    {
      type: "lede",
      text: "On Wednesday the Fed raised rates a quarter point. This morning the dollar index pushed just past its 52-week high. And yet the overnight funding market — the plumbing that leveraged traders live on — barely moved. Here's what that combination means, and the dates that will tell us whether the calm holds. The live readings are on the [Funding Liquidity Tracker](" +
        TRACKER +
        ").",
    },
    { type: "h2", text: "What just happened" },
    {
      type: "p",
      text: 'On Wednesday, December 9, the Federal Reserve voted 12-0 to raise its target range for the federal funds rate by a quarter point, to 4.00–4.25%. In its statement, the Fed said "Inflation remains elevated."',
    },
    {
      type: "p",
      text: "The part that matters most for overnight cash is in the Fed's implementation note. Starting today, Thursday, December 10, the Fed pays banks 4.15% on the reserves they park at the Fed. That rate, called IORB, was 3.90% through yesterday. The Fed's other overnight rates moved with it: its standing repo facility, where approved firms can borrow cash against Treasuries, now has a minimum rate of 4.25%, which works as a ceiling. Its overnight reverse repo facility, where money funds can park cash, now pays 4.00%, which works as a floor. In plain English: the cost of overnight money just reset 25 basis points higher across the board. A basis point is one hundredth of a percentage point.",
    },
    {
      type: "p",
      text: "The same morning, the U.S. dollar index traded around 105.34, with a high near 105.35. That is a hair above its December 4 intraday high of 105.31, the prior 52-week high. It closed Wednesday at 104.65 after touching 105.25 following the Fed. So this is a marginal breakout. It needs a close above 105.31 to count.",
    },
    { type: "h2", text: "The part that did not change: funding is calm" },
    {
      type: "p",
      text: "A rate hike and a funding squeeze are two different things. In a squeeze, overnight cash gets scarce and the going rate to borrow it, SOFR, jumps above what the Fed pays banks. That is what happened at the end of November, when the gap hit 13 basis points.",
    },
    {
      type: "p",
      text: "That is not what is happening now. SOFR printed 3.91% on December 9, just 1 basis point above the old IORB of 3.90%. It was the fourth straight 3.91% print. The most expensive 1% of trades that day were at 3.99%, on $3,255 billion of volume. Firms used the Fed's standing repo facility for just $0.009 billion on December 9 and $0.002 billion at this morning's operation, which is essentially zero. And the Treasury has been spending down its account at the Fed — it closed December 8 at $860.6 billion, down $181.5 billion since December 1 — which pushes cash back into the banking system.",
    },
    {
      type: "p",
      text: "So the plumbing is fine. The price of using it just went up.",
    },
    { type: "h2", text: "Why it matters for stocks, crypto and the dollar" },
    {
      type: "p",
      text: "Higher overnight rates make leverage more expensive. Traders who fund positions overnight — in futures, in margin accounts, in crypto — now pay more to hold the same position. Usually that pressure shows up first in the most speculative corners: crypto, high-beta tech and smaller stocks. Large, cash-rich companies tend to feel it less.",
    },
    {
      type: "p",
      text: "A firmer dollar points the same way. A stronger dollar tightens conditions for anyone borrowing in dollars around the world, and it often lines up with softer crypto and weaker risk appetite. If the dollar confirms the breakout with a close above 105.31, that is an extra headwind. If it slips back under, the breakout fails and that headwind fades.",
    },
    {
      type: "p",
      text: "This is why the tracker's signal moved to Neutral with a risk-off lean. Funding itself is calm. The lean comes from tighter policy and a firmer dollar, not from a cash crunch. That is a reason to be a bit more selective with leveraged and high-beta trades, not a reason to expect a crash.",
    },
    {
      type: "callout",
      text:
        "Follow the live checklist. The [Funding Liquidity Tracker](" +
        TRACKER +
        ") keeps the official readings, a chart of the SOFR–IORB spread since October 1, a catalyst checklist with explicit thresholds, and the December calendar. The all-clear is a spread around 0 to 2 basis points on quiet days with almost no one using the Fed's backstop. The risk-off tells are a spread at +10 basis points or more on an ordinary day, heavy repeated use of the Fed's backstop, falling bank reserves, a year-end spike wider than last year's 22 basis points, or a confirmed dollar breakout.",
    },
    { type: "h2", text: "What to watch next" },
    {
      type: "p",
      text: "**Friday, December 11, around 5:00 a.m. PT: the first SOFR print against 4.15%.** The December 10 SOFR is the first real test of the new rates. If SOFR prints at or below about 4.15–4.17%, the spread stays at 0 to 2 basis points and the plumbing has absorbed the hike cleanly. If it prints at 4.25% or higher, the market is pressing on the Fed's ceiling, and that would be a real stress signal.",
    },
    {
      type: "p",
      text: "**Today, around 1:30 p.m. PT: bank reserves.** The Fed's weekly H.4.1 report, covering the week ended December 9, updates bank reserves. The last reading was $2.905 trillion for the week ended December 2, down $58.2 billion. A big further drop would matter more now that money costs more.",
    },
    {
      type: "p",
      text: '**Around December 11: the New York Fed\'s bill-purchase schedule.** The Fed kept its standing language to buy Treasury bills "when appropriate" to keep reserves ample, and said it is "continuing its policy of maintaining ample reserves." It did not announce a new amount. The New York Fed\'s next monthly schedule — the current pause runs November 16 to December 11 — will show whether reserve-management purchases restart. A restart would put cash back into the system, which markets have historically liked.',
    },
    {
      type: "p",
      text: "**Tuesday, December 15: tax day and coupon settlement.** Corporate estimated taxes are due and a batch of Treasury notes and bonds settles the same day. Both pull cash out of the banking system. It is the first big mid-month test.",
    },
    {
      type: "p",
      text: "**Thursday, December 31: year-end.** Banks pull back from lending at year-end to tidy their balance sheets. Last New Year's Eve, the spread printed +22 basis points. A wider spike this year would be a clear risk-off tell.",
    },
    { type: "h2", text: "The bottom line" },
    {
      type: "p",
      text: "The Fed made money more expensive, and the dollar is testing a new high. The overnight funding market has not flinched — yet. Friday morning's SOFR print is the first look at whether that calm carries over to the new rates. Until then, the read is Neutral with a risk-off lean: watch the dollar's close, watch Friday's print, and keep an eye on December 15 and year-end.",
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
        "Primary sources: the Federal Reserve's [December 9 FOMC statement](" +
        FOMC +
        ") and [implementation note](" +
        IMPL +
        "); the [New York Fed SOFR page](" +
        NYFED +
        ") and repo operation results; bank reserves via [FRED WRESBAL](" +
        FRED_RESERVES +
        ") and the [H.4.1 release](" +
        H41 +
        "); the Treasury General Account from the [Daily Treasury Statement](" +
        DTS +
        "). Dollar index levels are from Yahoo Finance and are approximate.",
    },
  ],
};

export default article;
