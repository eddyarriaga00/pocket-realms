import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {checkpoint} from '../js/checkpoint.js';
import {tempo,beatPower} from '../js/eclipse/tempo.js';
import {
  SWORDS, LEAD, equippedSword, restoreSwords, seekSword, swordPerk, swordRack, wieldSword,
} from '../js/eclipse/swords.js';
import {storage} from '../js/containers.js';

assert.ok(SWORDS.length >= 6);
for (const key of ['id', 'name', 'boon'])
  assert.equal(new Set(SWORDS.map(s => s[key])).size, SWORDS.length);
assert.equal(new Set(SWORDS.map(s => Object.keys(s.perk)[0])).size, SWORDS.length);

// Old saves stay untouched until a find, and the menu renders without a record.
const old = {hone: 2};
restoreSwords(old);
assert.deepEqual(old, {hone: 2});
assert.deepEqual(swordPerk(equippedSword(old)), {});
assert.equal(wieldSword(old, 'heron'), false);
assert.match(swordRack(old, 'Iron Blade'), /0 \/ 8/);
assert.deepEqual(old, {hone: 2});

// Unlucky searching still earns every sword, once each.
const stats = {};
const never = () => .999999;
for (let i = 1; i < LEAD; i++) assert.equal(seekSword(stats, 'stop', never), null);
assert.equal(stats.swords.lead, LEAD - 1);
assert.ok(seekSword(stats, 'stop', never).from.includes('stop'));
assert.equal(stats.swords.lead, 0);
for (let i = 0; i < LEAD * SWORDS.length; i++) seekSword(stats, 'stop', never);
assert.equal(stats.swords.own.length, SWORDS.length);
assert.equal(new Set(stats.swords.own).size, SWORDS.length);
assert.equal(seekSword(stats, 'boss', () => 0), null);
assert.equal(seekSword({}, 'deposit', () => 0), null);

// A first cache is dependable even for a returning player with bad luck.
const returning={hone:3};
assert.ok(seekSword(returning,'cache',never).from.includes('cache'));
assert.equal(seekSword(returning,'cache',never),null);
assert.equal(returning.hone,3);
assert.equal(returning.swords.cur,null);
// Every source can find something fitting by chance.
for (const source of ['remains', 'stop', 'storage', 'cache', 'boss']) {
  assert.ok(seekSword({}, source, () => 0).from.includes(source), source);
}

assert.equal(wieldSword(stats, '__proto__'), false);
assert.equal(wieldSword(stats, 'glassfang'), true);
assert.equal(swordPerk(equippedSword(stats)).crit, .12);
assert.equal(equippedSword(JSON.parse(JSON.stringify(stats))).id, 'glassfang');
wieldSword(stats, '');
assert.equal(equippedSword(stats), undefined);
assert.equal(stats.swords.own.length, SWORDS.length);

for (const bad of [false, 'x', [], {own: 'heron', lead: -4}, {own: ['nope'], cur: 'heron', lead: 1e9}]) {
  const s = {swords: bad};
  restoreSwords(s);
  assert.equal(s.swords.cur, null);
  assert.deepEqual(s.swords.own, []);
  assert.ok(s.swords.lead >= 0 && s.swords.lead < LEAD);
}
const dupes = {swords: {own: ['heron', 'heron', 'gone'], cur: 'heron', lead: 3}};
restoreSwords(dupes);
assert.deepEqual(dupes.swords, {own: ['heron'], cur: 'heron', lead: 3});

// Taking a container one slot at a time counts as a single search.
let click, finds = 0;
globalThis.document = {
  createElement: () => ({setAttribute() {}, showModal() {}, close() {}, querySelector: () => null,
    addEventListener(type, fn) { if (type === 'click') click = fn; }}),
  body: {append() {}},
};
const loot = storage({P: {x: 0, y: 0, stats: {}}, T: 16, day: () => 1, home: () => null, room: () => null,
  ready: () => true, icons: {}, names: {}, grant() {}, found: () => finds++, checkpoint() {}, pause() {}, resume() {}});
loot.open(loot.action({lootId: 'test', model: 'sedan', x: 0, y: 0}).fixture);
const press = bit => click({detail: 1, target: {closest: () => ({hasAttribute: () => false, dataset: {bit}})}});
press('1');
press('2');
press('3');
assert.equal(finds, 1);

// A checkpoint round trip keeps the collection, and a reload can't repeat a find.
const player = {stats: {}, floors: {}};
seekSword(player.stats, 'boss', () => 0);
wieldSword(player.stats, player.stats.swords.own[0]);
const saved = JSON.parse(JSON.stringify(checkpoint(player, {t: 0, day: 1}, 1, {}, [])));
restoreSwords(saved.stats);
assert.deepEqual(saved.stats.swords, player.stats.swords);
assert.notEqual(seekSword(saved.stats, 'boss', () => 0).id, player.stats.swords.cur);

