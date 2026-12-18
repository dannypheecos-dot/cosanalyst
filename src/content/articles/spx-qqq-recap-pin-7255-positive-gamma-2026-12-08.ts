import type { Article } from "@/content/types";

// DRAFT. Not published. PNG: copy 2026-12-08-spx-qqq-recap.png to public/og/spx-qqq-recap-pin-7255-positive-gamma-2026-12-08.png when approved.
const article: Article = {
  "slug": "spx-qqq-recap-pin-7255-positive-gamma-2026-12-08",
  "title": "SPX and QQQ recap, Dec 8: a failed spike, a V, and a pin at 7255",
  "dek": "SPX gapped up, ran through the prior-day and overnight highs, and reversed in minutes. By 11 AM PT it was pinned under 7265 and closed at 7257.08. Here is how the levels read.",
  "date": "2026-12-08",
  "section": "markets",
  "also": [
    "options",
    "equities"
  ],
  "kicker": "daily recap",
  "asOf": "Tue Dec 8, 2026, 1:05 PM PT (cash close)",
  "ogImage": "/og/spx-qqq-recap-pin-7255-positive-gamma-2026-12-08.png",
  "ogAlt": "SPX and QQQ 5-minute recap for Tue Dec 8, 2026 with gamma flip, call wall and prior-day levels. RESEARCH · NOT A TICKET",
  "body": [
    {
      "type": "figure",
      "src": "/og/spx-qqq-recap-pin-7255-positive-gamma-2026-12-08.png",
      "alt": "SPX and QQQ 5-minute charts for Tuesday Dec 8, 2026 with prior-day high and low, overnight high and low, the gamma flip and the call wall marked. SPX closed 7257.08.",
      "caption": "SPX (top) and QQQ (bottom), 5-minute bars, Pacific time. Gamma levels drawn from the first logged map read at 10:20 AM PT. Research, not advice."
    },
    {
      "type": "callout",
      "text": "As of Tue Dec 8, 2026, 1:05 PM PT, after the cash close. Prices are regular-session 5-minute bars. Gamma levels are the Cos map's estimate, stamped at the times shown. RESEARCH · NOT A TICKET · NOT ADVICE"
    },
    {
      "type": "lede",
      "text": "SPX opened with a 13-point gap, spiked through both the prior-day high and the overnight high by 6:50 AM PT, and gave back 30 points inside ten minutes. The rest of the day was a V off the overnight low and a slow climb into a pin. The last hour stayed inside an 11-point range around 7255 to 7260, and SPX closed at 7257.08."
    },
    {
      "type": "p",
      "text": "Every time below is Pacific. Every price is from a bar or a stamped map read. Where we do not have the number, we say so."
    },
    {
      "type": "h2",
      "text": "The levels we were working with"
    },
    {
      "type": "p",
      "text": "Start with the price levels, because every move today either respected one or tested one."
    },
    {
      "type": "table",
      "columns": [
        "Level",
        "SPX",
        "Where it came from"
      ],
      "rows": [
        [
          "Prior-day high",
          "7265.63",
          "Monday, 6:35 AM bar"
        ],
        [
          "Prior-day low",
          "7200.67",
          "Monday, 11:55 AM bar"
        ],
        [
          "Prior-day close",
          "7222.54",
          "Monday cash close"
        ],
        [
          "Overnight high",
          "about 7265",
          "ES futures 7273.25, hit at 1:05 AM"
        ],
        [
          "Overnight low",
          "about 7204",
          "ES futures 7212.25, hit at 4:00 PM Monday"
        ]
      ],
      "caption": "Overnight session = 3:00 PM Monday to 6:25 AM Tuesday PT. ES trades a few points above SPX, so the overnight levels are shifted down by 7.86, the median gap between the two during today's session (the gap ran 5.7 to 8.8). Treat them as approximate."
    },
    {
      "type": "p",
      "text": "Now the gamma map. The first read we have logged today is 10:20 AM, so the map starts there. The flip, which Cos prints as **HVL**, was at **7230**. The **call wall**, the strike with the biggest call-side gamma, was at **7250**. The **put wall**, the biggest put-side level, also read **7230** on the first reads, then re-ranked to **7260** by about 10:50 and stayed there, with one flicker back to 7230 at 10:55."
    },
    {
      "type": "p",
      "text": "Two things moved later. At about 12:05 the flip jumped from 7230 up to **7260**, which put it right where price was sitting. At about 12:54 the call wall moved from 7250 to **7255**."
    },
    {
      "type": "table",
      "columns": [
        "Level",
        "SPX strike",
        "Relative size (largest = 100)"
      ],
      "rows": [
        [
          "Put wall and flip (P1, HVL)",
          "7260",
          "100 (put side)"
        ],
        [
          "Call wall (C1)",
          "7250",
          "43"
        ],
        [
          "Next call levels (C2, C3, C4, C5)",
          "7255, 7275, 7265, 7270",
          "34, 32, 29, 24"
        ],
        [
          "Next put levels (P2, P3)",
          "7280, 7230",
          "22, 18 (put side)"
        ],
        [
          "Call transition",
          "7265",
          "not sized"
        ]
      ],
      "caption": "Cos map read at 12:14 PM PT. Sizes are relative to the largest level on the map. At that read, the profile showed positive gamma: price above the flip and below the 7265 call transition."
    },
    {
      "type": "h2",
      "text": "What positive gamma does, in plain English"
    },
    {
      "type": "p",
      "text": "Options dealers sit on the other side of a lot of the options that traders buy. To stay neutral on direction, they hedge by buying or selling SPX futures. **Gamma** is how fast that hedge has to change as price moves."
    },
    {
      "type": "p",
      "text": "When the dealers' book is in **positive gamma**, the hedge works against the move. Price rises, they sell. Price falls, they buy. It acts like a brake. Price tends to stall, snap back, and settle near the strikes with the most gamma. That settling is what traders call a **pin**."
    },
    {
      "type": "p",
      "text": "In **negative gamma** it flips. Dealers sell into drops and buy into rallies, so the hedge pushes the same way price is already going. Ranges get wider and trends run further than they look like they should."
    },
    {
      "type": "p",
      "text": "The **flip** is the estimated price where one regime hands off to the other. Above it, the brake. Below it, the gas pedal. One honest caveat: dealers' true positions are not public, so every gamma map is an estimate built from listed open interest. That is why Cos stamps each read with a time and treats it as a map, not a measurement."
    },
    {
      "type": "p",
      "text": "Gamma on same-day options also grows as expiration gets closer. That is why the pull toward the big strikes tends to be strongest late in the session. The morning below is not a quiet one. The afternoon is."
    },
    {
      "type": "h2",
      "text": "How SPX traded"
    },
    {
      "type": "h3",
      "text": "6:30 to 7:00: gap, spike, reject"
    },
    {
      "type": "p",
      "text": "SPX opened at 7235.29, up 12.75 from Monday's close. It ran to 7270.10 on the 6:50 bar. That cleared Monday's high (7265.63) and the overnight high (about 7265) by about four to five points. The next bar opened at 7266.54 and printed 7240.56. A break of two highs that could not hold a single five-minute bar is a rejection, and it set the tone for the next hour."
    },
    {
      "type": "p",
      "text": "QQQ did the same thing on the same bars. It topped at 652.18 on the 6:50 bar, then went from 651.13 to 647.45 on the 6:55 bar."
    },
    {
      "type": "h3",
      "text": "7:00 to 8:05: the slide to the lows"
    },
    {
      "type": "p",
      "text": "SPX lost 7230 around 7:35 and kept going, bottoming at 7204.89 on the 8:05 bar. That is four points above Monday's low (7200.67) and right on the overnight low (about 7204). QQQ's low was 643.97 on the 8:00 bar, 2.7 above its own prior-day low of 641.28. Both indexes made their low within five minutes of each other and neither undercut the prior day's low. That is a bounce off a level, not a break through one."
    },
    {
      "type": "h3",
      "text": "8:05 to 10:00: reclaim and follow-through"
    },
    {
      "type": "p",
      "text": "SPX closed back above 7230 on the 8:50 bar, then spent 40 minutes testing it from above. The last test was the 9:30 bar, with a low of 7227.13. That held, and the move followed through: 7250.24 on the 10:00 bar, a 45-point climb from the 8:05 low. QQQ climbed with it, from 643.97 to a high of 649.80 in the 9 o'clock hour."
    },
    {
      "type": "h3",
      "text": "10:00 to 11:00: the coil"
    },
    {
      "type": "p",
      "text": "This is the stretch that matters for the pin. SPX traded in an 8.65-point range for the whole hour, between 7243 and 7252, under the 7250 call wall. At the 10:20 read the flip was 7230, the put wall was 7230, the call wall was 7250, and price was at 7245. The profile read positive gamma on every check until noon."
    },
    {
      "type": "h3",
      "text": "11:00 to noon: through the call wall, one shakeout"
    },
    {
      "type": "p",
      "text": "SPX pushed through 7250 on the 11:00 bar and reached 7261.65 on the 11:20 bar. At 11:30 it dropped to 7244.03, six points under the call wall, and QQQ dipped to 647.63 on the 11:35 bar. Both were bought back within fifteen minutes. SPX closed the 11:45 bar at 7255.58. The dip went under the call wall and then came back over it, which is exactly the mean-reverting behavior positive gamma describes."
    },
    {
      "type": "h3",
      "text": "Noon to the close: the pin"
    },
    {
      "type": "p",
      "text": "From 12:00 to 12:55, every five-minute close was between 7256.78 and 7261.96. From 12:15 to 12:50 it was even tighter: 7258.53 to 7261.40. The flip had moved up to 7260 at about 12:05, so price was sitting on it. During that stretch the map's polarity read flipped between positive and negative four times, which is what you should expect when price is on the line. Price did not care."
    },
    {
      "type": "p",
      "text": "The call wall moved to 7255 at about 12:54. On the last full bar, 12:55, SPX swung from 7264.69 down to 7253.33, an 11-point range, and the final print was **7257.08**: 2.08 over the call wall and 2.92 under the flip. The afternoon high was 7264.69, a third of a point under the 7265 call transition."
    },
    {
      "type": "table",
      "columns": [
        "Window (PT)",
        "SPX range (points)",
        "QQQ range (dollars)"
      ],
      "rows": [
        [
          "6:30 to 7:00",
          "37.9",
          "6.68"
        ],
        [
          "7:00 to 8:00",
          "37.7",
          "4.22"
        ],
        [
          "8:00 to 9:00",
          "28.1",
          "3.32"
        ],
        [
          "9:00 to 10:00",
          "22.1",
          "3.57"
        ],
        [
          "10:00 to 11:00",
          "8.7",
          "1.99"
        ],
        [
          "11:00 to noon",
          "18.4",
          "2.77"
        ],
        [
          "Noon to 1:00",
          "11.4",
          "1.52"
        ]
      ],
      "caption": "High minus low of the 5-minute bars in each window. The first window is only half an hour."
    },
    {
      "type": "p",
      "text": "The ranges shrank through the day. That fits positive gamma with expiration getting closer. It does not prove it, since morning volatility usually fades anyway, but it is the pattern the map was pointing at."
    },
    {
      "type": "h2",
      "text": "How QQQ moved with SPX"
    },
    {
      "type": "p",
      "text": "Very closely. The 5-minute changes in the two had a correlation of 0.95 over the session, and they moved in the same direction on 67 of 77 bars. The turning points lined up: the high at 6:50, the low at 8:00 and 8:05, the shakeout at 11:30 and 11:35."
    },
    {
      "type": "p",
      "text": "The difference was strength. QQQ gapped up about 0.34% against 0.18% for SPX, and it finished at 649.66, above Monday's high of 648.66, up about 0.9% on the day. SPX closed 8.55 points under Monday's high and up about 0.5%. When the Nasdaq proxy clears its prior-day high and the broad index does not, the market is telling you tech was carrying the tape. The pin held anyway, because the pin was built on SPX strikes."
    },
    {
      "type": "p",
      "text": "One gap to be straight about: today's gamma pull covers SPX only. We have no QQQ gamma levels for today, so the QQQ levels in this article are price levels, not map levels."
    },
    {
      "type": "h2",
      "text": "Why the desk leaned toward the higher pin, not the put wall"
    },
    {
      "type": "p",
      "text": "At the 10:20 read, the put wall was 15 points below price at 7230. The call wall was 5 points above at 7250. Price was above the flip, in positive gamma."
    },
    {
      "type": "p",
      "text": "A put wall is a place where hedging flows can act as a floor. It is also the place where, if price gets there and keeps going, the hedge can start working with the move instead of against it. Positive gamma makes that trip less likely. The brake is on, so price is more likely to hover near the big strikes close to it than to travel 15 points to a far one. Aiming at the put wall meant expecting a move the regime was working against. The higher zone, 7250 to 7260, was where the map said price would be held."
    },
    {
      "type": "p",
      "text": "That is what happened. By 10:50 the map's biggest put-side level had moved up to 7260. By noon the flip had too. Price spent the afternoon within a few points of the zone and closed in it."
    },
    {
      "type": "h2",
      "text": "What a map like this gives you, and what it does not"
    },
    {
      "type": "list",
      "items": [
        "**A reason for the chop.** A morning that gaps up, spikes, and reverses can look random. Knowing price was above the flip told us to expect fades at the extremes and dip-buying, which is how the 6:55 rejection, the 8:05 bounce and the 11:30 shakeout all played out.",
        "**A line that changes the plan.** The flip is the level where the brake becomes a gas pedal. A move through it, with the profile turning negative, would have put the pin read in doubt.",
        "**A zone, not a tick.** Levels moved today: the flip jumped 30 points at about 12:05, the call wall shifted 5 points at about 12:54, and the put wall flickered at 10:55. We read each level as a zone a few points wide and re-read the map every few minutes.",
        "**No forecast.** Positive gamma did not call the 7270 spike or the 7205 low. It dampens moves. It does not remove them. The first half hour and the hour after it each had a 38-point range. And a regime is not a direction."
      ]
    },
    {
      "type": "h2",
      "text": "After the bell"
    },
    {
      "type": "p",
      "text": "Pins belong to the cash session. After 1:00 PM PT, ES drifted from 7258.50 to 7233.00 by 3:45 PM, about 25 points. Same-day option gamma expires at the close, and with it the pull that held price in the box. That is consistent with how a pin works, but one afternoon is not proof."
    },
    {
      "type": "h3",
      "text": "Data notes"
    },
    {
      "type": "list",
      "items": [
        "Prices: regular-session 5-minute bars for the S&P 500 index and QQQ. Overnight levels: E-mini S&P futures, shifted to the index by the median gap.",
        "Gamma levels: Cos map reads logged from 10:20 AM PT, plus a full read at 12:14 PM PT. We do not have a logged map from before 10:20 AM, so this article does not say where the flip sat in the first hour.",
        "Times for the 12:05 flip move and the 12:54 call wall move are from five-minute checks, so each is accurate to about five minutes.",
        "The 6:30 to 7:00 window in the table is half an hour. SPX's last print of 7257.08 is the 1:00 PM close."
      ]
    },
    {
      "type": "callout",
      "text": "Research, not advice. Nothing here is a recommendation to buy or sell anything, and no level is a promise."
    },
    {
      "type": "p",
      "text": "**[Want to learn to read gamma levels yourself?](/learn/gex-101/)** GEX 101 is four short lessons. Next, read [intraday gamma migration](/articles/intraday-gamma-migration/), then practice on the [GEX Replay Trainer](/tools/gex-trainer/). Related reading: [positive vs negative gamma](/articles/positive-vs-negative-gamma/) and [what is a gamma flip](/articles/gamma-flip/)."
    }
  ]
};

export default article;
