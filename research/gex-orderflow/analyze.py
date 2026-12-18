#!/usr/bin/env python3
"""
Order-flow study at GEX levels. Research only. Does not change the site.

Delta and the volume profile follow the GEX trainer on branch
cursor/gex-order-flow-ac03 (estimatedFlow, volumeSpikes, volumeProfile).
There is no aggressor tape in this repo. Every delta figure is ESTIMATED
from bar up/down volume (close versus open, tick rule on a doji).
A bar whose volume is at least 8x the expanding median is a spike and
contributes 0 to delta, matching that trainer code.

Frozen before the run, and not retuned afterward:

  Touch (primary): a bar's low-high range crosses the level (a wick through).
  A new touch is the first bar of a run. The next bar does not count again
  while it still crosses the same price. A 5 bps near-miss is stored in the
  touch file and is not used for trades or for choosing a playbook.

  Scalp resolutions: 1-minute and 5-minute sessions only.
  Hourly sessions are written to the touch file as coarse context.

  Split: among scalp session dates, the most recent 30% (rounded) are
  out of sample. Older dates are in sample. The playbook is chosen on the
  in-sample mean R only.

  Book used for trades: all-expiry. Same-day book touches are recorded
  and are not used to pick the playbook.

  Trade levels: put wall (P1), call wall (C1), gamma flip (HVL).

  Stop guide: the signal bar's extreme beyond the level, plus a 2 bps
  buffer. That is the trainer's guide stop (the test bar's low or high)
  pushed 2 bps further past the structure.

  Entry: the open of the bar after the signal is complete.
  If that open is already through the stop, the order is cancelled.

  When one later bar trades both the stop and the target, the stop fills.
  A candle does not say which price printed first.

  Absorption: the bar closed back on the side it came from, volume is at
  least 1.5x the median of the prior 20 non-spike bars, and the bar is
  not a spike.

  Delta flip: the touch bar's estimated delta is against the approach,
  and the sum of estimated delta over the prior 10 minutes is with the
  approach (selling into support, then a buy bar, or the mirror).

  Break-and-hold: the touch bar closes at least 3 bps beyond the level
  with estimated delta in the break direction, and the next bar holds
  beyond the level (its adverse extreme does not cross back). Entry is
  the open of the bar after that hold bar.

  Regime: the prior close versus the gamma flip on the print that was
  already on the clock (no later print).

  Management multipliers that were not searched: 2R target, breakeven
  after +1R, 50% off at +1R then a 1R trail on the rest, a 3-bar swing
  trail, a 1.5x Wilder ATR(14) trail, and an exit at the next GEX level
  (2R if no level is at least 0.25R away).

  Selection: highest in-sample mean R among rules with at least 40
  in-sample trades. If fewer than 3 rules clear 40, the floor drops to
  25. Out of sample is scored after that choice and is not used to re-pick.

  Bad prints: a bar whose range is at least 8 times the recent median and
  at least 30 bps, and whose close did not stay at the extreme, is rewritten
  to its body. Four bars in this history were cleaned. Real trends are kept.
"""

from __future__ import annotations

import csv
import json
import math
import random
from collections import defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
DATA = ROOT / "public" / "data" / "gex"
OUT_DIR = Path(__file__).resolve().parent

BUFFER_BPS = 2.0
ACCEPT_BPS = 3.0
NEAR_BPS = 5.0
ABSORB_VOL_MULT = 1.5
LOOKBACK_MINUTES = 10
VA_FRACTION = 0.70
ATR_PERIOD = 14
ATR_MULT = 1.5
PARTIAL = 0.50
NEXT_LEVEL_MIN_R = 0.25
MIN_RISK_BPS = 1.0
SELECT_FLOOR = 40
SELECT_FLOOR_FALLBACK = 25
CONTRAST_MIN_N = 25
BOOTSTRAP_N = 2000
BOOTSTRAP_SEED = 7
SCALP_RISK_BPS = 15.0

LEVELS = [
    ("P1", "put wall"),
    ("P2", "second put wall"),
    ("P3", "third put wall"),
    ("pT", "lower edge of the flip zone"),
    ("HVL", "gamma flip"),
    ("cT", "upper edge of the flip zone"),
    ("C1", "call wall"),
    ("C2", "second call wall"),
    ("C3", "third call wall"),
]
LEVEL_NAME = dict(LEVELS)
PRIMARY = {"P1", "C1", "HVL"}
BOOKS = ("all", "dte0")

RULES = (
    "regime_fade",
    "regime_go",
    "flow_fade",
    "flow_fade_above",
    "flow_go",
    "flow_go_below",
    "playbook",
)
MANAGEMENTS = (
    "fixed_2r",
    "be_1r",
    "partial_trail",
    "swing_trail",
    "atr_trail",
    "next_gex_level",
)


def js_round(value: float) -> float:
    """Match JS Math.round for positive prices (half away from zero)."""
    return math.floor(value + 0.5)


def gamma_sign(net, prev) -> str:
    if net is None or not isinstance(net, (int, float)) or not math.isfinite(net):
        return "unknown"
    if net == 0:
        return "flat"
    if isinstance(prev, (int, float)) and math.isfinite(prev) and abs(prev) > 0:
        if abs(net) <= 0.08 * abs(prev):
            return "flat"
    return "positive" if net > 0 else "negative"


def nice_bin(span: float) -> float:
    if not math.isfinite(span) or span <= 0:
        return 0.01
    raw = span / 36.0
    if raw <= 0:
        return 0.01
    pow10 = 10 ** math.floor(math.log10(raw))
    for step in (1, 2, 2.5, 5, 10):
        if step * pow10 >= raw * 0.999:
            return step * pow10
    return 10 * pow10


