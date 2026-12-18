import type { Article } from "@/content/types";

const article: Article = {
  slug: "intraday-gamma-migration",
  title: "Intraday Gamma Migration",
  titleTag: "Intraday Gamma Migration | CosAnalyst",
  dek: "How the gamma that controls price moves from strike to strike during the day, why indexes can disagree about the biggest wall, and how to read it on normal 0DTE, monthly OPEX, and Friday weekly expiration days.",
  metaDescription:
    "A CosAnalyst lesson on intraday gamma migration: why an old giant wall loses its punch, how fresh gamma takes over, the December 18, 2026 case study, and how to practice it on the GEX Replay Trainer.",
  date: "2026-12-18",
  publishedAt: "2026-12-18T12:20:00-05:00",
  section: "options",
  also: ["research", "equities", "markets"],
  kicker: "GEX lesson",
  asOf: "Case study read Fri Dec 18, 2026, 9:20 AM PT",
  ogImage: "/og/intraday-gamma-migration.png",
  ogAlt:
    "Intraday gamma migration. The biggest wall is not always the strike steering price. CosAnalyst. BOOK FACT · NOT A TICKET",
  body: [
    {
      type: "figure",
      src: "/og/intraday-gamma-migration.png",
      alt: "Intraday gamma migration. The biggest wall is not always the strike steering price. CosAnalyst. BOOK FACT · NOT A TICKET",
      width: 1200,
      height: 630,
      caption: "Size on the map is not the same thing as control at the current price. · BOOK FACT · NOT A TICKET",
    },
    {
      type: "callout",
      text: "**The Tail Wags the Dog.** This lesson sits with that series. Start with [Episode 1: Chop day or trend day?](/articles/how-market-makers-hedge-options/), [what gamma exposure is](/articles/what-is-gamma-exposure/), [positive versus negative gamma](/articles/positive-vs-negative-gamma/), and [the gamma flip](/articles/gamma-flip/). The short course is [GEX 101](/learn/gex-101/). Then practice on the [GEX Replay Trainer](/tools/gex-trainer/).",
    },
    {
      type: "lede",
      text: "Gamma tells you where dealers have to hedge. When dealers are long gamma, they sell into rallies and buy dips, which slows price down and pulls it toward the strikes where their gamma is heaviest. Those heavy strikes are the walls on the GEX map, labeled C1, C2 and so on, with a weight from 0 to 100.",
    },
    {
      type: "p",
      text: "On this page:",
    },
    {
      type: "list",
      items: [
        "[The big idea](#idea)",
        "[Why an old giant wall loses its punch](#old-wall)",
        "[How fresh gamma takes over](#fresh)",
        "[Reading cross-index splits and the 1-hour change](#splits)",
        "[Case study: Friday, December 18, 2026](#case)",
        "[Three-day-type playbook](#playbook)",
        "[Distance and wall strength together](#distance)",
        "[Butterfly and pin management rules](#management)",
        "[Self-check scenarios](#selfcheck)",
        "[Key takeaways](#takeaways)",
      ],
    },
    {
      type: "h2",
      id: "idea",
      text: "The big idea",
    },
    {
      type: "p",
      text: "Intraday gamma migration is the simple fact that the heaviest hedging does not stay in one place all day. As price moves and new options trade, gamma builds at strikes close to the new price and fades at strikes price has left behind. The strike with the biggest bar is not always the strike steering the tape right now.",
    },
    {
      type: "callout",
      text: "**The one habit to build.** Before you trust a wall, ask two questions: how far is it from price compared with the move still expected today, and is its weight growing or shrinking over the last hour?",
    },
    {
      type: "h2",
      id: "old-wall",
      text: "Why an old giant wall loses its punch",
    },
    {
      type: "p",
      text: "Imagine a huge call wall built early in the morning. Price then rips 150 to 250 points above it, as NQ did on December 18. Those calls are now deep in the money. A deep in-the-money option moves almost dollar for dollar with the underlying, so its delta is close to 1.",
    },
    {
      type: "p",
      text: "Gamma measures how fast delta changes. Once delta is pinned near 1, it barely changes when price moves a little, so gamma at that strike is small right where price is now. Dealers already adjusted their hedges on the way up. The bar on the map can still be the tallest, because it reflects the size of the position, but its live hedging force at today's price is mostly gone.",
    },
    {
      type: "list",
      items: [
        "A wall left more than about twice the remaining expected move behind price is usually an old wall, not today's magnet.",
        "It can still matter later: if price falls back into its range, it becomes a real floor or magnet again.",
        "Until then, treat it as history sitting behind the market.",
      ],
    },
    {
      type: "h2",
      id: "fresh",
      text: "How fresh gamma takes over",
    },
    {
      type: "list",
      ordered: true,
      items: [
        "**Price trends away from the morning walls.** The early strikes drift out of the money or deep into the money, and their gamma near spot shrinks.",
        "**New trading clusters near the new price.** Traders buy and sell options at strikes around where price is now, and dealers hedge those new positions.",
        "**Nearby strikes gain weight.** On the map, these strikes show a positive 1-hour change, or appear as new.",
        "**The active cluster takes control.** The strikes around spot now do most of the hedging, so they set the support, resistance and pin behavior for the rest of the day.",
      ],
    },
    {
      type: "h2",
      id: "splits",
      text: "Reading cross-index splits and the 1-hour change",
    },
    {
      type: "p",
      text: "On a big trend day you may see SPX put its biggest wall above price while SPY puts its biggest wall below, or QQQ point up while NDX points down. That is not necessarily a bad feed. Three things cause it:",
    },
    {
      type: "list",
      ordered: true,
      items: [
        "**Separate options chains.** SPX, SPY, QQQ and NDX are different markets with different traders and different positions. NQ borrows the NDX levels, scaled to futures prices.",
        "**Different round-number stacks.** Each chain piles open interest on its own round numbers, such as $5 and $10 strikes on the ETFs. On monthly expiration those stacks are especially large.",
        "**Migrating intraday flow.** As price runs, fresh gamma builds near the new price at different speeds on each chain, so one chain's old wall can keep the C1 tag while another has already handed it to a fresh strike.",
      ],
    },
    {
      type: "p",
      text: "The 1-hour change, shown as vs_1h, is the tiebreaker. A large negative number means a wall is fading. A large positive number, or new, means gamma is building there. When the biggest bar and the fastest-growing bars disagree, the growing bars near price usually tell you where control is moving.",
    },
    {
      type: "h2",
      id: "case",
      text: "Case study: Friday, December 18, 2026",
    },
    {
      type: "p",
      text: "Monthly OPEX day. Readings from the Cos GEX map at 9:20 AM PT, as reviewed that morning.",
    },
    {
      type: "table",
      columns: ["Market", "Price", "Biggest wall", "What was migrating"],
      rows: [
        ["QQQ", "676.32", "680 (C1 100), overhead", "670 faded -63.6 in one hour; 680 took over overhead"],
        [
          "NDX / NQ",
          "27,776 / 28,064",
          "27,550 (NQ 27,830), C1 100, from the 6:30 AM PT open",
          "Fresh overhead gamma at 27,800 (+27.0 in 1h) and 27,875 (+26.4 in 1h)",
        ],
        ["SPY", "727.95", "725 (C1 100), below", "728 surged +41.2 in 1h to 92.2, close to overtaking 725"],
        ["SPX", "7,312.24", "7,325 (C1 100), above", "7,325 held the top spot all morning"],
      ],
      caption: "Cos GEX map at 9:20 AM PT on Friday, December 18, 2026. Weights are the map's 0 to 100 scale.",
      stack: true,
    },
    {
      type: "h3",
      text: "Fresh walls building near price, 1-hour weight change",
    },
    {
      type: "bars",
      label: "One-hour weight gains on fresh walls at 9:20 AM PT, December 18, 2026",
      caption: "One-hour weight change on the strikes that were building near price. Longer bar means a larger gain.",
      items: [
        { label: "NDX 27,800", value: 27.0, display: "+27.0" },
        { label: "NDX 27,875", value: 26.4, display: "+26.4" },
        { label: "SPY 728", value: 41.2, display: "+41.2" },
      ],
    },
    {
      type: "p",
      text: "Put together, the picture agrees more than it first looks. QQQ's gamma moved up from 670 to 680. NDX kept its old 27,550 wall as C1, but the growth was overhead at 27,800 and 27,875. SPY kept 725 as C1, but 728 was racing up underneath SPX's 7,325 wall. The fresh gamma on every chain was migrating up with price.",
    },
    {
      type: "p",
      text: "On NQ, the C1 at about 27,835 sat roughly 230 points below the 28,064 price, more than twice the roughly 111-point expected move left. That is the deep in-the-money case from the first lesson: a big bar, but little live punch at spot.",
    },
    {
      type: "cta",
      href: "/tools/gex-trainer/",
      label: "Open the GEX Replay Trainer",
      text: "The map in this case study is a still picture. On the GEX Replay Trainer you can pause a real session at the walls and watch which strikes price actually respects.",
    },
    {
      type: "h2",
      id: "playbook",
      text: "Three-day-type playbook",
    },
    {
      type: "table",
      columns: ["", "Normal 0DTE (Mon-Thu)", "Monthly OPEX (3rd Fri)", "EOW weekly (other Fri)"],
      rows: [
        ["Main expirations", "PM-settled same-day chains", "AM-settled monthlies, then PM-settled chains", "PM-settled weeklies plus 0DTE"],
        ["Morning", "Walls set near the open, then migrate with price", "Monthlies settle at 6:30 AM PT; shakeouts and re-hedging", "No AM-settlement shakeout"],
        ["Midday", "Long-gamma compression, tighter range", "Legacy round-number walls can keep C1 behind price", "Weekly and 0DTE gamma stack on shared strikes"],
        ["Into the close", "Power-hour pin pull to nearby shelf", "PM-settled walls that migrated with price lead", "Heavier late-day pin, also from mega-cap weeklies"],
        ["What to watch", "1-hour change near spot", "Old wall vs fresh walls near spot", "Whether weekly round strikes line up with 0DTE walls"],
      ],
      stack: true,
    },
    {
      type: "daybook",
      label: "Day type",
      options: [
        {
          id: "normal",
          label: "Normal 0DTE",
          title: "Normal 0DTE days (Monday to Thursday)",
          points: [
            "The options that expire today are PM-settled on SPX, NDX, SPY and QQQ, so the whole day's gamma stays live right into the 1:00 PM PT (4:00 PM ET) close.",
            "When price trends, watch gamma migrate with it: walls near the old price fade in weight (negative vs_1h) while new strikes near the new price grow (positive or new vs_1h).",
            "Midday, when dealers are long gamma, their hedging tends to absorb pushes in both directions, so the tape compresses into a tighter range and migration slows.",
            "Into power hour, the shrinking time left makes same-day gamma heavier around the biggest nearby strikes, which is when the pin pull toward the active shelf is strongest.",
            "Teaching line: on a normal day, trust the strikes that are building near spot, and let the 1-hour change tell you which way the gamma is moving.",
          ],
        },
        {
          id: "opex",
          label: "Monthly OPEX",
          title: "Monthly OPEX days (the third Friday)",
          points: [
            "Standard monthly SPX and NDX options are AM-settled: they settle off the opening prices at 6:30 AM PT (9:30 AM ET), so that big block of gamma disappears at the open. The re-hedging that follows is why OPEX mornings often shake out or whip around.",
            "After the open, the PM-settled chains (SPXW, NDXP, SPY and QQQ) take over and carry the day into the 1:00 PM PT (4:00 PM ET) close.",
            "Monthly open interest piles up on round numbers ($5 and $10 strikes on SPY and QQQ, 50- and 100-point strikes on the indexes). Those legacy walls can keep the C1(100) tag long after price has moved away.",
            "Meanwhile fresh PM-settled gamma builds at strikes near the new price. That is exactly the split seen on Friday, December 18, 2026: NDX 27,550 still C1(100) far below, while NDX 27,800 and 27,875 surged overhead.",
            "Teaching line: on OPEX, separate the old round-number wall from the fresh walls building near spot, and judge control by distance plus the 1-hour change.",
          ],
        },
        {
          id: "eow",
          label: "EOW weekly",
          title: "EOW expiration days (non-monthly Friday weeklies)",
          points: [
            "There is no AM-settlement shakeout, because the weekly expirations settle PM at the close.",
            "The weekly contracts and the same-day 0DTE contracts expire together, so their gamma stacks on the same strikes.",
            "The stack is not only on the indexes and ETFs. Mega-cap single stocks such as AAPL, NVDA, TSLA, MSFT and GOOGL also have weekly expirations, and their hedging feeds back into the indexes.",
            "The result is heavier late-day pin gravity than a typical Monday to Thursday 0DTE session, often around the big round strikes where the weekly open interest sits.",
            "Teaching line: on a Friday weekly, give the late-day pin more respect, and check whether the weekly round strikes line up with the 0DTE walls near spot.",
          ],
        },
      ],
    },
    {
      type: "h2",
      id: "distance",
      text: "Distance and wall strength together",
    },
    {
      type: "p",
      text: "Close Pin Probs ranks the strikes where price is most likely to settle. It works in two steps. First, distance: it centers an expected-move curve on the current price and scores each strike by the chance of closing within a small band of it. Strikes near price start far ahead. Second, wall strength: it multiplies each strike's starting odds by a magnet boost based on its weight.",
    },
    {
      type: "table",
      columns: ["Call wall weight", "Boost in positive GEX", "Multiplier"],
      rows: [
        ["100", "+45%", "1.45x"],
        ["45", "+20%", "1.20x"],
        ["25", "+11%", "1.11x"],
      ],
      caption: "Magnet boost applied to a strike's distance-based close odds when the book is in positive GEX.",
    },
    {
      type: "p",
      text: "This is why the biggest wall is not always number one. At 9:15 AM PT on December 18, SPX 7,325 was the C1(100) wall and got the full 1.45x boost, yet it ranked third at 19.2%. It sat about 14 points away. SPX 7,315 led at 22.0% from only 4.3 points away, and 7,305 was second at 19.8% from 5.7 points away. Distance outweighed the bigger wall. If price moves a few points closer to 7,325, the boost can lift it to first.",
    },
    {
      type: "h2",
      id: "management",
      text: "Butterfly and pin management rules",
    },
    {
      type: "p",
      text: "These rules use a 7,305/7,325/7,345 call fly only as an illustrative teaching example. It is not a live position, and it is not a record of anyone's results.",
    },
    {
      type: "h3",
      text: "1. Find the active shelf, the line in the sand",
    },
    {
      type: "p",
      text: "Look for the heavy strikes building near price, not the old wall far away. On December 18 that shelf was SPY 727 to 728, about SPX 7,304 to 7,314. In the teaching example, that shelf sits right at the lower wing of a 7,305/7,325/7,345 fly.",
    },
    {
      type: "h3",
      text: "2. Hold while the shelf holds",
    },
    {
      type: "p",
      text: "If price stays above the active support shelf and the fresh walls near the center keep their weight, the fly is still in its pocket. A fading lower wall is not a reason to roll by itself.",
    },
    {
      type: "h3",
      text: "3. Roll or trim only on a clean break",
    },
    {
      type: "p",
      text: "If price loses the shelf cleanly, the old wall below can become the pull again. Then compare the cost of rolling, including slippage and fees, with what the new center would pay.",
    },
    {
      type: "h3",
      text: "4. Watch overshoot risk from a companion index",
    },
    {
      type: "p",
      text: "If a companion market has its magnet further away in percentage terms, such as QQQ 680 at +0.63% while SPX 7,325 was +0.18% away, a push toward that magnet can carry the index past the center of the fly toward the upper wing.",
    },
    {
      type: "h3",
      text: "5. Match the rule to the day type",
    },
    {
      type: "p",
      text: "Respect late pins more on Friday weeklies, expect morning shakeouts on OPEX, and lean on the 1-hour change on normal 0DTE days.",
    },
    {
      type: "h2",
      id: "selfcheck",
      text: "Self-check scenarios",
    },
    {
      type: "p",
      text: "Read each setup, make your call, then reveal the desk read and compare. The fly in scenario 3 is an illustrative teaching example, not a live position.",
    },
    {
      type: "checks",
      items: [
        {
          day: "Normal 0DTE, Tuesday",
          setup:
            "SPX is at 6,015. C1(100) is 6,000, and it shows -22 in the last hour. C2 at 6,020 shows +18, and C3 at 6,025 shows +9. Spot is well above the gamma flip.",
          question: "Which strikes are in control now, and where would you center a fly for the close?",
          answer:
            "The fresh gamma is at 6,020 and 6,025, both building, while 6,000 is fading. In positive GEX and midday, look for a tight range between 6,020 and 6,025, with 6,020 as the nearer shelf. A fly centered at 6,020 fits better than one centered at 6,000.",
        },
        {
          day: "Monthly OPEX, third Friday",
          setup:
            "NQ is at 28,064. C1(100) is 27,835, about 230 points below spot. The expected move left for the day is about 111 points. C2 at 28,090 and C3 at 28,165 are both growing over the last hour.",
          question: "Is 27,835 the magnet for today's close?",
          answer:
            "Probably not for now. 27,835 is more than twice the remaining expected move away, so its calls are deep in the money and mostly hedged already. It only becomes a live pull if NQ drops back toward it. The active gamma is the cluster at 28,090 to 28,165, so read those strikes as the ones in control.",
        },
        {
          day: "OPEX cross-index split",
          setup:
            "SPX is at 7,312 with C1(100) at 7,325. SPY is at 727.95, with C1(100) at 725 but C2 at 728 surging +41.2 in the hour to 92.2. For this exercise, use an illustrative 7,305/7,325/7,345 call fly. It is a teaching example only.",
          question: "Does SPY's C1 at 725 mean that illustrative fly is centered on the wrong strike?",
          answer:
            "Not by itself. SPY 725 is the old round-number wall, and SPY 728 is the fresh gamma building right at price, which lines up with SPX 7,325. The line in the sand in this example is SPY 727 (about SPX 7,305, the lower wing). The example holds while SPY stays above 727. If SPY loses 727 cleanly, 725 opens up below, and rolling or trimming becomes worth considering.",
        },
        {
          day: "EOW weekly, non-monthly Friday",
          setup:
            "It is 11:30 AM PT on a Friday weekly expiration. QQQ is at 604.80. The 605 strike is C1(100) on the 0DTE map, and the weekly contracts also carry heavy open interest at 605. There was no opening shakeout today.",
          question: "How should you treat the last 90 minutes compared with a Wednesday?",
          answer:
            "Give the pin more weight than on a midweek 0DTE day. The weekly and 0DTE gamma stack together at 605, and the mega-cap weekly expirations add to it. Expect stronger pull toward 605 into the close, and be careful fading it late unless price clearly breaks away from the shelf.",
        },
      ],
    },
    {
      type: "h2",
      id: "takeaways",
      text: "Key takeaways",
    },
    {
      type: "list",
      items: [
        "The biggest bar shows size, not always current control.",
        "A wall left far behind price is deep in the money, already hedged, and mostly spent until price comes back.",
        "Fresh gamma building near spot takes over; the 1-hour change shows where.",
        "Cross-index disagreements on big trend days are usually different chains, different round numbers and different migration speeds.",
        "OPEX leaves legacy walls behind; Friday weeklies stack gamma for heavier late pins; normal 0DTE days migrate cleanly.",
        "Close Pin Probs balances distance against wall strength, so manage flies off the active shelf and watch for overshoot.",
      ],
    },
    {
      type: "cta",
      href: "/tools/gex-trainer/",
      label: "Practice on the GEX Replay Trainer",
      text: "Take the habit onto a tape. Open the GEX Replay Trainer, pick a session, and ask the two questions at every wall: how far is it from price, and is its weight growing or shrinking?",
    },
    {
      type: "p",
      text: "Keep going: [GEX 101](/learn/gex-101/) for the four short lessons, [what gamma exposure is](/articles/what-is-gamma-exposure/) for the map, and [positive versus negative gamma](/articles/positive-vs-negative-gamma/) for the sign.",
    },
    {
      type: "callout",
      text: "Research, not advice. Book fact, not a ticket. This lesson describes how a hedge map is often read. It does not promise a win, a direction, or a filled order. The 7,305/7,325/7,345 fly is an illustration for the lesson. It is not a position.",
    },
  ],
};

export default article;
