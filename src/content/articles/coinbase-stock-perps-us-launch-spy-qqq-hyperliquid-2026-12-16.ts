import type { Article } from "@/content/types";

const article: Article = {
  "slug": "coinbase-stock-perps-us-launch-spy-qqq-hyperliquid-2026-12-16",
  "title": "Can US Traders Trade Stock Perps Now? Coinbase Lists 57 SPY, QQQ and Single-Stock Perpetuals",
  "titleTag": "Can US Traders Trade Stock Perps Now? Coinbase Lists 57",
  "schemaHeadline": "Can US Traders Trade Stock Perps Now? Coinbase Lists 57 SPY, QQQ and Single-Stock Perpetuals",
  "dek": "Coinbase listed 57 stock and ETF perps, including SPY and QQQ, for US traders. It is not the first: Kalshi and Kraken got there earlier. What the contracts are, why Hyperliquid was off limits to US persons, and whether stock perps change how the underlying stocks trade.",
  "metaDescription": "Can US traders trade stock perps now? Coinbase listed 57 SPY, QQQ and single-stock perps. Kalshi and Kraken came first. What it means for stock liquidity.",
  "date": "2026-12-16",
  "section": "markets",
  "also": [
    "crypto",
    "macro"
  ],
  "kicker": "Markets",
  "asOf": "SPY, QQQ and NVDA quotes from Robinhood as of 3:25 PM ET Dec. 16, 2026 (TradingView was unavailable). Kalshi SPY perp page and Coinbase Derivatives market data read Wednesday afternoon, Dec. 16, 2026",
  "displayTime": "Dec 16, 2026 · 3:30 PM ET",
  "publishedAt": "2026-12-16T15:30:00-05:00",
  "ogImage": "/og/coinbase-stock-perps-us-launch-spy-qqq-hyperliquid-2026-12-16-og.png",
  "ogAlt": "CosAnalyst card: Stock perps reach US traders. Coinbase is not first. A cream editorial card with an open paper-cut gate and an older closed gate beside it, and chips reading 57 US STOCK + ETF PERPS and KALSHI + KRAKEN ALREADY LIVE.",
  "body": [
    {
      "type": "figure",
      "src": "/og/coinbase-stock-perps-us-launch-spy-qqq-hyperliquid-2026-12-16.png",
      "alt": "CosAnalyst card: Stock perps reach US traders. Coinbase is not first. A cream editorial card with an open paper-cut gate and an older closed gate beside it, and chips reading 57 US STOCK + ETF PERPS and KALSHI + KRAKEN ALREADY LIVE.",
      "caption": "Coinbase listed 57 stock and ETF perps for US traders on Dec. 15, 2026, after Kalshi (Nov. 5) and Kraken (Dec. 4) had already launched US stock perps. Illustration, not data. BOOK FACT · NOT A TICKET"
    },
    {
      "type": "stats",
      "items": [
        {
          "label": "Coinbase stock and ETF perps",
          "value": "57",
          "note": "55 stocks plus SPY and QQQ, announced Dec. 15, 2026 (Coinbase; The Block; CNBC)"
        },
        {
          "label": "Trading hours",
          "value": "24/5",
          "note": "Sunday 8 PM ET to Friday 5 PM ET (Coinbase Derivatives notice 26-39)"
        },
        {
          "label": "Max leverage on Coinbase",
          "value": "About 6.6x",
          "note": "15.05% minimum margin (Bankless, from exchange rules)"
        },
        {
          "label": "Kalshi SPY perp, 24h volume",
          "value": "About $8.5M",
          "note": "Kalshi SPY perp page, Wednesday afternoon, Dec. 16, 2026"
        }
      ]
    },
    {
      "type": "lede",
      "text": "Short answer: Yes. As of this week, US traders can trade perpetual futures on stocks and ETFs on a regulated US exchange, and on Tuesday, Dec. 15, Coinbase became the best-known name yet to offer them, with 57 contracts that include SPY and QQQ. But Coinbase is not the first: Kalshi has listed US stock perps since Nov. 5 and Kraken since early December, so the real story is less \"the door just opened\" and more \"the biggest crowd just walked in.\""
    },
    {
      "type": "p",
      "text": "For years, the stock perp was an offshore product. Traders who wanted a never-expiring, leveraged bet on Nvidia at 2 a.m. went to crypto venues such as Hyperliquid, which the US customer was not supposed to touch. This autumn the CFTC cleared a US path, and three US platforms have used it in six weeks. Coinbase's launch matters because of who it is, not because of what it invented."
    },
    {
      "type": "p",
      "text": "It also raises a question worth taking seriously: does a new, leveraged, nearly around-the-clock way to bet on the biggest US stocks change how those stocks themselves trade? The honest answer today is \"maybe a little, eventually, and nobody has the data yet.\" We walk through the evidence below, including the part where the popular claim that perps simply add liquidity to the stock does not hold up this early."
    },
    {
      "type": "h2",
      "text": "What did Coinbase actually launch?"
    },
    {
      "type": "p",
      "text": "Coinbase announced on Dec. 15 that it listed 57 perpetual futures on large US-listed stocks and ETFs on Coinbase Derivatives, its regulated US exchange. The Block counts them as 55 stocks plus two ETFs, SPY and QQQ. The list includes Nvidia, Tesla, Apple, JPMorgan, Visa, SpaceX and Palantir. Coinbase says it will add more in the coming months."
    },
    {
      "type": "p",
      "text": "The mechanics, from Coinbase's blog post and its exchange notice:"
    },
    {
      "type": "table",
      "columns": [
        "Feature",
        "What Coinbase says"
      ],
      "rows": [
        [
          "Contracts",
          "57 perpetual futures, cash-settled in US dollars"
        ],
        [
          "Hours",
          "24 hours a day, five days a week: Sunday 8 PM ET to Friday 5 PM ET"
        ],
        [
          "Expiry",
          "None. A far-future reference date exists only for systems that need one, and no final settlement is scheduled"
        ],
        [
          "Contract size",
          "One contract is 1% of the underlying price. At a $225 stock, a contract is worth $2.25"
        ],
        [
          "Funding",
          "A rate is calculated every hour (smoothed and capped at plus or minus 0.10% per hour). It is paid through a cash adjustment at the midday and end-of-day margin runs, so twice a day"
        ],
        [
          "Margin",
          "Bankless reports a 15.05% exchange minimum, which works out to about 6.6x at the maximum. Coinbase Advanced reportedly asks 18.75% on Nvidia, about 5.3x"
        ],
        [
          "Halts",
          "A perp halts when its underlying stock is halted, including limit-up limit-down pauses"
        ],
        [
          "How to access",
          "Through futures commission merchants (FCMs) connected to Coinbase Derivatives, not by tapping buy in the regular Coinbase app"
        ]
      ]
    },
    {
      "type": "p",
      "text": "A quick sanity check on size: SPY traded at about $697.82 at 3:25 PM ET on Wednesday, Dec. 16 (Robinhood quote; TradingView was unavailable), so one SPY perp contract is worth roughly $6.98 of notional exposure. That is the \"about $7\" figure traders are quoting."
    },
    {
      "type": "p",
      "text": "One timing note. Coinbase published its announcement on Tuesday, but its own exchange notice lists the launch for the Dec. 14 trade date (Sunday evening Central time), subject to CFTC and SEC review, and Bankless reported trading was slated to begin Monday. Call it a Monday-to-Tuesday launch, not a single-day event."
    },
    {
      "type": "h2",
      "text": "Were US traders really locked out before?"
    },
    {
      "type": "p",
      "text": "Mostly, yes, but the accurate version is about rules, not a technical impossibility."
    },
    {
      "type": "p",
      "text": "**Hyperliquid.** Its published Terms of Use (last updated June 15, 2026) say the interface is not available to \"Restricted Persons,\" and define them to include persons or entities who reside in, are located in, are incorporated in, or have a registered office in the United States. The site also shows a restricted-jurisdiction notice for blocked locations. The stock perps most people mean live on Hyperliquid's HIP-3 markets, run by an outside deployer called trade[XYZ]. Its own terms (updated Sept. 6, 2026) also bar persons subject to US law. So the right word is not \"unavailable.\" The right words are \"off limits under the venue's terms and blocked by geography.\" People can try to get around blocks, and that is a terms violation with real account risk. Nothing in this article is a how-to."
    },
    {
      "type": "p",
      "text": "**Coinbase's own history.** Coinbase itself only began offering stock perps internationally, outside the US, in March 2026."
    },
    {
      "type": "p",
      "text": "**The US path opened Nov. 3.** The CFTC said perps on single stocks could trade on CFTC-registered exchanges, as security futures products, for the first time. We covered what that means in our explainer: [What Are Equity Perpetual Futures?](/articles/what-are-equity-perpetual-futures-stock-perps-cftc-approval-2026-11-03/)"
    },
    {
      "type": "p",
      "text": "**Who moved first.** Kalshi announced single-stock perps on Nov. 5 and said it was first in the US. Its help center now lists 103 stock and ETF perps, including SPY and QQQ, with maximum leverage of 4.96x on most names. Kraken launched stock perps on Dec. 4 for select clients and Dec. 7 for everyone, on 10 US stocks (no ETFs), with up to 6.5x leverage. CNBC's Coinbase story says plainly that \"Kraken and Kalshi also began offering perps to U.S. traders this year.\""
    },
    {
      "type": "table",
      "columns": [
        "Venue",
        "US access",
        "Stocks and ETFs",
        "Max leverage",
        "Hours"
      ],
      "rows": [
        [
          "Coinbase Derivatives",
          "Yes, via FCMs",
          "57",
          "About 6.6x at exchange minimum margin",
          "Sun 8 PM to Fri 5 PM ET"
        ],
        [
          "Kalshi",
          "Yes",
          "103",
          "About 4.96x on most names",
          "Closed Fri 5 PM to Sun 6 PM ET"
        ],
        [
          "Kraken Pro (Bitnomial exchange)",
          "Yes",
          "10",
          "6.5x",
          "Sun 8 PM to Fri 6 PM ET"
        ],
        [
          "Hyperliquid (trade[XYZ])",
          "Not for US persons under its terms",
          "139 stock, index and ETF perps (mid-Nov count)",
          "Up to 50x",
          "Around the clock, including weekends"
        ]
      ]
    },
    {
      "type": "p",
      "text": "One more correction to a common line: \"50 to 100x\" leverage. We could verify 50x on Hyperliquid's stock perps. We could not verify 100x for stocks, so we are not repeating it."
    },
    {
      "type": "h2",
      "text": "Why does Coinbase's launch still matter?"
    },
    {
      "type": "p",
      "text": "Three reasons."
    },
    {
      "type": "p",
      "text": "First, distribution. Coinbase has a large customer base that already knows perps from crypto. Kalshi had to teach a prediction-market audience a new product. Coinbase has a built-in audience that is already trading leverage and is now being pulled toward stocks."
    },
    {
      "type": "p",
      "text": "Second, the ETFs. SPY and QQQ are the two most-watched index products in the country. Kalshi lists them too, but Coinbase putting them next to its crypto perps is a direct move at the same overnight trader who watches bitcoin and the Nasdaq at once."
    },
    {
      "type": "p",
      "text": "Third, the signal. CNBC framed it as Coinbase's push to reduce dependence on crypto trading volume with an \"Everything Exchange.\" That is a business story as much as a market one."
    },
    {
      "type": "h2",
      "text": "Will stock perps change how the underlying stocks trade?"
    },
    {
      "type": "p",
      "text": "This is the question we think matters most, and it is where careful wording counts. The tempting claim is simple: more places to trade means more liquidity, which means the stock itself trades more. Here is what we can actually support."
    },
    {
      "type": "h3",
      "text": "What is known"
    },
    {
      "type": "list",
      "items": [
        "**A perp trade is not a stock trade.** The contracts are cash-settled. When someone buys a Nvidia perp, no Nvidia shares change hands and nothing prints on the stock tape. Perp volume and stock volume are separate numbers.",
        "**Perps are already moving first when the stock is closed.** On Sunday, Nov. 8, news broke about Nvidia's board reviewing CEO Jensen Huang while Nasdaq was closed. According to a 0xArchive data guide, the Nvidia perp fell about 3.7% over the weekend, and the first outside price on Sunday evening was 4.1% below Friday's close. The perp had done most of the repricing before the stock reopened.",
        "**The US venues track the offshore ones closely most of the time.** Dune research found Kalshi's prices completed 90% of the biggest five-minute move within 10 seconds of Hyperliquid, or earlier, in 10 of 12 news-driven moves. Across 57 moves of 3% or more in Kalshi single-stock perps since early November, it finished within a minute of Hyperliquid in 49.",
        "**But US books are thinner.** In the same research, $1 million of net buying moved Kalshi's prices two to three times more than Hyperliquid's. On the morning of Nov. 23, after Nvidia reinstated its CEO, only $1.9 million of Nvidia perps traded on Kalshi in the 15 minutes after the jump, compared with $284 million on Hyperliquid.",
        "**Today's US volumes are small next to the stock.** Kalshi's own SPY perp page showed about $8.5 million of 24-hour volume and $2.8 million of open interest on Wednesday afternoon, Dec. 16. Kalshi overall averaged about $2.03 billion a day across all its perps in December, and equities were about 38% of that since Nov. 1. Against that, Nvidia's cash shares alone had traded about 230 million shares by 3:25 PM ET on Wednesday, which is roughly $28 billion at the day's prices (Robinhood volume and price, volume times last price, so an estimate). Even the busiest offshore stock perp, Nvidia, traded $842 million in 24 hours on Nov. 13 per 0xArchive. These are different days, so treat the comparison as rough. The point stands: today stock perps are a small fraction of the money moving through the stocks.",
        "**We do not have Coinbase's stock perp volume.** Coinbase Derivatives showed about $1.12 billion of 24-hour volume across all its products at 3:00 PM ET on Wednesday, but did not break out stock perps. We have no early stock perp volume figure for Coinbase, so any claim about its size is a guess."
      ]
    },
    {
      "type": "h3",
      "text": "What is a reasonable expectation, not a fact"
    },
    {
      "type": "list",
      "items": [
        "**Market makers may hedge in the stock or in futures.** Someone has to take the other side of a perp order. A market maker who sells you a Nvidia perp is exposed if Nvidia rises, and the natural hedge is to buy Nvidia shares or stock futures. If enough perp flow arrives, some of it would show up as extra stock volume. But Dune notes that index perps can be hedged in CME futures, while a single stock \"offers little to hedge with\" before the open. For SPY and QQQ perps, that points to futures hedging, not to more trades in the ETF shares.",
        "**Arbitrage will tie the perp to the stock.** Funding payments and arbitrage traders are supposed to keep the perp close to the stock price. When the perp drifts, arbitrageurs buy the cheap side and sell the expensive side, which can mean trading the stock itself. Kalshi's equity perps turn over about 20 times their open interest a day, against 1.4 times on Hyperliquid. Dune says that pattern fits market makers and arbitrage desks recycling a small inventory. It cannot prove who is trading.",
        "**More overnight price discovery, not necessarily more stock volume.** On Hyperliquid's Nvidia perp, over Nov. 2 to 13, about 31.6% of volume came in the premarket and 14.0% overnight, with only 2.6% at the weekend (0xArchive). If Coinbase's 24/5 hours draw similar flow, expect more of the news to be priced before the 9:30 AM ET open. That could mean smaller opening gaps. It could also pull some after-hours stock trading into the perps instead of adding to it."
      ]
    },
    {
      "type": "h3",
      "text": "What is not known yet"
    },
    {
      "type": "list",
      "items": [
        "Whether Coinbase's early volume is large enough to matter. We could not find a published number.",
        "Whether market makers hedge mostly in cash stock, in futures, or in neither because they net customer flow against each other.",
        "Whether any of this raises or lowers spreads in the underlying stocks."
      ]
    },
    {
      "type": "h3",
      "text": "What the history says, and how little it settles"
    },
    {
      "type": "list",
      "items": [
        "**Crypto.** In bitcoin, perps became the largest venue by turnover. One independent analysis (SharpeEdge, which discloses AI assistance) found perpetuals made up 68.0% of notional turnover across the venues it studied in a common US window, versus 8.3% for spot. But it also found that no market owned price discovery all the time, and a separate study (QuantumFlow) found no consistent leader between Binance spot and perps at five minutes for BTC, ETH and SOL. Lesson: perps can dwarf spot in trading volume without simply making spot busier, and neither side reliably leads. Stocks are different, because the cash stock market is enormous and mature, so crypto is a loose guide at best.",
        "**Old single-stock futures.** US security futures launched on OneChicago in November 2002. In 2002 the exchange traded just 184,081 contracts of 100 shares each, and December's average day was 5,862 contracts across all its products. That is roughly 586,000 shares a day, a rounding error for the underlying stocks. A 2013 high-frequency study of single-stock futures in Greece (Phylaktis and Manalis) found that when futures traded, bid-ask spreads narrowed, but depth fell, and volatility and volume rose, so market quality did not simply improve. It is a different market and a different product, but it is the closest peer-reviewed evidence we found, and it is mixed."
      ]
    },
    {
      "type": "p",
      "text": "**Bottom line on the liquidity claim.** \"Perps add liquidity to the underlying stocks\" is a hypothesis, not a finding. The mechanism is plausible, since hedging and arbitrage can create stock and futures trades. But at current volumes it is too early to say the effect is big, and earlier evidence is mixed. The clearest, best-supported effect so far is different: stock perps are an extra place where news gets priced when the main market is closed."
    },
    {
      "type": "h2",
      "text": "What could go wrong?"
    },
    {
      "type": "list",
      "items": [
        "**Leverage.** At about 5x to 6.6x, a move of roughly 15% to 20% against you can wipe out your margin. Perps carry liquidation risk, and Kraken warns you can lose more than you deposit.",
        "**Thin books.** Early liquidity on US venues is not Binance or Hyperliquid liquidity. Overnight, Dune found the price impact on Kalshi's Nvidia contract roughly quadruples.",
        "**The lawsuit.** The Capital Markets Alliance, a group whose members include Cboe and Citadel Securities, sued the CFTC in November, arguing no-expiry contracts are security-based swaps under SEC authority. A federal judge denied a temporary restraining order on Nov. 3, but also said the group was likely to succeed on its claim that the CFTC exceeded its authority (The Block). The SEC has until Dec. 31 to ask for the rule changes to be set aside and require a separate review. Bankless reports Coinbase has also self-certified 107 dated \"perpetual-style\" versions expiring Dec. 19, 2036, as a backup, and says it has not decided to convert any.",
        "**Funding and gaps.** Funding accrues hourly and is settled twice a day. Gaps at the reopen can hurt, and the contracts halt whenever the underlying stock does."
      ]
    },
    {
      "type": "h2",
      "text": "What to watch next"
    },
    {
      "type": "list",
      "items": [
        "**Coinbase's first published volume and open interest** for SPY, QQQ and Nvidia perps.",
        "**Anthropic.** Bankless says Coinbase plans to list a perp tracking Anthropic on Thursday, Dec. 17, at 10 AM ET, pending CFTC and SEC sign-off. As of Wednesday afternoon we had found no confirmation from the exchange, so treat it as unconfirmed.",
        "**The SEC's Dec. 31 deadline** and any ruling in the Cboe and Citadel-backed case.",
        "**Opening gaps.** If perps are really pricing news before the bell, regular-session gaps in the big names could shrink. That is testable over a few weeks.",
        "**Kraken and Kalshi's reply.** Expect more listings and fee cuts. Kraken is already waiving commissions through March 4, 2027."
      ]
    },
    {
      "type": "h2",
      "text": "FAQ"
    },
    {
      "type": "p",
      "text": "**Is Coinbase the first US exchange with stock perps?** No. Kalshi listed US stock perps on Nov. 5, and Kraken followed on Dec. 4, according to each company. Coinbase is the largest crypto-native name to join."
    },
    {
      "type": "p",
      "text": "**Could US traders use Hyperliquid before this?** Its terms bar US persons, and it blocks restricted locations. Using it from the US would break its rules."
    },
    {
      "type": "p",
      "text": "**Do stock perps pay dividends?** Coinbase says ordinary cash dividends make no adjustment to positions or prices, and special dividends are adjusted, per its exchange notice. Kalshi has its own treatment, with regular dividends cash-settled starting Dec. 22."
    },
    {
      "type": "p",
      "text": "**How much leverage can you use?** On Coinbase, the exchange minimum margin of 15.05% caps it near 6.6x, and your broker may require more. Higher leverage is common offshore. Leverage multiplies losses as well as gains."
    },
    {
      "type": "p",
      "text": "**Can I trade them in the regular Coinbase app?** Coinbase says US access is through FCMs connected to Coinbase Derivatives. Check the exchange's FCM list before assuming your account can trade them."
    },
    {
      "type": "p",
      "text": "**Will perps change the price of the stock?** They can move the news earlier, because the contracts trade when the stock market is closed. Whether they add trading volume to the stocks themselves is not proven."
    },
    {
      "type": "h2",
      "text": "Where this likely goes from here"
    },
    {
      "type": "p",
      "text": "The most likely path is boring and important. US stock perps become another venue that prices news overnight, the three US platforms compete on fees and listings, and volume grows in steps rather than in one jump. The product is real, the demand is proven offshore, and Coinbase brings the audience."
    },
    {
      "type": "p",
      "text": "What is not settled is who gets to run it. A court has already said the challenge could succeed, and the SEC's Dec. 31 deadline is close. If the rule stands, expect more listings, more ETFs and a fight over market makers. If it does not, the dated versions Coinbase has already filed become the product."
    },
    {
      "type": "p",
      "text": "For the underlying stocks, the safest forecast is modest. Hedging and arbitrage can add some real trading in the shares and futures over time, and overnight pricing could change how the open looks. But the claim that perps are about to make Nvidia or SPY meaningfully more liquid has not been shown, and the early data does not support it."
    },
    {
      "type": "p",
      "text": "**Our question for you:** do stock perps make the market better by pricing news at 2 a.m. instead of waiting for the opening bell, or do they hand retail traders 6x leverage on products with thin books? Which side are you on, and why?"
    },
    {
      "type": "h2",
      "text": "Sources"
    },
    {
      "type": "list",
      "items": [
        "[Coinbase blog, Stock Perps Are Now Live in the US (Dec. 15, 2026)](https://www.coinbase.com/blog/stock-perps-are-now-live-in-the-us)",
        "[Coinbase Derivatives Market Notice 26-39](https://assets.ctfassets.net/k3n74unfin40/3hHvaXDpBYPl0tU9saI05D/14f5318561aac87c31ea1eda3eeeee92/CDE_Market_Notice_26-39_Single_Stock_Perpetual_Futures.pdf)",
        "[The Block, Coinbase brings stock perps to the US (Dec. 15, 2026)](https://www.theblock.co/news/business/2026-12-15-coinbase-stock-perps-the-us-57-listings-jpmorgan-visa-tesla-455631)",
        "[CNBC, Coinbase launches stock perpetual futures for U.S. customers (Dec. 15, 2026)](https://www.cnbc.com/2026/12/15/coinbase-us-stock-perpetual-futures.html)",
        "[Bankless, Coinbase Rolls Out Dozens of Stock Perps for US Traders (Dec. 15, 2026)](https://www.bankless.com/read/news/coinbase-rolls-out-dozens-of-stock-perps-for-us-traders)",
        "[Kalshi, Kalshi brings single stock perpetual futures to the U.S. (Nov. 5, 2026)](https://news.kalshi.com/p/kalshi-single-stock-perpetual-futures)",
        "[Kalshi Help Center, Stocks and ETFs](https://help.kalshi.com/en/articles/19008073-stocks-and-etfs)",
        "[Kraken blog, Stock perps are live on Kraken Pro (Dec. 4, 2026)](https://blog.kraken.com/product/kraken-derivatives-us/stock-perps-live-on-kraken-pro-trade-with-leverage-even-after-4pm)",
        "[Hyperliquid Terms of Use](https://app.hyperliquid.xyz/terms)",
        "[Trade[XYZ] Terms of Use](https://trade.xyz/terms)",
        "[CFTC, Statement on Equity Perpetual Futures (Nov. 3, 2026)](https://www.cftc.gov/PressRoom/SpeechesTestimony/seligstatement110326)",
        "[Dune, How Kalshi's US-regulated perps compare with offshore venues (Dec. 14, 2026)](https://dune.com/blog/kalshi-regulated-perps-vs-offshore-venues)",
        "[0xArchive, Hyperliquid Stock Perps guide (Nov. 14, 2026)](https://0xarchive.io/resources/market-data-guides/hyperliquid-stocks)",
        "[Phylaktis and Manalis (2013), Borsa Istanbul Review](https://ideas.repec.org/a/bor/bistre/v13y2013i4p79-92.html)",
        "[OneChicago 2002 volume release](https://mondovisione.com/media-and-resources/news/onechicago-reports-2002-volume-2011124/)"
      ]
    },
    {
      "type": "p",
      "text": "Want free index and BTC trade alerts? Join the CosAnalyst Telegram channel from the link in our site header. This article is research and commentary, not financial advice. Perpetual futures are leveraged and can lose more than the amount deposited. Past events do not guarantee future results. Follow @CosAnalyst on X and like the CosAnalyst Facebook Page for plain-English market notes."
    }
  ]
};

export default article;