def volume_spikes(bars) -> list[bool]:
    flags = []
    ordinary = []
    for bar in bars:
        volume = max(0.0, float(bar["v"] or 0))
        spike = False
        if len(ordinary) >= 15 and volume > 0:
            ordered = sorted(ordinary)
            median = ordered[len(ordered) // 2]
            spike = median > 0 and volume >= median * 8
        flags.append(spike)
        if (not spike) and volume > 0:
            ordinary.append(volume)
    return flags


def estimated_flow(bars, spikes=None):
    if spikes is None:
        spikes = volume_spikes(bars)
    rows = []
    cum = 0.0
    for i, bar in enumerate(bars):
        volume = max(0.0, float(bar["v"] or 0))
        prev = bars[i - 1] if i else None
        side = 0
        if bar["c"] > bar["o"]:
            side = 1
        elif bar["c"] < bar["o"]:
            side = -1
        elif prev is not None and bar["c"] > prev["c"]:
            side = 1
        elif prev is not None and bar["c"] < prev["c"]:
            side = -1
        used = 0.0 if spikes[i] else volume
        if side > 0:
            buy, sell = used, 0.0
        elif side < 0:
            buy, sell = 0.0, used
        else:
            buy = sell = used / 2.0
        delta = buy - sell
        cum += delta
        rows.append({
            "delta": delta,
            "cum_delta": cum,
            "spike": spikes[i],
            "estimated": True,
        })
    return rows


def volume_profile(bars, spikes):
    usable = []
    for i, bar in enumerate(bars):
        if spikes[i]:
            continue
        if bar["v"] and bar["v"] > 0 and math.isfinite(bar["l"]) and math.isfinite(bar["h"]):
            usable.append(bar)
    empty = {"poc": None, "vah": None, "val": None, "total": 0.0, "bin": None}
    if not usable:
        return empty
    lo = min(bar["l"] for bar in usable)
    hi = max(bar["h"] for bar in usable)
    step = nice_bin(hi - lo)
    buckets: dict[float, float] = {}
    total = 0.0
    for bar in usable:
        start = math.floor(bar["l"] / step) * step
        end = max(start, math.floor(bar["h"] / step) * step)
        count = int(js_round((end - start) / step)) + 1
        if count < 1:
            count = 1
        share = bar["v"] / count
        for i in range(count):
            price = js_round((start + i * step) * 10000) / 10000
            buckets[price] = buckets.get(price, 0.0) + share
            total += share
    bins = sorted(buckets.items())
    poc_i = 0
    for i, (_, vol) in enumerate(bins):
        if vol > bins[poc_i][1]:
            poc_i = i
    target = total * VA_FRACTION
    included = bins[poc_i][1]
    low = high = poc_i
    while included < target and (low > 0 or high < len(bins) - 1):
        down = bins[low - 1][1] if low > 0 else -1
        up = bins[high + 1][1] if high < len(bins) - 1 else -1
        if up >= down:
            high += 1
            included += bins[high][1]
        else:
            low -= 1
            included += bins[low][1]
    return {
        "poc": bins[poc_i][0],
        "vah": bins[high][0],
        "val": bins[low][0],
        "total": total,
        "bin": step,
    }


def assert_parity():
    """The trainer's published flow fixtures. Fail the study if we drift."""
    bars = [
        {"m": 570, "o": 10, "h": 11, "l": 9, "c": 11, "v": 100},
        {"m": 571, "o": 11, "h": 11, "l": 9, "c": 9, "v": 40},
        {"m": 572, "o": 9, "h": 9, "l": 9, "c": 9, "v": 10},
    ]
    rows = estimated_flow(bars)
    assert rows[0]["delta"] == 100
    assert rows[1]["delta"] == -40
    assert rows[1]["cum_delta"] == 60
    assert rows[2]["delta"] == 0
    assert all(row["estimated"] for row in rows)

    spike_bars = [{"m": 570 + i, "o": 10, "h": 11, "l": 9, "c": 11, "v": 100} for i in range(20)]
    spike_bars.append({"m": 590, "o": 11, "h": 11, "l": 9, "c": 9, "v": 8000})
    spiked = estimated_flow(spike_bars)
    assert spiked[-1]["spike"] is True
    assert spiked[-1]["delta"] == 0
    assert spiked[-1]["cum_delta"] == 2000

    profile = volume_profile(
        [
            {"m": 570, "o": 100, "h": 101, "l": 99, "c": 100, "v": 10},
            {"m": 571, "o": 100, "h": 100.2, "l": 99.8, "c": 100, "v": 90},
        ],
        [False, False],
    )
    assert profile["poc"] is not None and 99.5 <= profile["poc"] <= 100.5
    assert profile["val"] <= profile["poc"] <= profile["vah"]
    assert profile["total"] > 90


def fmt_time(minute: int) -> str:
    hour = minute // 60
    mm = minute % 60
    ap = "AM" if hour < 12 else "PM"
    h12 = hour % 12 or 12
    return f"{h12}:{mm:02d} {ap} ET"


def time_bucket(minute: int) -> str:
    if minute < 600:
        return "open"
    if minute < 720:
        return "morning"
    if minute < 840:
        return "midday"
    if minute < 930:
        return "afternoon"
    return "close"


def load_day(path: Path):
    payload = json.loads(path.read_text())
    bars = []
    for row in payload.get("bars") or []:
        if not isinstance(row, list) or len(row) < 5:
            continue
        bar = {
            "m": int(row[0]),
            "o": float(row[1]),
            "h": float(row[2]),
            "l": float(row[3]),
            "c": float(row[4]),
            "v": float(row[5]) if len(row) > 5 and row[5] is not None else 0.0,
        }
        if 570 <= bar["m"] < 960:
            bars.append(bar)
    bars.sort(key=lambda b: b["m"])
    bars, cleaned = clean_bad_prints(bars)
    payload["_cleaned_prints"] = cleaned
    return payload, bars


def clean_bad_prints(bars):
    """Drop wick extremes that did not stick.

    A public chart bar sometimes carries a one-print spike: the range is many
    times a normal bar, and the close (or the next open) returns to where
    price already was. Those prints are not tradable. A bar is rewritten to
    its body when the range is at least 8 times the median of the prior 20
    ranges and at least 30 bps, and either the close is within 10 bps of the
    open, or the open jumped at least 30 bps and the close came back within
    15 bps of the prior close. Real trends, where the close stays at the new
    price, are left alone. This is a data check, not a trade parameter.
    """
    cleaned = []
    ranges = []
    out = []
    for bar in bars:
        b = dict(bar)
        hist = [r for r in ranges[-20:] if r > 0]
        med = sorted(hist)[len(hist) // 2] if len(hist) >= 10 else None
        price = b["c"] or b["o"] or 1.0
        rng = b["h"] - b["l"]
        if med and price:
            limit = max(8.0 * med, price * 30.0 / 10000.0)
            prev_c = out[-1]["c"] if out else b["o"]
            close_near_open = abs(b["c"] - b["o"]) <= price * 10.0 / 10000.0
            open_rejected = (
                abs(b["o"] - prev_c) >= price * 30.0 / 10000.0
                and abs(b["c"] - prev_c) <= price * 15.0 / 10000.0
            )
            if rng > limit and (close_near_open or open_rejected):
                cleaned.append({
                    "minute": b["m"],
                    "range": round(rng, 4),
                    "median_range": round(med, 4),
                })
                if open_rejected:
                    b["o"] = prev_c
                b["h"] = max(b["o"], b["c"])
                b["l"] = min(b["o"], b["c"])
        ranges.append(max(0.0, b["h"] - b["l"]))
        out.append(b)
    return out, cleaned


def active_snapshot(snaps, minute):
    pick = None
    for snap in snaps:
        if snap.get("m") is not None and snap["m"] <= minute:
            pick = snap
    return pick


def book_levels(snap, book_id):
    book = (snap or {}).get("books", {}).get(book_id) or {}
    levels = book.get("levels") or {}
    out = []
    for level_id, _name in LEVELS:
        node = levels.get(level_id) or {}
        strike = node.get("strike")
        if isinstance(strike, (int, float)) and math.isfinite(strike):
            out.append((level_id, float(strike)))
    return out, book


def prior_median(bars, spikes, index, n=20):
    vals = []
    j = index - 1
    while j >= 0 and len(vals) < n:
        if (not spikes[j]) and bars[j]["v"] > 0:
            vals.append(bars[j]["v"])
        j -= 1
    if not vals:
        return None
    vals.sort()
    return vals[len(vals) // 2]


def window_delta(flow, bars, index, minute):
    total = 0.0
    count = 0
    for j in range(index - 1, -1, -1):
        if bars[j]["m"] < minute - LOOKBACK_MINUTES:
            break
        total += flow[j]["delta"]
        count += 1
    return total, count


def approach_speed(bars, index, level):
    minute = bars[index]["m"]
    prev_close = bars[index - 1]["c"] if index else bars[index]["o"]
    old = None
    old_minute = None
    for j in range(index - 1, -1, -1):
        if bars[j]["m"] <= minute - LOOKBACK_MINUTES:
            old = bars[j]["c"]
            old_minute = bars[j]["m"]
            break
    if old is None:
        return None
    elapsed = max(1, minute - old_minute)
    dist_old = abs(old - level)
    dist_new = abs(prev_close - level)
    return ((dist_old - dist_new) / level) * 10000.0 / elapsed


def speed_bucket(speed):
    if speed is None:
        return "unknown"
    if speed <= 0:
        return "not_approaching"
    if speed < 0.4:
        return "slow"
    if speed <= 1.5:
        return "moderate"
    return "fast"


def vp_location(price, profile):
    if price is None or profile["vah"] is None:
        return "unknown"
    if price > profile["vah"]:
        return "above_vah"
    if price < profile["val"]:
        return "below_val"
    return "inside"


def level_vs_poc(level, profile):
    if profile["poc"] is None:
        return "unknown"
    step = profile["bin"] or 0.0
    if abs(level - profile["poc"]) <= step / 2:
        return "at_poc"
    return "above_poc" if level > profile["poc"] else "below_poc"


def build_stop(direction, level, extremes):
    buf = level * BUFFER_BPS / 10000.0
    if direction == "long":
        return min([level, *extremes]) - buf
    return max([level, *extremes]) + buf


def wilder_atr(bars, period=ATR_PERIOD):
    """ATR known at the start of each bar (does not include that bar)."""
    atr_at = [None] * len(bars)
    atr = None
    trs = []
    for i, bar in enumerate(bars):
        atr_at[i] = atr
        if i == 0:
            tr = bar["h"] - bar["l"]
        else:
            prev_c = bars[i - 1]["c"]
            tr = max(bar["h"] - bar["l"], abs(bar["h"] - prev_c), abs(bar["l"] - prev_c))
        trs.append(tr)
        if i == period - 1:
            atr = sum(trs) / period
        elif i >= period:
            atr = (atr * (period - 1) + tr) / period
    return atr_at


def swing_price(bars, index, direction):
    """Fractal confirmed by `index`, using the prior bar as the swing."""
    if index < 2:
        return None
    mid = bars[index - 1]
    left = bars[index - 2]
    right = bars[index]
    if direction == "long":
        if mid["l"] < left["l"] and mid["l"] < right["l"]:
            return mid["l"]
    elif mid["h"] > left["h"] and mid["h"] > right["h"]:
        return mid["h"]
    return None


def guide_outcomes(bars, start_index, entry, stop, direction):
    """Which reversal guide is hit before the continuation (stop) guide.

    Measurement starts on `start_index` so the signal bar is not graded
    with its own wick. Same-bar stop and target is unclear.
    """
    sign = 1 if direction == "long" else -1
    risk = sign * (entry - stop)
    if risk <= 0 or start_index >= len(bars):
        return "unresolved", "unresolved"
    t1 = entry + sign * risk
    t2 = entry + sign * 2 * risk

    def stops(bar):
        return bar["l"] <= stop if sign > 0 else bar["h"] >= stop

    def hits(bar, price):
        return bar["h"] >= price if sign > 0 else bar["l"] <= price

    out1 = out2 = None
    for bar in bars[start_index:]:
        stopped = stops(bar)
        h1 = hits(bar, t1)
        h2 = hits(bar, t2)
        if out1 is None:
            if stopped and h1:
                out1 = "unclear"
            elif stopped:
                out1 = "continuation"
            elif h1:
                out1 = "reversal"
        if out2 is None:
            if stopped and h2:
                out2 = "unclear"
            elif stopped:
                out2 = "continuation"
            elif h2:
                out2 = "reversal"
        if out1 is not None and out2 is not None:
            break
    return out1 or "unresolved", out2 or "unresolved"


def next_level_target(prices, entry, direction, risk):
    if direction == "long":
        cands = sorted(p for p in prices if p >= entry + NEXT_LEVEL_MIN_R * risk)
        return cands[0] if cands else None
    cands = sorted((p for p in prices if p <= entry - NEXT_LEVEL_MIN_R * risk), reverse=True)
    return cands[0] if cands else None


def simulate(bars, entry_idx, stop, direction, management, level_prices, atr_at):
    sign = 1 if direction == "long" else -1
    entry = bars[entry_idx]["o"]
    risk = sign * (entry - stop)
    min_risk = entry * MIN_RISK_BPS / 10000.0
    if risk <= min_risk:
        return None
    one = entry + sign * risk
    two = entry + sign * 2 * risk
    fallback = False
    if management in ("fixed_2r", "be_1r"):
        target = two
    elif management == "next_gex_level":
        nxt = next_level_target(level_prices, entry, direction, risk)
        if nxt is None:
            target = two
            fallback = True
        else:
            target = nxt
    else:
        target = None

    stop_now = stop
    saw_1r = False
    partial = False
    extreme = entry
    ambiguous = False
    exit_price = None
    exit_reason = None
    exit_i = None

    def reached(bar, price):
        return bar["h"] >= price if sign > 0 else bar["l"] <= price

    def stopped(bar, stop_price):
        return bar["l"] <= stop_price if sign > 0 else bar["h"] >= stop_price

    for i in range(entry_idx, len(bars)):
        bar = bars[i]
        gapped_target = target is not None and (
            (sign > 0 and bar["o"] >= target) or (sign < 0 and bar["o"] <= target)
        )
        gapped_stop = (sign > 0 and bar["o"] <= stop_now) or (sign < 0 and bar["o"] >= stop_now)
        if gapped_target and not gapped_stop:
            exit_price = bar["o"]
            exit_reason = "target_gap"
            exit_i = i
            if (sign > 0 and bar["o"] >= one) or (sign < 0 and bar["o"] <= one):
                saw_1r = True
            break
        if gapped_stop and i != entry_idx:
            exit_price = bar["o"]
            exit_reason = "stop_gap"
            exit_i = i
            break

        stop_hit = stopped(bar, stop_now)
        target_hit = target is not None and reached(bar, target)
        hit_1r = reached(bar, one)
        if stop_hit and (target_hit or hit_1r):
            ambiguous = True
            exit_price = stop_now
            exit_reason = "stop"
            exit_i = i
            break
        if stop_hit:
            exit_price = stop_now
            exit_reason = "stop"
            exit_i = i
            break
        if target_hit:
            exit_price = target
            exit_reason = "target"
            exit_i = i
            if hit_1r:
                saw_1r = True
            break

        if sign > 0:
            extreme = max(extreme, bar["h"])
        else:
            extreme = min(extreme, bar["l"])

        if hit_1r and not saw_1r:
            saw_1r = True
            if management in ("be_1r", "partial_trail"):
                stop_now = max(stop_now, entry) if sign > 0 else min(stop_now, entry)
            if management == "partial_trail":
                partial = True

        if management == "atr_trail":
            atr = atr_at[i]
            if atr and atr > 0:
                if sign > 0:
                    stop_now = max(stop_now, extreme - ATR_MULT * atr)
                else:
                    stop_now = min(stop_now, extreme + ATR_MULT * atr)
        elif management == "swing_trail":
            swing = swing_price(bars, i, direction)
            if swing is not None:
                stop_now = max(stop_now, swing) if sign > 0 else min(stop_now, swing)
        elif management == "partial_trail" and partial:
            if sign > 0:
                stop_now = max(stop_now, extreme - risk)
            else:
                stop_now = min(stop_now, extreme + risk)

    if exit_price is None:
        exit_i = len(bars) - 1
        exit_price = bars[-1]["c"]
        exit_reason = "session"

    raw = sign * (exit_price - entry) / risk
    if management == "partial_trail" and partial:
        final = PARTIAL * 1.0 + (1.0 - PARTIAL) * raw
    else:
        final = raw
    if sign > 0:
        mfe = (max(extreme, exit_price) - entry) / risk
    else:
        mfe = (entry - min(extreme, exit_price)) / risk
    return {
        "entry": entry,
        "entry_minute": bars[entry_idx]["m"],
        "stop": stop,
        "exit": exit_price,
        "exit_minute": bars[exit_i]["m"],
        "exit_i": exit_i,
        "exit_reason": exit_reason,
        "risk": risk,
        "risk_bps": risk / entry * 10000.0,
        "r": final,
        "saw_1r": saw_1r,
        "giveback_loss": bool(saw_1r and final < -1e-9),
        "giveback_flat": bool(saw_1r and final <= 1e-9),
        "mfe_r": mfe,
        "ambiguous": ambiguous,
        "fallback_2r": fallback,
        "target": target,
    }


def reversal_direction(approach):
    return "long" if approach == "above" else "short"


def continuation_direction(approach):
    return "short" if approach == "above" else "long"


def extract_touches(payload, bars):
    symbol = payload.get("symbol")
    date = payload.get("date")
    bar_minutes = int(payload.get("barMinutes") or 0)
    role = "scalp" if bar_minutes in (1, 5) else "coarse"
    snaps = payload.get("snapshots") or []
    spikes = volume_spikes(bars)
    flow = estimated_flow(bars, spikes)
    atr_at = wilder_atr(bars)
    profiles = {}

    def profile_at(index):
        if index not in profiles:
            profiles[index] = volume_profile(bars[: index + 1], spikes[: index + 1])
        return profiles[index]

    touches = []
    for book in BOOKS:
        in_contact = {}
        for index, bar in enumerate(bars):
            snap = active_snapshot(snaps, bar["m"])
            levels, book_body = book_levels(snap, book)
            hvl = None
            for level_id, strike in levels:
                if level_id == "HVL":
                    hvl = strike
            prev = bars[index - 1] if index else None
            ref_px = prev["c"] if prev else bar["o"]
            if hvl is None:
                regime = "unknown"
            elif ref_px > hvl:
                regime = "above"
            elif ref_px < hvl:
                regime = "below"
            else:
                regime = "at"
            sign = gamma_sign(book_body.get("netGex"), book_body.get("netGexPrev"))
            present = {level_id for level_id, _strike in levels}
            for stale in list(in_contact):
                if stale not in present:
                    in_contact.pop(stale, None)
            for level_id, strike in levels:
                wick = bar["l"] <= strike <= bar["h"]
                if bar["h"] < strike:
                    gap = strike - bar["h"]
                elif bar["l"] > strike:
                    gap = bar["l"] - strike
                else:
                    gap = 0.0
                near = (not wick) and strike > 0 and (gap / strike) <= NEAR_BPS / 10000.0
                kind = "wick" if wick else "near_5bps" if near else None
                prev = in_contact.get(level_id)
                if kind is None:
                    in_contact.pop(level_id, None)
                    continue
                same_price = prev is not None and abs(prev[0] - strike) < 0.001
                # A wick suppresses the next wick at the same price. A near-miss
                # does not hide a later wick. A near-miss during an open episode
                # does not start a second touch.
                if kind == "wick" and same_price and prev[1] == "wick":
                    in_contact[level_id] = (strike, "wick")
                    continue
                if kind == "near_5bps" and same_price:
                    in_contact[level_id] = (strike, prev[1])
                    continue
                in_contact[level_id] = (strike, kind)

                approach = "above" if ref_px >= strike else "below"
                pushed = (approach == "above" and bar["c"] < strike) or (
                    approach == "below" and bar["c"] > strike
                )
                closed_back = not pushed
                if kind == "near_5bps":
                    pattern = "near_miss"
                elif pushed:
                    pattern = "push_through"
                else:
                    pattern = "rejection"
                median = prior_median(bars, spikes, index)
                vol_ratio = (bar["v"] / median) if median else None
                absorption = bool(
                    kind == "wick"
                    and closed_back
                    and (not spikes[index])
                    and bar["v"] > 0
                    and vol_ratio is not None
                    and vol_ratio >= ABSORB_VOL_MULT
                )
                into, into_n = window_delta(flow, bars, index, bar["m"])
                delta = flow[index]["delta"]
                if kind == "wick" and into_n > 0 and delta != 0 and into != 0:
                    if approach == "above":
                        delta_flip = delta > 0 and into < 0
                    else:
                        delta_flip = delta < 0 and into > 0
                else:
                    delta_flip = False
                accepted = False
                if kind == "wick" and pushed:
                    if approach == "below":
                        accepted = bar["c"] >= strike * (1 + ACCEPT_BPS / 10000.0)
                    else:
                        accepted = bar["c"] <= strike * (1 - ACCEPT_BPS / 10000.0)
                held = False
                if accepted and index + 1 < len(bars):
                    hold = bars[index + 1]
                    if approach == "below":
                        held = hold["l"] >= strike and hold["c"] >= strike
                    else:
                        held = hold["h"] <= strike and hold["c"] <= strike
                supportive = (approach == "below" and delta > 0) or (approach == "above" and delta < 0)
                speed = approach_speed(bars, index, strike) if kind == "wick" else None
                profile = profile_at(index)
                rev_dir = reversal_direction(approach)
                extremes = [bar["l"] if rev_dir == "long" else bar["h"]]
                stop = build_stop(rev_dir, strike, extremes)
                ref = bar["c"]
                out1, out2 = guide_outcomes(bars, index + 1, ref, stop, rev_dir)
                risk = (ref - stop) if rev_dir == "long" else (stop - ref)
                touches.append({
                    "symbol": symbol,
                    "date": date,
                    "bar_minutes": bar_minutes,
                    "role": role,
                    "book": book,
                    "level_id": level_id,
                    "level_name": LEVEL_NAME[level_id],
                    "level_price": strike,
                    "primary": level_id in PRIMARY,
                    "minute": bar["m"],
                    "time_et": fmt_time(bar["m"]),
                    "time_bucket": time_bucket(bar["m"]),
                    "touch_kind": kind,
                    "approach": approach,
                    "regime": regime,
                    "gamma_sign": sign,
                    "hvl": hvl,
                    "snapshot_minute": None if snap is None else snap.get("m"),
                    "approach_speed_bps_per_min": speed,
                    "speed_bucket": speed_bucket(speed),
                    "delta_at_touch": delta,
                    "delta_into_touch": into,
                    "delta_into_bars": into_n,
                    "cum_delta": flow[index]["cum_delta"],
                    "delta_unit": "ESTIMATED",
                    "delta_flip": delta_flip,
                    "volume": bar["v"],
                    "vol_ratio": vol_ratio,
                    "spike": spikes[index],
                    "closed_back": closed_back,
                    "absorption": absorption,
                    "price_pattern": pattern,
                    "accepted_break": accepted,
                    "held_break": held,
                    "supportive_delta": bool(pushed and supportive and not spikes[index]),
                    "progress_bps": abs(bar["c"] - bar["o"]) / strike * 10000.0,
                    "bar_range_bps": (bar["h"] - bar["l"]) / strike * 10000.0,
                    "poc": profile["poc"],
                    "vah": profile["vah"],
                    "val": profile["val"],
                    "vp_location": vp_location(bar["c"], profile),
                    "level_vs_poc": level_vs_poc(strike, profile),
                    "ref_price": ref,
                    "stop_price": stop,
                    "risk_bps": (risk / ref * 10000.0) if ref else None,
                    "outcome_1r": out1,
                    "outcome_2r": out2,
                    "index": index,
                    "o": bar["o"],
                    "h": bar["h"],
                    "l": bar["l"],
                    "c": bar["c"],
                })
    return touches, atr_at


def hold_extremes(bars, index, direction):
    lows = [bars[index]["l"]]
    highs = [bars[index]["h"]]
    if index + 1 < len(bars):
        lows.append(bars[index + 1]["l"])
        highs.append(bars[index + 1]["h"])
    return lows if direction == "long" else highs


def make_signal(touch, bars, direction, entry_idx, extremes, rule):
    if entry_idx >= len(bars):
        return None
    stop = build_stop(direction, touch["level_price"], extremes)
    entry = bars[entry_idx]["o"]
    sign = 1 if direction == "long" else -1
    if sign * (entry - stop) <= entry * MIN_RISK_BPS / 10000.0:
        return None
    return {
        "rule": rule,
        "symbol": touch["symbol"],
        "date": touch["date"],
        "split": touch.get("split"),
        "bar_minutes": touch["bar_minutes"],
        "level_id": touch["level_id"],
        "level_name": touch["level_name"],
        "level_price": touch["level_price"],
        "minute": touch["minute"],
        "time_et": touch["time_et"],
        "direction": direction,
        "entry_idx": entry_idx,
        "stop": stop,
        "distance": abs(entry - touch["level_price"]),
        "regime": touch["regime"],
        "absorption": touch["absorption"],
        "delta_flip": touch["delta_flip"],
        "vp_location": touch["vp_location"],
        "gamma_sign": touch["gamma_sign"],
        "approach": touch["approach"],
        "hvl": touch["hvl"],
        "book": touch["book"],
    }


def signals_for(touch, bars):
    """Pre-specified entry rules. Primary levels, wick touches, all-expiry book."""
    if touch["role"] != "scalp" or touch["book"] != "all":
        return []
    if touch["touch_kind"] != "wick" or not touch["primary"]:
        return []
    out = []
    rev = reversal_direction(touch["approach"])
    cont = continuation_direction(touch["approach"])
    # Stop goes past the swing on the adverse side of the trade, which is
    # also past the level. A fade uses the test wick. A continuation uses
    # the far side of that same test, not the wick in the trade direction.
    rev_extreme = [touch["l"] if rev == "long" else touch["h"]]
    cont_extreme = [touch["l"] if cont == "long" else touch["h"]]
    if touch["regime"] == "above":
        sig = make_signal(touch, bars, rev, touch["index"] + 1, rev_extreme, "regime_fade")
        if sig:
            out.append(sig)
    if touch["regime"] == "below":
        sig = make_signal(touch, bars, cont, touch["index"] + 1, cont_extreme, "regime_go")
        if sig:
            out.append(sig)
    if touch["absorption"] and touch["delta_flip"]:
        sig = make_signal(touch, bars, rev, touch["index"] + 1, rev_extreme, "flow_fade")
        if sig:
            out.append(sig)
        if touch["regime"] == "above":
            sig = make_signal(touch, bars, rev, touch["index"] + 1, rev_extreme, "flow_fade_above")
            if sig:
                out.append(sig)
    if (
        touch["accepted_break"]
        and touch["held_break"]
        and touch["supportive_delta"]
        and touch["index"] + 2 < len(bars)
    ):
        extremes = hold_extremes(bars, touch["index"], cont)
        sig = make_signal(touch, bars, cont, touch["index"] + 2, extremes, "flow_go")
        if sig:
            out.append(sig)
        if touch["regime"] == "below":
            sig = make_signal(touch, bars, cont, touch["index"] + 2, extremes, "flow_go_below")
            if sig:
                out.append(sig)
    return out


def dedupe(signals):
    best = {}
    for sig in signals:
        key = (sig["rule"], sig["symbol"], sig["date"], sig["entry_idx"], sig["direction"])
        current = best.get(key)
        if current is None or sig["distance"] < current["distance"]:
            best[key] = sig
    return list(best.values())


def snapshot_level_prices(payload, minute, book="all"):
    snap = active_snapshot(payload.get("snapshots") or [], minute)
    levels, _book = book_levels(snap, book)
    return [price for _level_id, price in levels]


def run_trades(day_signals, day_bars, day_payloads, day_atrs):
    trades = []
    for sig in day_signals:
        key = (sig["symbol"], sig["date"])
        bars = day_bars[key]
        prices = snapshot_level_prices(day_payloads[key], bars[sig["entry_idx"]]["m"], "all")
        for management in MANAGEMENTS:
            result = simulate(
                bars,
                sig["entry_idx"],
                sig["stop"],
                sig["direction"],
                management,
                prices,
                day_atrs[key],
            )
            if result is None:
                continue
            trades.append({
                "rule": sig["rule"],
                "management": management,
                "symbol": sig["symbol"],
                "date": sig["date"],
                "split": sig["split"],
                "bar_minutes": sig["bar_minutes"],
                "level_id": sig["level_id"],
                "level_name": sig["level_name"],
                "level_price": sig["level_price"],
                "minute": sig["minute"],
                "time_et": sig["time_et"],
                "direction": sig["direction"],
                "regime": sig["regime"],
                "absorption": sig["absorption"],
                "delta_flip": sig["delta_flip"],
                "vp_location": sig["vp_location"],
                "gamma_sign": sig["gamma_sign"],
                "approach": sig["approach"],
                "hvl": sig["hvl"],
                **result,
            })
    return trades


def add_playbook(trades):
    """One system: fade with flow only above the flip, go with flow only below it."""
    extra = []
    for trade in trades:
        if trade["rule"] == "flow_fade_above" or trade["rule"] == "flow_go_below":
            extra.append({**trade, "rule": "playbook"})
    return trades + extra


def one_at_a_time(trades):
    grouped = defaultdict(list)
    for trade in trades:
        grouped[(trade["symbol"], trade["date"])].append(trade)
    chosen = []
    for rows in grouped.values():
        rows.sort(key=lambda t: (t["entry_minute"], t["level_id"]))
        open_until = -1
        for trade in rows:
            if trade["entry_minute"] <= open_until:
                continue
            chosen.append(trade)
            open_until = trade["exit_minute"]
    return chosen


def equity_dd(trades):
    ordered = sorted(trades, key=lambda t: (t["date"], t["exit_minute"], t["symbol"], t["entry_minute"]))
    equity = 0.0
    peak = 0.0
    max_dd = 0.0
    for trade in ordered:
        equity += trade["r"]
        peak = max(peak, equity)
        max_dd = max(max_dd, peak - equity)
    return max_dd, equity


def summarize(trades):
    if not trades:
        return {"n": 0}
    rs = [t["r"] for t in trades]
    n = len(rs)
    wins = [r for r in rs if r > 1e-9]
    losses = [r for r in rs if r < -1e-9]
    scratches = n - len(wins) - len(losses)
    saw = [t for t in trades if t["saw_1r"]]
    give = [t for t in trades if t["giveback_loss"]]
    give_flat = [t for t in trades if t["giveback_flat"]]
    ordered = sorted(rs)
    dd, end_equity = equity_dd(trades)
    oaat = one_at_a_time(trades)
    dd_one, _end = equity_dd(oaat) if oaat else (None, None)
    jack = None
    if n >= 2:
        without = [r for r in rs if r != max(rs)]
        # remove a single copy of the best trade
        dropped = False
        kept = []
        best = max(rs)
        for r in rs:
            if not dropped and r == best:
                dropped = True
                continue
            kept.append(r)
        jack = sum(kept) / len(kept) if kept else None
        without = kept
    return {
        "n": n,
        "n_days": len({t["date"] for t in trades}),
        "n_symbol_days": len({(t["symbol"], t["date"]) for t in trades}),
        "win_rate": len(wins) / n,
        "loss_rate": len(losses) / n,
        "scratch_rate": scratches / n,
        "mean_r": sum(rs) / n,
        "median_r": ordered[n // 2],
        "avg_winner_r": (sum(wins) / len(wins)) if wins else None,
        "avg_loser_r": (sum(losses) / len(losses)) if losses else None,
        "max_dd_stacked": dd,
        "end_equity_r": end_equity,
        "n_one_at_a_time": len(oaat),
        "mean_r_one_at_a_time": (sum(t["r"] for t in oaat) / len(oaat)) if oaat else None,
        "max_dd_one_at_a_time": dd_one,
        "giveback_to_loss": len(give) / n,
        "giveback_to_loss_given_1r": (len(give) / len(saw)) if saw else None,
        "giveback_to_flat_given_1r": (len(give_flat) / len(saw)) if saw else None,
        "saw_1r": len(saw),
        "ambiguous": sum(1 for t in trades if t["ambiguous"]),
        "jackknife_mean_r": jack,
        "median_risk_bps": sorted(t["risk_bps"] for t in trades)[n // 2],
        "fallback_2r": sum(1 for t in trades if t["fallback_2r"]),
    }


def cluster_bootstrap_mean(trades, seed=BOOTSTRAP_SEED, draws=BOOTSTRAP_N):
    by = defaultdict(list)
    for trade in trades:
        by[trade["date"]].append(trade["r"])
    days = list(by)
    if not days:
        return None
    rng = random.Random(seed)
    means = []
    for _ in range(draws):
        picked = [days[rng.randrange(len(days))] for _ in days]
        values = [r for day in picked for r in by[day]]
        if values:
            means.append(sum(values) / len(values))
    if not means:
        return None
    means.sort()
    return {
        "low": means[int(0.025 * (len(means) - 1))],
        "high": means[int(0.975 * (len(means) - 1))],
        "draws": len(means),
    }


def rate_reversal(rows):
    resolved = [t for t in rows if t["outcome_1r"] in ("reversal", "continuation")]
    if not resolved:
        return {"rate": None, "n": 0, "unclear": 0, "unresolved": 0}
    hits = sum(1 for t in resolved if t["outcome_1r"] == "reversal")
    return {
        "rate": hits / len(resolved),
        "n": len(resolved),
        "wins": hits,
        "unclear": sum(1 for t in rows if t["outcome_1r"] == "unclear"),
        "unresolved": sum(1 for t in rows if t["outcome_1r"] == "unresolved"),
    }


def bootstrap_rate_diff(rows_a, rows_b, seed=BOOTSTRAP_SEED, draws=BOOTSTRAP_N):
    def pack(rows):
        by = defaultdict(list)
        for touch in rows:
            if touch["outcome_1r"] in ("reversal", "continuation"):
                by[touch["date"]].append(1 if touch["outcome_1r"] == "reversal" else 0)
        return by

    A = pack(rows_a)
    B = pack(rows_b)
    days = sorted(set(A) | set(B))
    if not days:
        return None
    rng = random.Random(seed)
    diffs = []
    for _ in range(draws):
        picked = [days[rng.randrange(len(days))] for _ in days]
        num_a = den_a = num_b = den_b = 0
        for day in picked:
            if day in A:
                num_a += sum(A[day])
                den_a += len(A[day])
            if day in B:
                num_b += sum(B[day])
                den_b += len(B[day])
        if den_a and den_b:
            diffs.append(num_a / den_a - num_b / den_b)
    if not diffs:
        return None
    diffs.sort()
    return {
        "low": diffs[int(0.025 * (len(diffs) - 1))],
        "high": diffs[int(0.975 * (len(diffs) - 1))],
    }


CONTRASTS = [
    ("above_flip_vs_below", lambda t: t["regime"] == "above", lambda t: t["regime"] == "below"),
    ("rejection_vs_push_through", lambda t: t["price_pattern"] == "rejection", lambda t: t["price_pattern"] == "push_through"),
    ("absorption_vs_not", lambda t: t["absorption"], lambda t: not t["absorption"]),
    ("delta_flip_vs_not", lambda t: t["delta_flip"], lambda t: not t["delta_flip"]),
    (
        "absorption_and_delta_flip_vs_not",
        lambda t: t["absorption"] and t["delta_flip"],
        lambda t: not (t["absorption"] and t["delta_flip"]),
    ),
    (
        "inside_value_vs_outside",
        lambda t: t["vp_location"] == "inside",
        lambda t: t["vp_location"] in ("above_vah", "below_val"),
    ),
    ("fast_vs_slow_approach", lambda t: t["speed_bucket"] == "fast", lambda t: t["speed_bucket"] == "slow"),
    ("open_vs_midday", lambda t: t["time_bucket"] == "open", lambda t: t["time_bucket"] == "midday"),
    ("flip_vs_call_wall", lambda t: t["level_id"] == "HVL", lambda t: t["level_id"] == "C1"),
    ("flip_vs_put_wall", lambda t: t["level_id"] == "HVL", lambda t: t["level_id"] == "P1"),
    ("gamma_positive_vs_negative", lambda t: t["gamma_sign"] == "positive", lambda t: t["gamma_sign"] == "negative"),
    (
        "flow_combo_vs_plain_when_above",
        lambda t: t["regime"] == "above" and t["absorption"] and t["delta_flip"],
        lambda t: t["regime"] == "above" and not (t["absorption"] and t["delta_flip"]),
    ),
    (
        "push_vs_rejection_when_below",
        lambda t: t["regime"] == "below" and t["price_pattern"] == "push_through",
        lambda t: t["regime"] == "below" and t["price_pattern"] == "rejection",
    ),
    (
        "above_vs_below_when_gamma_positive",
        lambda t: t["regime"] == "above" and t["gamma_sign"] == "positive",
        lambda t: t["regime"] == "below" and t["gamma_sign"] == "positive",
    ),
    (
        "above_vs_below_when_gamma_negative",
        lambda t: t["regime"] == "above" and t["gamma_sign"] == "negative",
        lambda t: t["regime"] == "below" and t["gamma_sign"] == "negative",
    ),
]


def evaluate_contrasts(touches, split):
    base = [
        t for t in touches
        if t["role"] == "scalp"
        and t["book"] == "all"
        and t["touch_kind"] == "wick"
        and t["split"] == split
    ]
    rows = []
    for name, pred_a, pred_b in CONTRASTS:
        a = [t for t in base if pred_a(t)]
        b = [t for t in base if pred_b(t)]
        ra = rate_reversal(a)
        rb = rate_reversal(b)
        diff = None if ra["rate"] is None or rb["rate"] is None else ra["rate"] - rb["rate"]
        rows.append({
            "name": name,
            "a": ra,
            "b": rb,
            "diff": diff,
        })
    return rows


def stable_findings(is_rows, oos_rows):
    oos_map = {row["name"]: row for row in oos_rows}
    found = []
    for row in is_rows:
        other = oos_map[row["name"]]
        if row["diff"] is None or other["diff"] is None:
            continue
        if row["diff"] == 0 or other["diff"] == 0:
            continue
        if (row["diff"] > 0) != (other["diff"] > 0):
            continue
        if min(row["a"]["n"], row["b"]["n"], other["a"]["n"], other["b"]["n"]) < CONTRAST_MIN_N:
            continue
        found.append({
            "name": row["name"],
            "is_diff": row["diff"],
            "oos_diff": other["diff"],
            "is_a": row["a"],
            "is_b": row["b"],
            "oos_a": other["a"],
            "oos_b": other["b"],
            "strength": min(abs(row["diff"]), abs(other["diff"])),
        })
    found.sort(key=lambda item: item["strength"], reverse=True)
    return found


def pick_examples(touches):
    """Concrete trainer days. Preference: 1-minute SPY or QQQ, resolved guides."""
    pool = [
        t for t in touches
        if t["role"] == "scalp" and t["book"] == "all" and t["touch_kind"] == "wick"
        and t["symbol"] in ("SPY", "QQQ") and t["primary"]
        and t["outcome_1r"] in ("reversal", "continuation")
    ]

    def top(pred, prefer_outcome, k=3):
        rows = [t for t in pool if pred(t) and t["outcome_1r"] == prefer_outcome and t["bar_minutes"] == 1]
        if len(rows) < k:
            rows = [t for t in pool if pred(t) and t["outcome_1r"] == prefer_outcome]
        rows.sort(key=lambda t: (t["date"], t["symbol"], t["minute"]))
        picked = []
        seen = set()
        for touch in rows:
            key = (touch["symbol"], touch["date"])
            if key in seen:
                continue
            seen.add(key)
            picked.append(example_row(touch))
            if len(picked) == k:
                break
        return picked

    return {
        "above_flip_reversal": top(lambda t: t["regime"] == "above", "reversal"),
        "below_flip_continuation": top(lambda t: t["regime"] == "below", "continuation"),
        "above_flip_that_broke": top(lambda t: t["regime"] == "above", "continuation"),
        "absorption_delta_flip_reversal": top(
            lambda t: t["absorption"] and t["delta_flip"], "reversal"
        ),
        "absorption_delta_flip_that_failed": top(
            lambda t: t["absorption"] and t["delta_flip"], "continuation"
        ),
        "break_and_hold": top(
            lambda t: t["accepted_break"] and t["held_break"] and t["supportive_delta"],
            "continuation",
        ),
        "break_and_hold_that_failed": top(
            lambda t: t["accepted_break"] and t["held_break"] and t["supportive_delta"],
            "reversal",
        ),
    }


def example_row(touch):
    return {
        "symbol": touch["symbol"],
        "date": touch["date"],
        "time_et": touch["time_et"],
        "minute": touch["minute"],
        "bar_minutes": touch["bar_minutes"],
        "level_id": touch["level_id"],
        "level_name": touch["level_name"],
        "level_price": round(touch["level_price"], 4),
        "approach": touch["approach"],
        "regime": touch["regime"],
        "hvl": None if touch["hvl"] is None else round(touch["hvl"], 4),
        "gamma_sign": touch["gamma_sign"],
        "outcome_1r": touch["outcome_1r"],
        "outcome_2r": touch["outcome_2r"],
        "absorption": touch["absorption"],
        "delta_flip": touch["delta_flip"],
        "delta_at_touch": round(touch["delta_at_touch"], 1),
        "delta_into_touch": round(touch["delta_into_touch"], 1),
        "vol_ratio": None if touch["vol_ratio"] is None else round(touch["vol_ratio"], 2),
        "price_pattern": touch["price_pattern"],
        "vp_location": touch["vp_location"],
        "poc": touch["poc"],
        "vah": touch["vah"],
        "val": touch["val"],
        "ref_price": round(touch["ref_price"], 4),
        "stop_price": round(touch["stop_price"], 4),
        "risk_bps": None if touch["risk_bps"] is None else round(touch["risk_bps"], 2),
        "speed_bucket": touch["speed_bucket"],
        "split": touch["split"],
        "o": touch["o"],
        "h": touch["h"],
        "l": touch["l"],
        "c": touch["c"],
        "volume": touch["volume"],
    }


def write_touches(path, touches):
    fields = [
        "symbol", "date", "split", "bar_minutes", "role", "book", "level_id", "level_name",
        "level_price", "primary", "minute", "time_et", "time_bucket", "touch_kind",
        "approach", "regime", "gamma_sign", "hvl", "snapshot_minute",
        "approach_speed_bps_per_min", "speed_bucket",
        "delta_at_touch", "delta_into_touch", "delta_into_bars", "cum_delta", "delta_unit",
        "delta_flip", "volume", "vol_ratio", "spike", "closed_back", "absorption",
        "price_pattern", "accepted_break", "held_break", "supportive_delta",
        "progress_bps", "bar_range_bps", "poc", "vah", "val", "vp_location", "level_vs_poc",
        "ref_price", "stop_price", "risk_bps", "outcome_1r", "outcome_2r",
    ]
    with path.open("w", newline="") as handle:
        writer = csv.DictWriter(handle, fieldnames=fields, extrasaction="ignore")
        writer.writeheader()
        for touch in touches:
            writer.writerow(touch)


def write_trades(path, trades):
    fields = [
        "rule", "management", "symbol", "date", "split", "bar_minutes", "level_id",
        "level_name", "level_price", "minute", "time_et", "direction", "regime",
        "gamma_sign", "approach", "absorption", "delta_flip", "vp_location", "hvl",
        "entry_minute", "entry", "stop", "risk", "risk_bps", "exit_minute", "exit",
        "exit_reason", "r", "saw_1r", "giveback_loss", "giveback_flat", "mfe_r",
        "ambiguous", "fallback_2r", "target",
    ]
    with path.open("w", newline="") as handle:
        writer = csv.DictWriter(handle, fieldnames=fields, extrasaction="ignore")
        writer.writeheader()
        for trade in trades:
            row = dict(trade)
            for key in ("entry", "stop", "exit", "risk", "r", "mfe_r", "level_price", "risk_bps", "target"):
                if row.get(key) is not None:
                    row[key] = round(float(row[key]), 6)
            writer.writerow(row)


def fmt_pct(value):
    if value is None:
        return "n/a"
    return f"{100 * value:.1f}%"


def fmt_r(value):
    if value is None:
        return "n/a"
    return f"{value:+.3f}R"


def print_report(results):
    print("\n=== TOUCHES ===")
    diag = results["diagnostics"]
    print(f"files {diag['files']} scalp dates {diag['scalp_dates']} ({diag['is_dates'][0]} .. {diag['is_dates'][-1]} in sample)")
    print(f"out of sample {diag['oos_dates'][0]} .. {diag['oos_dates'][-1]}  n={len(diag['oos_dates'])}")
    print(f"wick touches scalp/all {diag['wick_scalp_all']}  hourly wick {diag['wick_hourly']}")
    print("\n=== CONTRASTS (reversal rate A minus B) ===")
    for row in results["contrasts_is"]:
        oos = next(item for item in results["contrasts_oos"] if item["name"] == row["name"])
        print(
            f"{row['name']:42} IS {fmt_pct(row['diff']):>8} "
            f"(n {row['a']['n']}/{row['b']['n']})  "
            f"OOS {fmt_pct(oos['diff']):>8} (n {oos['a']['n']}/{oos['b']['n']})"
        )
    print("\n=== TRADES ===")
    print(f"{'rule':22} {'management':16} {'split':12} {'n':>5} {'win':>7} {'meanR':>8} {'dd':>7} {'give':>7} {'medRisk':>8}")
    for row in results["trade_table"]:
        print(
            f"{row['rule']:22} {row['management']:16} {row['split']:12} {row['stats']['n']:5d} "
            f"{fmt_pct(row['stats']['win_rate']):>7} {fmt_r(row['stats']['mean_r']):>8} "
            f"{row['stats']['max_dd_stacked']:7.2f} {fmt_pct(row['stats']['giveback_to_loss']):>7} "
            f"{row['stats']['median_risk_bps']:8.2f}"
        )
    winner = results["selection"]
    print("\nSELECTED", winner["rule"], winner["management"], "reason:", winner["reason"])


def main():
    assert_parity()
    files = sorted(DATA.glob("*/*.json"))
    all_touches = []
    day_bars = {}
    day_payloads = {}
    day_atrs = {}
    raw_signals = []
    zero_volume = 0
    positive_volume = 0
    by_res = defaultdict(int)
    cleaned_prints = []
    for path in files:
        payload, bars = load_day(path)
        if payload.get("sample") or not bars:
            continue
        by_res[int(payload.get("barMinutes") or 0)] += 1
        for item in payload.get("_cleaned_prints") or []:
            cleaned_prints.append({
                "symbol": payload.get("symbol"),
                "date": payload.get("date"),
                **item,
            })
        zero_volume += sum(1 for bar in bars if bar["v"] == 0)
        positive_volume += sum(1 for bar in bars if bar["v"] > 0)
        touches, atr_at = extract_touches(payload, bars)
        key = (payload.get("symbol"), payload.get("date"))
        day_bars[key] = bars
        day_payloads[key] = payload
        day_atrs[key] = atr_at
        all_touches.extend(touches)
        if int(payload.get("barMinutes") or 0) in (1, 5):
            for touch in touches:
                raw_signals.extend(signals_for(touch, bars))

    scalp_dates = sorted({
        t["date"] for t in all_touches if t["role"] == "scalp"
    })
    oos_n = max(1, round(0.30 * len(scalp_dates)))
    oos_dates = set(scalp_dates[-oos_n:])
    is_dates = set(scalp_dates[:-oos_n])
    for touch in all_touches:
        if touch["role"] != "scalp":
            touch["split"] = "coarse"
        elif touch["date"] in oos_dates:
            touch["split"] = "out_of_sample"
        else:
            touch["split"] = "in_sample"
    for sig in raw_signals:
        sig["split"] = "out_of_sample" if sig["date"] in oos_dates else "in_sample"

    signals = dedupe(raw_signals)
    trades = []
    # Simulate per day so level prices stay with that session.
    by_day = defaultdict(list)
    for sig in signals:
        by_day[(sig["symbol"], sig["date"])].append(sig)
    for key, sigs in by_day.items():
        trades.extend(run_trades(sigs, {key: day_bars[key]}, {key: day_payloads[key]}, {key: day_atrs[key]}))
    trades = add_playbook(trades)

    table = []
    for rule in RULES:
        for management in MANAGEMENTS:
            for split in ("in_sample", "out_of_sample"):
                subset = [t for t in trades if t["rule"] == rule and t["management"] == management and t["split"] == split]
                if not subset:
                    continue
                table.append({
                    "rule": rule,
                    "management": management,
                    "split": split,
                    "stats": summarize(subset),
                })

    eligible = []
    for rule in RULES:
        for management in MANAGEMENTS:
            subset = [t for t in trades if t["rule"] == rule and t["management"] == management and t["split"] == "in_sample"]
            stats = summarize(subset)
            if stats["n"] >= SELECT_FLOOR:
                eligible.append((stats["mean_r"], rule, management, stats["n"], SELECT_FLOOR))
    floor_used = SELECT_FLOOR
    reason = f"highest in-sample mean R among variants with at least {SELECT_FLOOR} in-sample trades"
    if len(eligible) < 3:
        eligible = []
        floor_used = SELECT_FLOOR_FALLBACK
        reason = (
            f"fewer than 3 variants had {SELECT_FLOOR} in-sample trades, so the floor dropped to "
            f"{SELECT_FLOOR_FALLBACK}, which was set before looking at out-of-sample results"
        )
        for rule in RULES:
            for management in MANAGEMENTS:
                subset = [t for t in trades if t["rule"] == rule and t["management"] == management and t["split"] == "in_sample"]
                stats = summarize(subset)
                if stats["n"] >= SELECT_FLOOR_FALLBACK:
                    eligible.append((stats["mean_r"], rule, management, stats["n"], floor_used))
    eligible.sort(reverse=True)
    if not eligible:
        selection = {"rule": None, "management": None, "reason": "no variant cleared the sample floor", "floor": floor_used}
    else:
        mean_r, rule, management, n, floor_used = eligible[0]
        selection = {
            "rule": rule,
            "management": management,
            "in_sample_mean_r": mean_r,
            "in_sample_n": n,
            "floor": floor_used,
            "reason": reason,
            "eligible_count": len(eligible),
            "positive_in_sample": mean_r > 0,
        }

    def pack(rule, management, split):
        subset = [t for t in trades if t["rule"] == rule and t["management"] == management and t["split"] == split]
        stats = summarize(subset)
        stats["bootstrap_mean_r"] = cluster_bootstrap_mean(subset)
        by_res = {}
        for minutes in (1, 5):
            chunk = [t for t in subset if t["bar_minutes"] == minutes]
            by_res[str(minutes)] = summarize(chunk)
        etf = [t for t in subset if t["symbol"] in ("SPY", "QQQ")]
        sized = [t for t in subset if t["risk_bps"] <= SCALP_RISK_BPS]
        return {
            "stats": stats,
            "by_resolution": by_res,
            "etf_only": summarize(etf),
            "risk_at_most_15bps": summarize(sized),
        }

    chosen = None
    if selection.get("rule"):
        chosen = {
            "in_sample": pack(selection["rule"], selection["management"], "in_sample"),
            "out_of_sample": pack(selection["rule"], selection["management"], "out_of_sample"),
        }

    is_contrasts = evaluate_contrasts(all_touches, "in_sample")
    oos_contrasts = evaluate_contrasts(all_touches, "out_of_sample")
    findings = stable_findings(is_contrasts, oos_contrasts)
    for finding in findings:
        name = finding["name"]
        pred_a, pred_b = next((a, b) for n, a, b in CONTRASTS if n == name)
        for label, split_name in (("is", "in_sample"), ("oos", "out_of_sample")):
            base = [
                t for t in all_touches
                if t["split"] == split_name and t["role"] == "scalp" and t["book"] == "all" and t["touch_kind"] == "wick"
            ]
            finding[f"{label}_bootstrap"] = bootstrap_rate_diff(
                [t for t in base if pred_a(t)],
                [t for t in base if pred_b(t)],
            )

    # Coarse hourly context: next-hour close, not an R trade.
    hourly = [t for t in all_touches if t["role"] == "coarse" and t["book"] == "all" and t["touch_kind"] == "wick"]
    hourly_resolved = rate_reversal(hourly)
    hourly_above = rate_reversal([t for t in hourly if t["regime"] == "above"])
    hourly_below = rate_reversal([t for t in hourly if t["regime"] == "below"])

    dte = [t for t in all_touches if t["role"] == "scalp" and t["book"] == "dte0" and t["touch_kind"] == "wick"]
    dte_regime = {}
    for split in ("in_sample", "out_of_sample"):
        chunk = [t for t in dte if t["split"] == split]
        above = rate_reversal([t for t in chunk if t["regime"] == "above"])
        below = rate_reversal([t for t in chunk if t["regime"] == "below"])
        dte_regime[split] = {
            "above": above,
            "below": below,
            "diff": None if above["rate"] is None or below["rate"] is None else above["rate"] - below["rate"],
        }

    # 2R check on the regime contrast, primary levels, so the 1R story is not the only cut.
    def two_r_rate(rows):
        resolved = [t for t in rows if t["outcome_2r"] in ("reversal", "continuation")]
        if not resolved:
            return {"rate": None, "n": 0}
        hits = sum(1 for t in resolved if t["outcome_2r"] == "reversal")
        return {"rate": hits / len(resolved), "n": len(resolved)}

    two_r = {}
    for split in ("in_sample", "out_of_sample"):
        base = [
            t for t in all_touches
            if t["split"] == split and t["role"] == "scalp" and t["book"] == "all" and t["touch_kind"] == "wick" and t["primary"]
        ]
        above = two_r_rate([t for t in base if t["regime"] == "above"])
        below = two_r_rate([t for t in base if t["regime"] == "below"])
        thick = [t for t in base if t["risk_bps"] is not None and t["risk_bps"] >= 5]
        above_thick = rate_reversal([t for t in thick if t["regime"] == "above"])
        below_thick = rate_reversal([t for t in thick if t["regime"] == "below"])
        two_r[split] = {
            "above": above,
            "below": below,
            "diff": None if above["rate"] is None or below["rate"] is None else above["rate"] - below["rate"],
            "primary_1r_above": rate_reversal([t for t in base if t["regime"] == "above"]),
            "primary_1r_below": rate_reversal([t for t in base if t["regime"] == "below"]),
            "thick_stop_1r_above": above_thick,
            "thick_stop_1r_below": below_thick,
            "thick_stop_diff": None if above_thick["rate"] is None or below_thick["rate"] is None else above_thick["rate"] - below_thick["rate"],
        }

    results = {
        "delta_unit": "ESTIMATED",
        "delta_method": (
            "Bar up/down volume, matching the GEX trainer estimatedFlow on "
            "cursor/gex-order-flow-ac03. Close above open is buy volume. Close below "
            "open is sell volume. A doji uses the tick rule against the prior close, "
            "otherwise half and half. Spikes at 8x the expanding median contribute 0."
        ),
        "volume_profile_method": (
            "Developing profile through the touch bar, matching the trainer volumeProfile: "
            "volume spread across the bar range, spikes left out, 70% value area."
        ),
        "diagnostics": {
            "files": len(files),
            "sessions_by_bar_minutes": dict(by_res),
            "zero_volume_bars": zero_volume,
            "positive_volume_bars": positive_volume,
            "scalp_dates": scalp_dates,
            "is_dates": [d for d in scalp_dates if d in is_dates],
            "oos_dates": [d for d in scalp_dates if d in oos_dates],
            "wick_scalp_all": sum(1 for t in all_touches if t["role"] == "scalp" and t["book"] == "all" and t["touch_kind"] == "wick"),
            "wick_hourly": len(hourly),
            "near_scalp_all": sum(1 for t in all_touches if t["role"] == "scalp" and t["book"] == "all" and t["touch_kind"] == "near_5bps"),
            "signals": len(signals),
            "trades": len(trades),
            "cleaned_bad_prints": cleaned_prints,
        },
        "hourly_context": {
            "note": "Hourly bars are coarse context. They are not used to choose a playbook.",
            "all": hourly_resolved,
            "above": hourly_above,
            "below": hourly_below,
        },
        "dte0_regime_robustness": dte_regime,
        "primary_level_regime_1r_and_2r": two_r,
        "contrasts_is": is_contrasts,
        "contrasts_oos": oos_contrasts,
        "stable_findings": findings,
        "trade_table": table,
        "selection": selection,
        "chosen": chosen,
        "examples": pick_examples(all_touches),
        "parameters": {
            "buffer_bps": BUFFER_BPS,
            "accept_bps": ACCEPT_BPS,
            "near_bps_recorded_not_used": NEAR_BPS,
            "absorb_volume_multiple": ABSORB_VOL_MULT,
            "lookback_minutes": LOOKBACK_MINUTES,
            "atr_period": ATR_PERIOD,
            "atr_mult": ATR_MULT,
            "partial": PARTIAL,
            "select_floor": SELECT_FLOOR,
            "select_floor_fallback": SELECT_FLOOR_FALLBACK,
            "contrast_min_n": CONTRAST_MIN_N,
            "same_bar_conflict": "stop fills",
            "entry": "next bar open after the signal is complete",
            "trade_book": "all",
            "trade_levels": ["P1", "C1", "HVL"],
        },
    }

    OUT_DIR.mkdir(parents=True, exist_ok=True)
    write_touches(OUT_DIR / "touches.csv", all_touches)
    write_trades(OUT_DIR / "trades.csv", trades)
    (OUT_DIR / "results.json").write_text(json.dumps(results, indent=2, default=str))
    print_report(results)
    print(f"\nWrote {OUT_DIR / 'touches.csv'}")
    print(f"Wrote {OUT_DIR / 'trades.csv'}")
    print(f"Wrote {OUT_DIR / 'results.json'}")


if __name__ == "__main__":
    main()
