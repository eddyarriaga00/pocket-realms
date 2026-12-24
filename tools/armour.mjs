import assert from 'node:assert/strict';
import {
  ARMOUR,
  afterArmour,
  wearArmour,
  wornArmour,
} from '../js/eclipse/armour.js';
const player = { hp: 60, maxHp: 100, stats: {} };
const hit = (n, cause = 'Monster attack', night = false) =>
  afterArmour(n, cause, player, night);
assert.equal(hit(10), 10);
assert.equal(wearArmour(player.stats, 'barkVest'), false);
player.stats.armour = Object.fromEntries(ARMOUR.map((a) => [a.id, true]));
assert.equal(wearArmour(player.stats, '__proto__'), false);
assert.equal(wornArmour(player.stats), undefined);
wearArmour(player.stats, 'barkVest');
assert.equal(hit(10), 9);
player.hp = 25;
assert.equal(hit(10), 7);
wearArmour(player.stats, 'ironCoat');
player.hp = 100;
assert.equal(hit(10, 'Combat'), 7);
wearArmour(player.stats, 'nightMantle');
assert.equal(hit(10), 9);
assert.equal(hit(10, 'Monster attack', true), 5);
for (const n of [0, 1, 2, 3, 5])
  assert.equal(hit(n, 'Combat', true), Math.min(n, 1));
for (const cause of ['Burning ground', 'Fall', 'Cold', 'Hunter'])
  assert.equal(hit(10, cause, true), 10);
assert.equal(
  wornArmour(JSON.parse(JSON.stringify(player.stats))).id,
  'nightMantle',
);
wearArmour(player.stats, 'nightMantle');
assert.equal(hit(10), 10);
assert.equal(player.maxHp, 100);
console.log(
  'Armour ownership, switching, time of day, health threshold and damage exclusions passed',
);
