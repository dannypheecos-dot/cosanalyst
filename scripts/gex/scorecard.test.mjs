import assert from "node:assert/strict";
import test from "node:test";
import { defaultGuides, scoreManagedCall, summarizeScorecard } from "../../public/tools/gex-trainer/rules.mjs";

test("a stop before +1R is a full loss and the same bar cannot also count as +1R", () => {
  const bars = [
    { m: 600, o: 101, h: 101.2, l: 99, c: 99.4, v: 10 },
  ];
  const read = scoreManagedCall(bars, {
    side: "long", entry: 100, stop: 99, target: 102, houseRule: true, fromMinute: 600,
  });
  assert.equal(read.outcome, "stopped");
  assert.equal(read.r, -1);
  assert.equal(read.saw1r, false);
  assert.equal(read.giveback, false);
});

test("the house rule scratches a trade that returns to the entry after +1R", () => {
  const bars = [
    { m: 601, o: 100, h: 101.1, l: 99.8, c: 101, v: 10 },
    { m: 602, o: 101, h: 101.2, l: 100, c: 100.2, v: 10 },
  ];
  const read = scoreManagedCall(bars, {
    side: "long", entry: 100, stop: 99, target: 102, houseRule: true, fromMinute: 601,
  });
  assert.equal(read.outcome, "scratched");
  assert.equal(read.r, 0);
  assert.equal(read.saw1r, true);
  assert.equal(read.giveback, false);
});

test("a 2R target fills after the stop has moved to the entry", () => {
  const bars = [
    { m: 601, o: 100, h: 101, l: 99.7, c: 100.8, v: 10 },
    { m: 602, o: 100.8, h: 102.1, l: 100.4, c: 102, v: 10 },
  ];
  const read = scoreManagedCall(bars, {
    side: "long", entry: 100, stop: 99, target: 102, houseRule: true, fromMinute: 601,
  });
  assert.equal(read.outcome, "2R hit");
  assert.equal(read.r, 2);
});

test("without the house rule a trade that reached +1R and then stopped is a winner turned loser", () => {
  const bars = [
    { m: 601, o: 100, h: 101, l: 99.7, c: 100.8, v: 10 },
    { m: 602, o: 100.8, h: 100.9, l: 98.9, c: 99, v: 10 },
  ];
  const read = scoreManagedCall(bars, {
    side: "long", entry: 100, stop: 99, target: 102, houseRule: false, fromMinute: 601,
  });
  assert.equal(read.outcome, "stopped");
  assert.equal(read.r, -1);
  assert.equal(read.giveback, true);
});

test("an unfinished replay stays open until the session ends", () => {
  const bars = [{ m: 601, o: 100, h: 100.4, l: 99.6, c: 100.2, v: 10 }];
  const open = scoreManagedCall(bars, {
    side: "long", entry: 100, stop: 99, target: 102, houseRule: true, fromMinute: 601,
  });
  assert.equal(open.outcome, "open");
  assert.equal(open.resolved, false);
  const marked = scoreManagedCall(bars, {
    side: "long", entry: 100, stop: 99, target: 102, houseRule: true, fromMinute: 601, sessionDone: true,
  });
  assert.equal(marked.outcome, "marked");
  assert.ok(marked.r > 0 && marked.r < 1);
});

test("the session close after +1R and before 2R is a 1R hit", () => {
  const bars = [{ m: 601, o: 100, h: 101.2, l: 99.8, c: 101.1, v: 10 }];
  const read = scoreManagedCall(bars, {
    side: "long", entry: 100, stop: 99, target: 102, houseRule: true, fromMinute: 601, sessionDone: true,
  });
  assert.equal(read.outcome, "1R hit");
  assert.ok(Math.abs(read.r - 1.1) < 1e-9);
});

test("default guides put the stop past the wick and the target two R away", () => {
  const guides = defaultGuides({ o: 101, h: 101.2, l: 99.5, c: 100.5 }, 100, "long");
  assert.ok(guides.stop < 99.5);
  assert.ok(Math.abs((guides.target - guides.entry) - 2 * (guides.entry - guides.stop)) < 1e-9);
});

test("summary stats separate fades from breaks and count givebacks", () => {
  const stats = summarizeScorecard([
    { setup: "fade", flipSide: "above", levelName: "put wall", resolved: true, r: 2, saw1r: true, giveback: false },
    { setup: "fade", flipSide: "above", levelName: "put wall", resolved: true, r: 0, saw1r: true, giveback: false },
    { setup: "break", flipSide: "below", levelName: "call wall", resolved: true, r: -1, saw1r: true, giveback: true },
    { setup: "break", flipSide: "below", levelName: "call wall", resolved: false, r: null, saw1r: false, giveback: false },
  ]);
  const all = stats.find((row) => row.label === "All calls");
  const fade = stats.find((row) => row.label === "Fade");
  const broke = stats.find((row) => row.label === "Break");
  assert.equal(all.count, 3);
  assert.equal(all.winRate, 1 / 3);
  assert.equal(all.givebacks, 1);
  assert.equal(all.saw1r, 3);
  assert.equal(fade.count, 2);
  assert.equal(fade.winRate, 0.5);
  assert.equal(broke.averageR, -1);
});