// Run the shipped combat functions, with everything unrelated stubbed out.
const game = readFileSync(new URL('../js/game.js', import.meta.url), 'utf8');
// A one-line function closes on its first line. Others close at the margin.
const source = name => game.match(new RegExp(`^function ${name}\\((?:[^\\n]*\\}$|.*?^\\}$)`, 'ms'))[0];
const names = ['swordsOpen', 'wornSword', 'findSword', 'attack', 'doAttack', 'resolveMelee'];
function world(state = {}) {
  const stub = new Proxy(function () {}, {
    get: (_, key) => key === Symbol.toPrimitive ? () => 0 : key === Symbol.iterator ? [][key].bind([]) : stub,
    apply: () => undefined,
  });
  const spent = [], hits = [], found = [];
  const P = {x: 0, y: 0, angle: 0, atkCd: 0, atkT: 0, comboT: 0, combo: 0, dashT: 0, lvl: 1, blade: 3,
    hp: 50, maxHp: 100, charge: 0, wep: 'blade', stats: {swords: {own: ['glassfang', 'reedwhistle'], cur: 'reedwhistle', lead: 0}}};
  const scope = {
    P, spent, hits, found, stub, beat: tempo(), beatPower, Math, Object, Set, equippedSword, swordPerk, seekSword,
    inTale: () => true, childActive: () => false, beforeSword: () => false,
    FLOOR: 2, BLADE_DMG: [0, 2, 3, 4, 5, 7], EL: {}, clock: {night: false}, duel: null, rivals: {}, G3: {},
    CH: {}, ROOM: {}, input: {}, BUS: {}, CAB: {}, MONO: {}, WHEEL: {}, BALLOON: {}, enemies: [], started: true, paused: false, buildOn: false, kitPlan: null, activeStroke: null,
    WEP: {blade: {melee: 1}}, curW: () => ({melee: 1}), wepId: () => 'blade',
    spend: n => (spent.push(n), true), fieldTiming: () => false, fieldCombat: () => false,
    bossPoint: () => null, practice: () => false, winterGoal: () => null, aimTarget: () => null,
    defence: {answer: () => null}, HUNT: {press: () => false, busy: () => false},
    BRAWL: {counter: () => false, finisher: () => false, finisherTarget: () => null},
    PARTY: {el: () => null, talK: () => 1, resoAtk: () => 1}, pdK: () => 1, RELIC: {atk: () => 0, cr: () => 0, cdK: () => 0}, SKATE: {}, PK: {plunge: () => false},
    pathDmg: () => 1, path: () => '', perk: () => false, bonus: () => 0, WISH: {dmgK: () => 1},
    meleeDamage: (e, n) => (hits.push(n), e.hp -= n, e.dead = e.hp <= 0, true),
    nearObjects() {}, ...state,
  };
  scope.RELIC.atkK = scope.RELIC.finK = () => 1;
  const all = new Proxy(scope, {has: (_, key) => key !== 'source', get: (o, key) => typeof key === 'symbol' ? undefined : key in o ? o[key] : key in globalThis ? globalThis[key] : stub});
  const run = new Function('scope', `with(scope){${names.map(source).join('\n')}\nreturn {${names}}}`)(all);
  return {...run, P, scope, spent, hits, found};
}
const foe = () => ({x: 11, y: -5, hp: 1000});

const open = world();
open.doAttack();
assert.equal(open.P.atkCd, .25 * .88);
for (const state of [{inTale: () => false}, {childActive: () => true}, {beforeSword: () => true}]) {
  const shut = world(state);
  assert.equal(shut.wornSword(), undefined);
  shut.doAttack();
  assert.equal(shut.P.atkCd, .25);
  shut.findSword('boss');
  assert.equal(shut.P.stats.swords.own.length, 2);
}

// Free roam is eligible once the story blade is in hand.
const roam = world({exploringEclipse: () => true});
roam.findSword('boss');
assert.equal(roam.P.stats.swords.own.length, 3);

// A swing that started with Reedwhistle gets none of Glassfang's crit at contact.
const swing = world({Math: Object.assign(Object.create(Math), {random: () => .15})});
const reed = swing.wornSword();
for (const [sword, damage] of [[reed, 4], [undefined, 4]]) {
  wieldSword(swing.P.stats, 'glassfang');
  swing.scope.enemies = [foe()];
  swing.resolveMelee('blade', false, 0, 11, -1, 16, false, {sword});
  assert.equal(swing.hits.pop(), damage);
}
swing.scope.enemies = [foe()];
swing.resolveMelee('blade', false, 0, 11, -1, 16, false, null);
assert.equal(swing.hits.pop(), 8);

// Sparring uses its own strike and cost, whatever sword is worn.
let struck = 0;
const ring = world({rivals: {fighting: true, ring: {foe: {x: 10, y: 0}}, strike: () => struck++}, morningPostInReach: () => null,
  faceAngle: () => 'right'});
ring.attack();
assert.equal(struck, 1);
assert.deepEqual(ring.spent, [9]);
assert.equal(ring.P.atkCd, .52);
console.log('swords ok');
