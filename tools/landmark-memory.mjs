// Map notes must not invent a choice, or a collapse that isn't on screen.
import assert from 'node:assert/strict';
import {landmarkNote} from '../js/eclipse/atlas.js';
import {collapsedHome} from '../js/eclipse/house-fall.js';
import {chapterDoor} from '../js/eclipse/interiors.js';

const slot=state=>({campaign:true,edition:1,mode:'standard',age:12,dawn:{intro:1},seen:{},...state});
function note(id,f){
  const before=structuredClone(f),text=landmarkNote(id,f)[1];
  assert.deepEqual(f,before,'reading the map changes nothing');
  return text;
}
for(const mode of ['standard','hardcore'])for(const step of [2,5,8]){
  const at=farewell=>note('beacon',slot({mode,step,seen:farewell===undefined?{}:{farewell}}));
  const plain=at(undefined);
  assert.match(plain,/keeper’s oath/);
  assert.equal(at(false),plain);
  for(const value of [true,'unknown','toString',1])assert.equal(at(value),'You made it to the birches.',String(value));
  assert.match(at('wrist'),/around your wrist/);
  assert.match(at('wick'),/burns in the wick/);
}

const fallen=/floor gave way.*porch still stands/;
const door=f=>chapterDoor({x:440.5*16,y:201.9*16,stats:{lostForest:f}},16,false);
for(const extra of [{},{beganAt:12,season:'winter'},{seen:{farewell:true}}]){
  assert.match(note('cottage',slot({step:2,...extra,seen:{}})),/north window/);
  for(const f of [slot({step:2,...extra,seen:{farewell:true}}),slot({step:3,...extra}),slot({step:4,...extra})]){
    assert.ok(collapsedHome(f));
    assert.match(note('cottage',f),fallen);
  }
  const morning=slot({step:5,...extra});
  assert.ok(!collapsedHome(morning));
  assert.ok(door(morning));
  assert.match(note('cottage',morning),/Choose Inside.*bed.*notebook/);
}
// A held page or a detour closes the door, so the map does not offer it.
for(const state of [{line:1},{away:true}]){
  const f=slot({step:5,...state});
  assert.ok(!door(f));
  assert.doesNotMatch(note('cottage',f),/Choose Inside|porch|shelter/);
}
// Older slots without a dawn record show the same collapse.
for(const state of [{step:2,seen:{farewell:true}},{step:3},{step:4}]){
  const f=slot({...state,dawn:undefined});
  assert.ok(collapsedHome(f));
  assert.match(note('cottage',f),fallen);
}
assert.match(note('cottage',slot({step:2,dawn:undefined})),/north window/);
assert.match(note('cottage',slot({step:2,dialogueStop:'farewell',line:2})),fallen);
const firstLight=slot({step:4});
assert.ok(door(firstLight));
assert.match(note('cottage',firstLight),/Inside.*tea/);
assert.doesNotMatch(note('cottage',{...firstLight,away:true}),/Inside|shelter/);
{
  const f=slot({step:5,dawn:undefined});
  assert.ok(door(f));
  assert.match(note('cottage',f),/Choose Inside/);
}
const history='Elias held the breach shut beneath the floor.';
for(const state of [{done:true},{child:{done:false}}]){
  const f=slot({step:5,...state});
  assert.ok(!door(f));
  assert.equal(note('cottage',f),history);
}
for(const step of [6,7,8,9,14,21])for(const extra of [{},{dawn:undefined},{line:1},{done:true}])
  assert.equal(note('cottage',slot({step,...extra})),history);
// Unnamed larch and crossing records claim no answer.
const larch=seen=>note('resin',slot({step:1,seen}));
assert.match(larch({}),/Study the stump/);
assert.equal(larch({larch:true}),'Look for the split larch in your notebook.');
assert.match(larch({larch:'sketch'}),/rubbing/);
assert.match(larch({larch:'pitch'}),/mends the roof/);
for(const id of ['bridge','oath','infirmary']){
  const at=rescue=>note(id,slot({step:5,rescue}));
  for(const value of [true,'unknown'])assert.equal(at(value),at(undefined),id);
  for(const value of ['bridge','straps'])assert.notEqual(at(value),at(undefined),id);
}
console.log('Landmark notes keep uncertain memories and match the cottage');
