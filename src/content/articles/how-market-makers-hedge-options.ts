import type { Article } from "@/content/types";

const article: Article = {
  slug: "how-market-makers-hedge-options",
  title: "Chop day or trend day? What options dealers have to do",
  dek: "Every time you buy a call, someone sells it to you. When enough of that hedging stacks up, it can steer SPY and QQQ.",
  metaDescription:
    "When options dealers hedge, SPY and QQQ can chop or trend. How gamma and dealer hedging work, and why GEX maps the regime, not the close.",
  date: "2026-12-06",
  publishedAt: "2026-12-06T12:00:00-05:00",
  section: "options",
  also: ["research", "equities", "markets"],
  kicker: "The Tail Wags the Dog · Episode 1",
  ogImage: "/og/home.png",
  ogAlt: "Chop day or trend day? Options dealers hedge, and that flow can calm SPY and QQQ or speed them up.",
  body: [
    {
      type: "lede",
      text: "Every time you buy a call, someone sells it to you. Usually that's a market maker, and they don't want to bet against you. They want to stay neutral. Staying neutral means buying and selling the actual stock all day. When enough of that hedging stacks up, it can steer the price.",
    },
    {
      type: "p",
      text: "I've watched days like this in SPY and QQQ for years. Some sessions the index fades every push and snaps back on every dip. Other sessions a modest move just keeps going, and it feels like the tape has a tailwind. I used to chalk both of those days up to mood. I started asking what the dealers on the other side of the options have to do next.",
    },
    { type: "h2", text: "The other side of your trade does not want the bet" },
    {
      type: "p",
      text: "When you buy a call, you are taking a view that the stock or ETF will move a certain way by a certain date. The firm that sold it to you usually does not want the opposite of that view sitting on their books. Their job is to stand in the middle. They take both sides of the flow and try to keep their own exposure as flat as they can.",
    },
    {
      type: "p",
      text: "Flat, here, means they try not to care whether the market goes up or down. The way they do that is with the underlying itself. If selling you that call leaves them exposed to a rally, they buy some of the stock, the ETF, or the futures that move with it. If the leftover risk leans the other way, they sell. That offset is the hedge.",
    },
    {
      type: "diagram",
      id: "hedge-loop",
      alt: "Three steps. You buy a call. The market maker sells it to you. Then they buy shares so a rally is not their bet.",
      caption: "The basic loop: your call, their sale, then a share hedge so they can stay neutral.",
    },
    {
      type: "p",
      text: "The same idea holds if you buy a put. Someone sold that too. They still want to stay neutral, and they still use the underlying to get there. The direction of any one hedge depends on the position. The habit is the same. Adjust as the price moves.",
    },
    {
      type: "p",
      text: "The catch is that the right size of the hedge does not stay still. As SPY or QQQ ticks around, the option's sensitivity to the underlying changes. Dealers have to adjust. Buy a little more. Sell a little more. All session long.",
    },
    {
      type: "diagram",
      id: "delta-dial",
      alt: "A dial from 0 to 1. Near 0 the share hedge is tiny. At 0.50 it is about half. At 1 it is almost the whole position.",
      caption: "Delta is the dial. It runs from 0 to 1, and the share hedge grows as it rises.",
    },
    {
      type: "diagram",
      id: "share-example",
      alt: "An example, not a real order. Delta 0.50 means buy about 50 shares. If delta rises to 0.70, buy about 20 more.",
      caption: "Example only. One call controls 100 shares, so delta 0.50 starts near 50 shares.",
    },
    {
      type: "p",
      text: "One word for how fast that sensitivity changes is gamma. Add up a rough estimate of that hedging pressure across the strikes and expirations that are open, and you get what traders call gamma exposure, or GEX. GEX is a map of how dealers may have to buy or sell if the price keeps moving.",
    },
    {
      type: "diagram",
      id: "gamma-stair",
      alt: "An example staircase. At prices 100, 101, 102, and 103 the share hedge steps from 40 to 55 to 72 to 90.",
      caption: "Example only. Gamma is why the hedge is a staircase, not one trade that sits still.",
    },
    {
      type: "p",
      text: "Dealer inventory is not published. The estimate is built from listed open interest and assumptions about who is holding what. Different maps can disagree. I treat GEX as context for the session's character, not as a call on where the market will close.",
    },
    { type: "h2", text: "How the hedge shows up in SPY and QQQ" },
    {
      type: "p",
      text: "You and I watch the candles on the ETF. Dealers often manage the risk of those options in the same ETFs, or in the futures that track the same indexes. That is the path from an options book to the thing on your chart. A change in the hedge becomes buying or selling in SPY or QQQ.",
    },
    {
      type: "p",
      text: "You will not see a label on the tape that says \"dealer hedge.\" You can still notice the character of the day. Does every rally get sold and every dip get bought? Or does a break keep going, as if something is chasing it?",
    },
    {
      type: "p",
      text: "Two sessions can carry similar headlines and still trade differently, because the hedging book is not the same.",
    },
    { type: "h2", text: "When dealers lean against the move" },
    { type: "p", text: "On some days the hedge works like a shock absorber." },
    {
      type: "p",
      text: "If SPY rips, dealers in this setup tend to sell into the strength to stay neutral. If SPY dips, they tend to buy the weakness. Traders call this a positive-gamma regime, or long gamma for the dealers. Strength meets selling. Weakness meets buying.",
    },
    {
      type: "p",
      text: "The session can feel stuck. Rallies fade. Selloffs get bought. You get a chop day, or a day that keeps snapping back toward a level. I've sat through plenty of those. The headline is noisy, or even quiet, and the candles still will not follow through. It can feel like the market is being held in a groove. Often what you are watching is dealer hedges pushing back on the move.",
    },
    {
      type: "p",
      text: "Positive gamma does not lock the market in a range. It means the default pressure is to fade the move, not to help it. Price can still trend.",
    },
    { type: "h2", text: "When dealers chase the move" },
    { type: "p", text: "Other days the hedge works like a tailwind." },
    {
      type: "p",
      text: "If the price drops, dealers in this setup may have to sell more to stay neutral. If the price rips, they may have to buy more. That is a negative-gamma regime, or short gamma for the dealers. The hedge chases the move instead of fading it. A modest break can keep going. A squeeze can run farther than the headline seems to justify. Those are the trend days that feel like they have help.",
    },
    {
      type: "p",
      text: "That's why I call this series The Tail Wags the Dog. The options book is the tail. The stock or ETF is the dog. When hedging flow is heavy enough relative to what else is trading, the tail can start to steer.",
    },
    {
      type: "p",
      text: "Picture a morning where SPY pushes higher in the first hour. In a positive-gamma setup, I'd watch for the rally to stall or fade. The hedge may be selling into strength. In a negative-gamma setup, I'd be more alert to follow-through. The hedge may have to buy as price rises. Same open. Same first hour. Different default from the options book.",
    },
    {
      type: "p",
      text: "Negative gamma does not promise a trend day. It means if a move gets going, dealer hedging is more likely to add to it than to fade it. It also does not tell you which way the first move will go.",
    },
    {
      type: "diagram",
      id: "gamma-signs",
      alt: "Long gamma: price up, they sell, and price down, they buy. Short gamma: price up, they buy more, and price down, they sell more. A tendency, not a promise.",
      caption: "Long gamma pushes back on the move. Short gamma can add to it. Neither one is a guarantee.",
    },
    { type: "h2", text: "A tendency, not a law" },
    {
      type: "p",
      text: "News can overwhelm a hedge book. So can a large cash equity order, a fund rebalance, or a sudden burst of new options buying. A positive-gamma map can still produce a runaway session. A negative-gamma map can still produce a quiet grind. I start with a bias for the day's character, then I watch whether price is actually behaving that way.",
    },
    {
      type: "p",
      text: "The map itself can change during the session. Options expire. Traders open and close positions. Price moving from one cluster of strikes to another can change how dealers have to hedge. Morning and afternoon are not always the same book.",
    },
    {
      type: "diagram",
      id: "level-ladder",
      alt: "A price ladder. Call wall overhead, where dealers often sell a rip. Gamma flip in the middle. Put wall underneath, where dealers often buy a dip. Arrows show a usual lean, not a forecast.",
      caption: "Illustrative. Dealers often sell a rip at the call wall and buy a dip at the put wall. The gamma flip is where the hedge changes job.",
    },
    {
      type: "p",
      text: "Before the open I look at whether the map is leaning positive or negative, then I ask a simple question. If we get a push, should I expect it to fade, or should I be ready for it to run? I still need a reason for the first push. The map does not supply that. It only tells me something about how the book may behave if the push arrives.",
    },
    {
      type: "p",
      text: "Later in this series I will go further into how I read that map. I'll cover what I watch as price moves through heavier areas of options activity, and how I use this as context rather than as a signal. This episode is the mechanism. Why dealers hedge, how that hedge can move SPY and QQQ, and why one day chops while the next one runs.",
    },
    { type: "h2", text: "FAQ" },
    { type: "h3", text: "What is gamma, in one sentence?" },
    {
      type: "p",
      text: "Gamma is how fast an option's sensitivity to the stock changes as the price moves. That's why dealers have to keep resizing their hedges.",
    },
    { type: "h3", text: "What is GEX?" },
    {
      type: "p",
      text: "GEX, or gamma exposure, is an estimate of that hedging pressure across open options. Traders use it as a map of whether dealers may fade moves or chase them.",
    },
    { type: "h3", text: "If the map says positive gamma, should I fade every move?" },
    {
      type: "p",
      text: "No. Positive gamma describes a tendency for dealer hedges to lean against the move. It is not a trade by itself. News and other flow can still push price through that pressure.",
    },
    { type: "h3", text: "If the map says negative gamma, should I chase?" },
    {
      type: "p",
      text: "No. Negative gamma describes a tendency for dealer hedges to add to a move once it starts. It does not tell you the direction of the first move, and it does not guarantee a trend.",
    },
    { type: "h2", text: "Learn the map in four short lessons" },
    {
      type: "p",
      text: "If you want the same ideas in smaller steps, I put together a free 4-lesson [GEX 101 course](/learn/gex-101/) and an [intraday gamma migration](/articles/intraday-gamma-migration/) lesson. They lead into the [GEX Replay Trainer](/tools/gex-trainer/), where you can watch how a map and a session fit together without putting money on the line.",
    },
    {
      type: "p",
      text: "The desk explainers next to this episode: [What is gamma exposure?](/articles/what-is-gamma-exposure/), [positive versus negative gamma](/articles/positive-vs-negative-gamma/), and [the gamma flip](/articles/gamma-flip/).",
    },
    {
      type: "p",
      text: "Not financial advice. This is education and research, not a recommendation to buy or sell anything.",
    },
  ],
};

export default article;
