import test from 'node:test';
import assert from 'node:assert/strict';
import { qualityMonitor } from '../js/r3d/quality.js';

function run(min, intervals, scale = 1, tier = 0) {
  const sample = qualityMonitor(min);
  const steps = [];
  for (const [seconds, count] of intervals) {
    for (let i = 0; i < count; i++) {
      const next = sample(seconds, scale, tier);
      if (!next) continue;
      ({ scale, tier } = next);
      steps.push([scale, tier]);
    }
  }
  return steps;
}

test('8 FPS lowers mobile resolution, then effects, without extra resize steps', () => {
  assert.deepEqual(run(0.6, [[0.125, 240]]), [
    [0.9, 0], [0.8, 0], [0.7, 0], [0.6, 0], [0.6, 1], [0.6, 2], [0.6, 3],
  ]);
});

test('desktop preserves its 80 percent minimum and recovers in reverse order', () => {
  assert.deepEqual(run(0.8, [[0.05, 400], [0.016, 1800]]), [
    [0.9, 0], [0.8, 0], [0.8, 1], [0.8, 2], [0.8, 3],
    [0.8, 2], [0.8, 1], [0.8, 0], [0.9, 0], [1, 0],
  ]);
});

test('occasional stalls at 30 FPS do not accumulate into a downgrade', () => {
  const sequence = Array.from({ length: 30 }, () => [[2, 1], [1 / 30, 30]]).flat();
  assert.deepEqual(run(0.6, sequence), []);
});
