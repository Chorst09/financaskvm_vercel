import test from "node:test";
import assert from "node:assert/strict";
import { formatLike, parseNumberPattern } from "./count-up";

test("count-up reads Brazilian currency and rebuilds it with the same format", () => {
  const p = parseNumberPattern("R$ 12.345,67");
  assert.ok(p);
  assert.equal(p.value, 12345.67);
  assert.equal(p.decimals, 2);
  assert.equal(formatLike(p.value, p, true), "12.345,67");
  assert.equal(formatLike(1234.5, p, true), "1.234,50");
});

test("count-up reads percentages with a dot decimal and plain integers", () => {
  const a = parseNumberPattern("99.9%");
  assert.ok(a);
  assert.equal(a.value, 99.9);
  assert.equal(formatLike(50, a, false), "50.0");

  const b = parseNumberPattern("+32%");
  assert.ok(b);
  assert.equal(b.value, 32);
  assert.equal(b.index, 1);
  assert.equal(formatLike(7.6, b, false), "8");
});

test("count-up treats a three-digit group as thousands, not decimals", () => {
  const p = parseNumberPattern("R$ 1.500");
  assert.ok(p);
  assert.equal(p.value, 1500);
  assert.equal(p.decimals, 0);
  assert.equal(formatLike(900, p, true), "900");
});

test("count-up keeps negative values formatted", () => {
  const p = parseNumberPattern("R$ 0,00");
  assert.ok(p);
  assert.equal(formatLike(-1234.5, p, true), "-1.234,50");
});
