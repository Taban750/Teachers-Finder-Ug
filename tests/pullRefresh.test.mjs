import test from 'node:test';
import assert from 'node:assert/strict';
import { pullCurve, pullDistance, pullPosition, READY_DISTANCE } from '../src/lib/pullRefresh.ts';

test('pull distance grows smoothly and reaches the release threshold', () => {
  assert.equal(pullDistance(-20), 0);
  assert.equal(pullDistance(8), 0);
  assert.ok(pullDistance(60) < READY_DISTANCE);
  assert.ok(pullDistance(150) >= READY_DISTANCE);
  assert.ok(pullDistance(10000) <= 150);
});

test('the curve follows the finger while keeping its center on screen', () => {
  assert.equal(pullPosition(0, 375), 0.22);
  assert.equal(pullPosition(375, 375), 0.78);
  assert.equal(pullPosition(187.5, 375), 0.5);
  assert.notEqual(pullCurve(80, 0.3), pullCurve(80, 0.7));
  assert.notEqual(pullCurve(20, 0.5), pullCurve(80, 0.5));
});
