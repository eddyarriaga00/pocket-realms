import assert from 'node:assert/strict';
import {objectiveHud} from '../js/eclipse/objective-hud.js';

let changes=0;
const classes=new Set();
const hud=objectiveHud({
  classList:{toggle(name,on){changes++;if(on)classes.add(name);else classes.delete(name)}}
});
hud.update('Mend','Meet Daniel by the post.');
assert.equal(hud.phase,'full');
hud.tick(60,false,true);
assert.equal(hud.phase,'full');
const before=changes;
for(let i=0;i<25;i++){
  hud.update('Mend','Meet Daniel by the post.');
  hud.tick(.25,false,false);
}
assert.equal(changes,before);
hud.tick(.4,false,false);
assert.ok(classes.has('folding'));
hud.tick(.4,false,false);
assert.equal(hud.phase,'compact');
assert.ok(classes.has('brief'));
hud.replay();
assert.equal(hud.phase,'full');
hud.tick(10,true,false);
assert.equal(hud.phase,'full');
hud.tick(5,true,false);
assert.equal(hud.phase,'compact');
hud.update('Meet Leo','long '.repeat(30));
hud.tick(8,false,false);
assert.equal(hud.phase,'full');
assert.ok(!classes.has('brief')&&!classes.has('folding'));
hud.update('');
hud.replay();
assert.equal(hud.phase,'');
assert.equal(classes.size,0);
console.log('Objective timing, stable redraw, journal replay and return to Classic passed');
