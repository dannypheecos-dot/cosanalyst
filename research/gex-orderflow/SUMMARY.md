# Reading order flow at GEX levels

This is a research note for the GEX replay trainer. It does not change the site. Delta in this study is **estimated**. The public candles have no aggressor tape (no record of who hit the bid or the offer). Up bars are counted as buy volume, down bars as sell volume, and a doji uses the tick rule. That is the same estimate the trainer uses. A bar with at least 8 times the usual volume is left out of delta. Every flow reading below is an estimate, not a print of real aggressive volume.

The levels are the all-expiry book: put wall, call wall, gamma flip, and the other strikes on that print (second and third walls, and the two edges of the flip zone). The print used is the one already on the clock, so a later update is not allowed to leak into the touch. SPY, QQQ, SPX, and NDX, from 2026-07-06 through 2026-12-04.

A **touch** is a wick through the level: the bar's low is at or below the strike and the high is at or above it. The first bar of a run counts. The next bar does not count again while it still crosses the same price. A 5 basis point near-miss is stored in the touch file and was not used to choose a rule. The outcome is which guide is hit first after that bar. The stop sits 2 basis points past the test wick. One R is that distance. Two R is twice that distance. If one later candle trades both the stop and the target, the stop is counted, because a candle does not say which price came first.

Scalp tests use the 1-minute sessions (2026-11-09 through 2026-12-04, 19 days) and the 5-minute sessions (2026-10-08 through 2026-11-06, 22 days). Hourly sessions from July 6 through October 7 are context only. Of the 41 scalp dates, the older 29 (through 2026-11-17) are in sample. The latest 12 (2026-11-18 through 2026-12-04) are out of sample, and every one of those days is 1-minute. The playbook was chosen on the in-sample average only.

There were 1,858 wick touches on the all-expiry book at scalp resolution, and 1,089 on the hourly bars. Four bad chart prints were flattened before the test (a wick at least 8 times a normal bar that closed back where it started). One of them was SPX on 2026-11-09 at 11:19 AM ET, a 150-point wick that closed unchanged. Left in, that single print was a fake +49R trade and the entire in-sample edge of "go with the touch."

SPY and SPX are the same market, and so are QQQ and NDX. Trade counts are not 400 independent bets. The ranges quoted below resample whole days, so a day comes in or out as a bundle.

## The three findings

**1. Estimated order flow does not improve the read. A break that "holds" with supportive estimated delta loses money out of sample.**

Absorption (the bar closes back on the side it came from, on at least 1.5 times the recent volume) raised the reversal rate by 7 points in sample and by 0 points out of sample. A delta flip (sellers into the level, then a buy bar, or the mirror image) was 8 points worse in sample and 9 points better out of sample. The combination the textbook wants, absorption plus a delta flip, showed up on 20 resolved touches in sample and 12 out of sample, and the sign flipped. As an actual entry it fired 2 times in sample, both losses, and 6 times out of sample.

The continuation rule is worse than rare. Price closes at least 3 basis points through the level, estimated delta agrees, and the next bar holds beyond the level. Out of sample that rule, with a fixed 2R target, was 51 trades over 11 days. Win rate 16%. Average **−0.60R**. The day-resampled band is −0.82R to −0.31R. Restricting it to days already below the flip does not repair it (34 trades, average −0.58R).

**2. Above or below the flip does not tell you whether the next move reverses or continues.**

An earlier internal test found that the side of the flip mattered and that order flow did not. The second half still holds. The first half does not show up in this sample.

At scalp resolution, the 1R reversal guide is hit first on 53.7% of touches above the flip in sample (367 touches) and 54.5% out of sample (209). Below the flip those rates are 52.9% (560) and 51.3% (396). The gap is about 1 point in sample and 3 points out of sample. Resampling days, both bands include a gap of zero. The sign of net gamma (positive book versus negative book) changes the reversal rate by about 1 point or less. On the same-day book the small gap goes the other way: touches below the flip reversed slightly more often.

Pushing through a level while below the flip does not continue more often than closing back. The difference is +3 points in sample and −1 point out of sample.

