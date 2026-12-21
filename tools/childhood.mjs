import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {CHILD, childGoal, homecoming, hunterPace} from '../js/eclipse/childhood.js';

const ride = CHILD.findIndex(b => b.ride);
const hints = CHILD[ride].pts.map(([x,y], i) => {
  const g = childGoal({child:{beat:ride,i}});
  assert.deepEqual([g.x,g.y], [16*x,16*y]);
  assert.ok(g.hint.length < 80);
  return g.hint;
});
assert.equal(new Set(hints).size, 4);
assert.match(hints.at(-1), /west/);

const ending = CHILD.find(b => b.returnHome);
for (const [tin, shot] of [['tin','bell'], ['mother','home']]) {
  const pages = homecoming(ending, {said:{tin}});
  assert.equal(pages[1][0], shot);
  assert.equal(pages.at(-1), ending.lines.at(-1));
}
assert.equal(homecoming(ending, {}), ending.lines);
assert.equal(ending.lines.length, 2);
assert.equal(hunterPace(0,4,8,null,false,0), 0);
assert.equal(hunterPace(.3,4,8,null,false,0), .55);
assert.ok(hunterPace(1,4,8,null,false,0) > 4);
assert.equal(hunterPace(0,0,8,null,true,1), 0);
assert.ok(hunterPace(0,0,8,null,true,0) > 0);
assert.equal(hunterPace(0,0,8,{},false,0), 5.4);

// Run the menu renderers without booting WebGL.
const game = readFileSync(new URL('../js/game.js', import.meta.url),'utf8');
const start = game.indexOf('function kidProfile()');
const end = game.indexOf('\n}',game.indexOf('function kidPockets()'))+2;
const child = {};
const {kidProfile,kidPockets} = runInNewContext(game.slice(start,end)+'\n({kidProfile,kidPockets})',{
  P:{stats:{lostForest:{child}},look:{}}, childBeat:()=>CHILD[child.beat],
  CH3_AT:CHILD.findIndex(b=>b.n===3), CH2_AT:CHILD.findIndex(b=>b.n===2),
  GRAVES_AT:CHILD.findIndex(b=>b.graves), kidCard:(name,text)=>name+' '+text,
  ageLabel:()=>'', heroIcon:()=>'', heroAge:()=>7
});
for (const [i,b] of CHILD.entries()) {
  child.beat=i;
  assert.equal(kidPockets().includes('Brass bell'), !!b.hunter || i>=CHILD.findIndex(x=>x.age===11));
  assert.equal(kidProfile().includes('You went back to the crossing alone.'), !!b.graves);
  if (b.returnHome) assert.match(kidProfile(),/This evening/);
  if (b.ride) assert.doesNotMatch(kidProfile(),/Soup, and tea/);
}
console.log('Childhood goals, choices, hearing and all 23 menu states passed.');
