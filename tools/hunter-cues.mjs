// The dawn hunt names each Hunter moment once, on the event that causes it.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {ROAD,createHunt} from '../js/eclipse/hunt.js';
globalThis.document={body:{classList:{add(){},remove(){},toggle(){}},append(){}},
  createElement:()=>({dataset:{},classList:{add(){}},style:{setProperty(){}},setAttribute(){},hasAttribute:()=>false,addEventListener(){},remove(){}})};
// Keep the player's own roll, cut and hurt sounds in view, read from the game's adapters.
const src=readFileSync(new URL('../js/game.js',import.meta.url),'utf8');
const adapter=name=>[...src.match(new RegExp('^  '+name+'\\(.*$','m'))[0].matchAll(/sfx\('(\w+)'\)/g)].map(m=>m[1]);
const seen={waking:true,lantern:true,berries:true,tags:true,trunk:true};
const f={step:0,dawn:{road:true},seen},cues=[],noop=()=>{};
const P={stats:{lostForest:f},x:ROAD.reach[0],y:ROAD.reach[1]-.2,hp:100,maxHp:100};
const hunt=createHunt({P,T:1,makeHunter:()=>({}),removeEnemy:noop,save:noop,refresh:noop,say:noop,
  sfx:n=>{if(n!=='heart')cues.push(n)},dread:noop,hit:()=>cues.push(...adapter('hit')),release:noop,shake:noop,buzz:noop,
  roll:()=>cues.push(...adapter('roll')),cut:()=>cues.push(...adapter('cut')),camera:noop,lie:noop,available:()=>true,gentle:()=>false});
const until=ph=>{for(let i=0;hunt.state.ph!==ph;i++){assert.ok(i<900,ph);hunt.tick(1/60)}};
const wait=s=>{for(let i=0;i<s*60;i++)hunt.tick(1/60)};
const heard=(...want)=>assert.deepEqual(cues.splice(0),want);
until('roll');heard('hunterStalk','hunterWind');
until('down');wait(.5);heard('hunterLunge','hurt');
until('roll');heard('hunterWind');
wait(1.2);hunt.press('roll');heard('dash','hunterMiss');
until('cut');heard('hunterWind');
wait(1.2);hunt.press('cut');until('run');heard('artRelease','shatter','hunterRetreat');
wait(1);heard();
hunt.state.grace=0;hunt.state.h.x=P.x;hunt.state.h.y=P.y+.5;hunt.tick(1/60);
assert.equal(hunt.state.ph,'caught');heard('hurt','hunterLunge');
until('run');heard();
P.y=ROAD.banners[1];hunt.state.bridge=1;hunt.state.grace=9;hunt.tick(1/60);
heard('hunterRetreat');wait(2);heard();
console.log('Hunter cues fire once per dawn-hunt event');
