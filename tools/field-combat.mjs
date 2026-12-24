import assert from 'node:assert/strict';
import {
  fieldChain,
  wildFoe,
  witnessLoss,
  retreat,
} from '../js/eclipse/field-combat.js';
const links = fieldChain();
function strike(t, hit = true, id = 'blade') {
  const link = links.start(t, id);
  links.finish(t, 0.3, link, hit);
  return link?.name || '-';
}
assert.deepEqual(
  [0, 0.3, 0.6, 1, 1.3, 1.6].map((t) => strike(t)),
  ['-', '-', '-', 'Reaping Arc', 'Bell Breaker', '-'],
);
links.dash(2);
assert.equal(strike(2.3), 'Briar Cross');
strike(3);
strike(3.4);
strike(3.8, false);
assert.equal(strike(4.2), '-');
strike(4.5);
strike(4.8);
assert.equal(strike(5.1, true, 'fist'), '-');
links.dash(5.2);
assert.equal(strike(6.2, true, 'fist'), '-');
const foe = () => ({ kind: 'wolf', state: 'lunge', x: 20, y: 0 });
const fallen = foe(),
  wolf = foe();
for (const key of [
  'elite',
  'rare',
  'wb',
  'hunter',
  'forestShade',
  'trial',
  'great',
  'raid',
  'fromBoss',
  'warden',
])
  assert.ok(!wildFoe({ ...foe(), [key]: true }));
for (const kind of ['hare', 'thug', 'drone']) assert.ok(!wildFoe({ kind }));
assert.deepEqual(
  [1, 5, 10, 12].map((t) => witnessLoss(wolf, fallen, t, 140)),
  [false, false, false, true],
);
assert.equal(wolf.state, 'stalk');
assert.ok(!witnessLoss(wolf, fallen, 13, 140));
const far = { ...foe(), x: 200 };
for (let t = 1; t <= 3; t++) assert.ok(!witnessLoss(far, fallen, t, 140));
for (const hz of [20, 30, 60, 120]) {
  const e = { ...wolf };
  const move = (a, x, y) => {
    a.x += x;
    a.y += y;
    return true;
  };
  for (let i = 0; i < hz * 3; i++) {
    if (e.fear > 0) retreat(e, { x: 0, y: 0 }, 1 / hz, move);
    if (i < hz * 0.25) assert.equal(e.x, 20);
  }
  assert.equal(e.fear, 0);
  assert.ok(e.x > 150 && e.x < 164);
}
console.log(
  'Field links, dash, broken chains, local fear, resistance and recovery passed',
);
