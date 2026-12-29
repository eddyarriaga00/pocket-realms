import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
import {recipeBook} from '../js/eclipse/recipe-book.js';
import {SWORDS} from '../js/eclipse/swords.js';

const recipes=[
  {section:'camp',id:'cot',name:'Cot',cost:{wood:4,hide:1},kit:'cot'},
  {section:'tools',id:'pick',name:'Pick',cost:{wood:2},once:()=>true},
  {section:'forge',id:'iron',name:'Iron blade',cost:{wood:2},need:()=>false,requirement:'Forge Spark first.'},
  {section:'provisions',id:'salve',name:'Salve',cost:{hide:1},output:['salve',3]},
  {section:'armour',id:'coat',name:'Coat',cost:{hide:3},once:()=>false}
];
const render=overrides=>recipeBook({
  recipes,inventory:{wood:2,hide:5},filter:'all',names:{wood:'Wood',hide:'Hide',salve:'Salve'},
  icon:()=>'',armourIcon:()=>'',compareArmour:()=>'',packed:()=>0,...overrides
});
const list=render();
assert.match(list,/Can make · 2/);
assert.match(list,/Need 2 Wood/);
assert.match(list,/Forge Spark first/);
assert.match(list,/Salve × 3/);
assert.equal((list.match(/data-rsel=/g)||[]).length,5);
assert.deepEqual([...list.matchAll(/data-craft="(.*?)"/g)].map(m=>m[1]),['salve','coat']);
const pin=render({pinned:'cot',selected:'cot'});
assert.ok(pin.indexOf('Pinned')<pin.indexOf('Ready now'));
assert.equal(pin.split('data-rsel="cot"').length,2);
assert.match(pin,/data-part="wood" data-lack/);
assert.match(pin,/data-craft="cot" disabled/);
assert.match(render({selected:'salve'}),/data-craft="salve" data-n="5"/);
assert.doesNotMatch(render({selected:'coat'}),/data-n=/);
assert.match(render({inventory:{},filter:'ready'}),/Browse ingredients/);
assert.doesNotMatch(render({filter:'armour',lessons:true}),/data-filter=|data-rsel="salve"/);

registerHooks({resolve(id,ctx,next){
  return id==='three'?{url:new URL('../js/vendor/three.module.min.js',import.meta.url).href,shortCircuit:true}:next(id,ctx);
}});
const {oathBlade}=await import('../js/r3d/oath.js');
const base=oathBlade(),profiles=new Set();
for(const sword of SWORDS){
  const g=oathBlade('#ffffff',sword);
  assert.equal(g,oathBlade('#ffff00',sword));
  const p=g.attributes.position;
  assert.equal(p.count,base.attributes.position.count);
  assert.ok(p.array.every(Number.isFinite));
  assert.ok(g.attributes.normal.array.every(Number.isFinite));
  profiles.add(p.array.join(','));
}
assert.equal(profiles.size,SWORDS.length);
assert.equal(oathBlade(),base);
console.log('Field crafting, shortcuts, quantities, recipe gates and eight distinct cached meshes passed');
