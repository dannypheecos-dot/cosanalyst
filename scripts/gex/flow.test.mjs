import assert from "node:assert/strict";
import test from "node:test";
import { estimatedFlow, touchFlow, volumeProfile } from "../../public/tools/gex-trainer/rules.mjs";

test("up candle is estimated buy volume and down candle is estimated sell volume", () => {
  const rows = estimatedFlow([
    { m: 570, o: 10, h: 11, l: 9, c: 11, v: 100 },
    { m: 571, o: 11, h: 11, l: 9, c: 9, v: 40 },
    { m: 572, o: 9, h: 9, l: 9, c: 9, v: 10 },
  ]);
  assert.equal(rows[0].buy, 100);
  assert.equal(rows[0].delta, 100);
  assert.equal(rows[1].sell, 40);
  assert.equal(rows[1].delta, -40);
  assert.equal(rows[1].cumDelta, 60);
  assert.equal(rows[2].buy, 5);
  assert.equal(rows[2].sell, 5);
  assert.equal(rows.every((row) => row.estimated), true);
});

test("volume profile puts the point of control on the heaviest price", () => {
  const profile = volumeProfile([
    { m: 570, o: 100, h: 101, l: 99, c: 100, v: 10 },
    { m: 571, o: 100, h: 100.2, l: 99.8, c: 100, v: 90 },
  ]);
  assert.ok(profile.poc >= 99.5 && profile.poc <= 100.5);
  assert.ok(profile.val <= profile.poc);
  assert.ok(profile.vah >= profile.poc);
  assert.ok(profile.total > 90);
});

test("a close back through the level is absorption and the guide ignores the future until later bars exist", () => {
  const bars = [
    { m: 570, o: 102, h: 103, l: 99.8, c: 101, v: 10 },
    { m: 571, o: 101, h: 101, l: 99, c: 99.5, v: 10 },
  ];
  const first = touchFlow([bars[0]], 0, 100, "above");
  assert.equal(first.pressure, "absorption");
  assert.equal(first.guide, "still ahead");
  const later = touchFlow(bars, 0, 100, "above");
  assert.equal(later.guide, "guide stopped");
});

test("a volume spike is left out of delta", () => {
  const bars = [];
  for (let i = 0; i < 20; i++) bars.push({ m: 570 + i, o: 10, h: 11, l: 9, c: 11, v: 100 });
  bars.push({ m: 590, o: 11, h: 11, l: 9, c: 9, v: 8000 });
  const rows = estimatedFlow(bars);
  assert.equal(rows.at(-1).spike, true);
  assert.equal(rows.at(-1).delta, 0);
  assert.equal(rows.at(-1).cumDelta, 2000);
});

test("a push through from below aims the continuation guide further up", () => {
  const read = touchFlow([
    { m: 570, o: 99, h: 101.2, l: 98.5, c: 101, v: 10 },
  ], 0, 100, "below");
  assert.equal(read.pressure, "push-through");
  assert.equal(read.stance, "continuation");
  assert.ok(read.stop < read.entry);
  assert.ok(read.target > read.entry);
});

test("one later candle that contains both the stop and the target is unclear", () => {
  const bars = [
    { m: 570, o: 101, h: 101, l: 100, c: 100.5, v: 8 },
    { m: 571, o: 100.5, h: 110, l: 90, c: 105, v: 8 },
  ];
  assert.equal(touchFlow(bars, 0, 100, "above").guide, "unclear");
});
