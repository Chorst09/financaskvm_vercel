import test from "node:test";
import assert from "node:assert/strict";
import { pieWallPaths, prismGeometry } from "./chart-geometry";

test("3D bars preserve the scaled bounds of positive and negative financial values", () => {
  const positive = prismGeometry(10, 20, 30, 80);
  assert.deepEqual(positive?.front, { x: 10, y: 20, width: 30, height: 80 });
  const negative = prismGeometry(10, 100, 30, -80);
  assert.deepEqual(negative?.front, positive?.front);
  const horizontal = prismGeometry(100, 10, -80, 30, true);
  assert.deepEqual(horizontal?.front, { x: 20, y: 10, width: 80, height: 30 });
});

test("zero and invalid bars cannot become artificial columns", () => {
  assert.equal(prismGeometry(0, 0, 30, 0), null);
  assert.equal(prismGeometry(0, 0, 0, 30), null);
  assert.equal(prismGeometry(0, NaN, 30, 40), null);
});

test("single-category pies have complete curved walls in both winding directions", () => {
  for (const [start, end] of [[0, 360], [90, -270], [90, 450], [360, 0]]) {
    const paths = pieWallPaths(150, 150, 45, 100, start, end, 18);
    assert.ok(paths && paths.length >= 2);
    assert.ok(paths.every(path => path.includes(" A ") && !/NaN|Infinity/.test(path)));
  }
});

test("solid pies need no inner wall and slices expose only visible curved walls", () => {
  const solid = pieWallPaths(0, 0, 0, 100, 0, 360, 18);
  assert.equal(solid?.length, 1);
  const slice = pieWallPaths(150, 150, 45, 100, -20, -110, 18);
  assert.equal(slice?.length, 1);
  assert.ok(slice?.every(path => !/NaN|Infinity/.test(path)));
});

test("empty and invalid pie values never produce SVG paths", () => {
  assert.equal(pieWallPaths(0, 0, 0, 0, 0, 360, 18), null);
  assert.equal(pieWallPaths(0, 0, 0, 100, 30, 30, 18), null);
  assert.equal(pieWallPaths(0, 0, 120, 100, 0, 360, 18), null);
  assert.equal(pieWallPaths(0, 0, 0, Infinity, 0, 360, 18), null);
});
