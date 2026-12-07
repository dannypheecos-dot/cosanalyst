import assert from "node:assert/strict";
import test from "node:test";
import {
  bookFromContracts,
  contractGex,
  parseContract,
  sessionDateFromChainTimestamp,
} from "./cboe-gex.mjs";

test("parses a Cboe contract symbol", () => {
  const parsed = parseContract("SPY261204C00700000");
  assert.deepEqual(parsed, { root: "SPY", expiry: "2026-12-04", call: true, strike: 700 });
  assert.equal(parseContract("B1SPY261204P00695000").root, "B1SPY");
  assert.equal(parseContract("nope"), null);
});

test("chain timestamp in UTC lands on the New York session date", () => {
  assert.equal(sessionDateFromChainTimestamp("2026-12-05 01:05:20"), "2026-12-04");
});

test("puts subtract and dead contracts contribute nothing", () => {
  assert.ok(contractGex(0.01, 10, 100, true) > 0);
  assert.ok(contractGex(0.01, 10, 100, false) < 0);
  assert.equal(contractGex(0, 10, 100, true), 0);
  assert.equal(contractGex(0.01, 0, 100, true), 0);
});

test("walls and the flip come from a tiny book", () => {
  const spot = 100;
  const contracts = [
    { option: "SPY261204P00098000", gamma: 0.02, open_interest: 100 },
    { option: "SPY261204C00102000", gamma: 0.02, open_interest: 200 },
    { option: "B1SPY261204C00120000", gamma: 1, open_interest: 5000 },
  ];
  const book = bookFromContracts(contracts, spot, ["SPY"]);
  assert.equal(book.levels.P1.strike, 98);
  assert.equal(book.levels.C1.strike, 102);
  assert.equal(book.levels.HVL.strike, 102);
  assert.ok(book.netGex > 0);
  assert.equal(book.levels.C2, undefined);
});