Hourly bars, kept out of the playbook, say the same thing in a coarser way: 52% of resolved hourly touches reversed on either side of the flip, and a large share of hourly touches are unclear because the stop and the target sit inside one hour.

**3. The typical trade is a full loss at the stop. About one in five fixed-target winners gives the gain back. Moving the stop to the entry at +1R is what stops that.**

On the above-flip fade with a fixed 2R target, 13 of 69 in-sample trades that reached +1R finished red, and 8 of 38 out of sample. That is about one in five.

Move the stop to the entry once price has traded +1R, and those counts fall to 1 of 69 and 1 of 38. The one out-of-sample failure was a gap through the new stop. Taking half off at +1R and trailing the rest by 1R had zero trades that reached +1R and finished red, in sample and out of sample.

A swing trail and an ATR trail post a higher average on the same fades, and a worse median. Out of sample the swing trail averages +0.46R and the median trade is −0.65R. Sixteen of the 38 trades that had been up 1R finished red. The average is a few runners. The typical trade is a loser, which breaks the rule that a winner does not become a loser.

## The playbook

The frozen choice was the highest in-sample average R among rules with at least 40 trades. That choice is: **when price is above the flip, fade the put wall, the call wall, or the flip, and trail the stop up to each new 3-bar swing.**

In sample: 154 trades, 21 days. Win rate 28%. Average **+0.18R**. Median **−0.81R**. Drawdown 19R if every overlapping signal is kept, 29R with one trade open per symbol. Twenty-four of 67 trades that reached +1R finished negative. The day-resampled band is −0.20R to +0.53R. One trade at a time, the in-sample average is **−0.04R**.

Out of sample (2026-11-18 through 2026-12-04, all 1-minute): 77 trades, 9 days. Win rate 29%. Average **+0.46R**. Median **−0.65R**. Drawdown 10R stacked, 8R with one trade open. Sixteen of 38 trades that reached +1R finished negative. The band is −0.15R to +1.30R.

That average is not a plan. It is a handful of trend days sitting on top of a long string of −1R trades.

The card that keeps the same reading and keeps a winner from turning into a loser:

**Fade only when the prior close is above the flip. Levels are the put wall, the call wall, and the flip. Enter on the next bar's open. Stop 2 basis points past the test wick. At +1R, move the stop to the entry. Leave the target at 2R.**

This was not the in-sample winner. The swing trail beat it on average because of the runners. It is the management that does the job on both halves of the split.

Out of sample: 77 trades, 9 days, 19 symbol-sessions. Win rate 38%, and another 13% scratched at the entry. Average **+0.24R**. Median **0R**. Drawdown 6.3R stacked, 5.4R with one trade open per symbol (76 trades, average +0.25R). One of 38 trades that reached +1R finished red. SPY and QQQ only: 44 trades, average +0.31R. The day-resampled band is **−0.14R to +0.52R**. That band includes zero.

In sample: 154 trades, 21 days. Average **+0.07R**. Median **−1R**. Band −0.17R to +0.28R. One of 69 givebacks. One trade at a time, the in-sample average is **−0.03R**. The small in-sample plus depends on counting SPY with SPX and QQQ with NDX at the same time.

The median stop is about 4 basis points. An average of +0.24R is about 1 basis point of price, roughly 7 cents on a $730 SPY. A one-cent slip in and out is a large piece of it. Treat this as a trainer card with a measured, small, uncertain edge. It is not a confirmed scalp.

Taking half off at +1R and trailing the remainder is the other management with no giveback to a loss. Out-of-sample average +0.22R (win rate 51%, median +0.29R). In-sample average +0.03R (median −1R).

## What does not work

