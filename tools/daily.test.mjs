import test from 'node:test';
import assert from 'node:assert/strict';
import { initDaily } from '../js/daily.js';

function setup(t) {
  t.mock.timers.enable({ apis: ['Date', 'setTimeout'], now: new Date(2026, 11, 12, 23, 59, 58) });
  const P = { stats: {}, inv: { coin: 0 }, xp: 0, glass: 0, relics: [] };
  const noop = () => {};
  let saved;
  const reload = () => initDaily({
    P, save: () => { saved = structuredClone(P); },
    gainXP: n => { P.xp += n; }, glass: n => { P.glass += n; },
    relic: tier => P.relics.push(tier), shardCount: () => [P.stats.shards?.length || 0, 2],
    cash: String, sfx: noop, toast: noop, banner: noop, renderInv: noop,
    phoneBadge: noop, checkFeats: noop,
  });
  return { P, reload, snapshot: () => saved };
}

function list(keys) {
  return { day: new Date().toDateString(), list: keys.map(k => ({ k, base: 0, done: false })), bonus: false };
}

test('all four payouts and the bonus survive immediate reload exactly once', t => {
  const { P, reload, snapshot } = setup(t);
  P.stats.daily = list(['swap', 'foes', 'pet', 'race']);
  Object.assign(P.stats, { swaps: 4, kills: 8, petted: 2, races: 1 });
  reload().tick(1);
  assert.deepEqual(snapshot().relics, [2]);
  Object.assign(P, structuredClone(snapshot()));
  const daily = reload();
  daily.tick(1);
  t.mock.timers.tick(1700);
  daily.tick(1);
  assert.deepEqual([P.inv.coin, P.xp, P.glass, P.stats.comms, P.stats.dailyClears], [340, 210, 140, 4, 1]);
  assert.deepEqual(P.relics, [2]);
});

test('local midnight saves four new baselines before further gameplay', t => {
  const { P, reload, snapshot } = setup(t);
  const daily = reload();
  daily.tick(1);
  const before = P.stats.daily.day;
  Object.assign(P.stats, { swaps: 99, kills: 99, races: 99, petted: 99 });
  t.mock.timers.tick(2000);
  daily.tick(1);
  assert.notEqual(P.stats.daily.day, before);
  assert.equal(new Set(P.stats.daily.list.map(c => c.k)).size, 4);
  assert.deepEqual(snapshot()?.stats.daily, P.stats.daily);
  assert.equal(P.inv.coin, 0);
  assert.equal(reload().view(), daily.view());
});

test('a completed shard collection cannot block the bonus', t => {
  const { P, reload } = setup(t);
  P.stats.shards = [0, 1];
  P.stats.daily = list(['shard', 'pet', 'race', 'drive']);
  P.stats.daily.list[0].base = 2;
  reload().tick(1);
  assert(!P.stats.daily.list.some(c => c.k === 'shard'));
  assert.equal(new Set(P.stats.daily.list.map(c => c.k)).size, 4);
});

test('collecting the final shard still pays the original commission', t => {
  const { P, reload } = setup(t);
  P.stats.shards = [0, 1];
  P.stats.daily = list(['shard', 'pet', 'race', 'drive']);
  P.stats.daily.list[0].base = 1;
  reload().tick(1);
  assert.equal(P.stats.daily.list[0].done, true);
  assert.equal(P.inv.coin, 45);
});