- **Break-and-hold with estimated delta in agreement.** Out of sample, 51 trades, win rate 16%, average −0.60R, band −0.82R to −0.31R. This is the clearest loss in the test.
- **Absorption plus a delta flip as the entry.** Two trades in sample, six out of sample. The touch-level effect changes sign. There is not a sample here to trade it.
- **Where price sits in the developing volume profile.** Inside the value area versus outside it changes the reversal rate by +1 point in sample and −3 points out of sample.
- **The sign of net gamma by itself.** About a 1 point difference, the other way from a "positive gamma fades" story, and the band includes zero.
- **Exiting at the next GEX level.** On the above-flip fade the out-of-sample average falls to +0.10R and the drawdown rises to 16R. Below the flip the same exit averages −0.27R with a 61R drawdown.
- **Going with every touch once price is below the flip.** After the bad SPX print is removed, breakeven-at-+1R averages +0.01R in sample (238 trades) and −0.09R out of sample (190 trades). The median is −1R on both sides. Win rate out of sample is 23%.
- **Hourly bars as a scalp test.** A stop and a target often share one bar, so the guide is unclear. They were not used to pick a rule.

## Lesson days

These are sessions already in the trainer. Prices below were checked against the candles.

**Estimated flow, and the break that loses.**

- **SPY, 2026-11-18, 9:58 AM ET** (1-minute, out of sample). The flip was 733. Price closed through it and the next bar held. The long entered at 733.68 and stopped at 732.16. Minus 1R. Estimated delta had agreed with the break.
- **QQQ, 2026-11-19, 1:07 PM and 1:47 PM ET.** The flip was 660 and the put wall was 650. Two breakdown shorts, entries 649.71 and 649.43, both stopped back through the wall. The rule tried the same level twice in an hour and lost twice.
- **SPY, 2026-12-04, 10:10 AM ET.** The flip was 738, so the morning was below it. The put wall at 730 broke upward, the long entered at 730.60, and it stopped at 729.40. Minus 1R. A break under the flip was not a free continuation.

**The flip is not a script.**

- **SPY, 2026-11-20.** The flip was 736 and price was around 706 to 713, below it. Of 6 resolved touches of the put wall, call wall, or flip, 1 reversed and 5 continued. This is the day the "below the flip, it runs" story looks right.
- **SPY, 2026-11-23.** The flip was 708 and price was around 721 to 727, above it. All 4 resolved primary touches reversed. This is the day the fade story looks right.
- **SPY, 2026-12-04.** The flip was 738 and price was below it, the same label as November 20. Seven of 9 resolved primary touches reversed anyway. Same regime, the other outcome. Across the whole sample the two regimes differ by only a few points.

**Winners turning into losers, and the stop that prevents it.**

- **SPY, 2026-12-03, 11:13 AM ET.** The flip was 738. The 11:13 bar wicked to 737.82 and closed 737.96. The long entered at 737.98 on the next bar. By 11:16 price had traded about +1R (near 738.30). The 11:18 bar traded 737.30 and the fixed 2R trade stopped out at −1R. With the stop moved to the entry at +1R, that same trade scratched at 737.98 instead of becoming a loser. The 1:20 PM and 1:36 PM tests of the same flip did the same thing. The 1:59 PM and 3:50 PM tests still reached +2R, so protecting the stop did not block the trades that actually ran.
- **QQQ, 2026-11-05, 9:35 AM ET** (5-minute). The flip was 700, the put wall was 675, and price was already below the flip. A short entered at 674.92 with the stop at 678.86, above the high of the test. That is a 58 basis point stop, not a toy. The fixed 2R target filled as price fell through 667. An ATR trail held to 652.83, about +5.6R. This is what a real runner looks like. It is also why a trail's average cannot be the plan: the median trail trade in this study is still a loss.
- **QQQ, 2026-11-23, 12:48 PM ET.** A swing trail on a put-wall long ran about +18R. Out of sample, the same management's median trade was −0.65R, and 16 of 38 trades that had reached +1R finished red. One runner does not make the trail the rule.

## How to rerun

From the repo root:

```bash
python3 research/gex-orderflow/analyze.py
```

That rewrites `touches.csv` (every touch, with estimated delta, the developing point of control, value area high and low, and the 1R and 2R outcome), `trades.csv`, and `results.json`. The parity checks at the start match the trainer's own flow fixtures, including the spike that is left out of delta.
