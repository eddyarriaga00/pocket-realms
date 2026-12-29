import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const src=readFileSync(new URL('../js/r3d/world3d.js',import.meta.url),'utf8');
const from=src.indexOf('  const sameWear='),to=src.indexOf('  const drawGroundItems=',from);
let built=0;
class Node{constructor(){this.position={set(){},y:0};this.scale={set(){},setScalar(){}};this.rotation={};this.quaternion={copy(){}}}
  add(o){o.parent=this}remove(o){o.parent=null}rotateX(){return this}}
class Group extends Node{constructor(){super();built++}}
const geo=class extends Node{},T={Group,Mesh:Node,SphereGeometry:geo,CylinderGeometry:geo,TorusGeometry:geo,
  CircleGeometry:geo,BoxGeometry:geo,MeshToonMaterial:geo,MeshBasicMaterial:geo,DoubleSide:2};
const G={},headGear=new Function('G','T','GRAD',src.slice(from,to)+'return me=>headGear(me,G.gear)')(G,T);
const hero=()=>({ch:{bones:{'DEF-head':new Node()},face:{quaternion:{}}}});
const me=hero(),cap=()=>({hat:['cap','#111','#222'],shades:null,phones:null});
G.gear={hat:null,shades:null,phones:null};headGear(me);headGear(me);assert.equal(built,0);
G.gear=cap();headGear(me);assert.equal(built,1);
const worn=me.hg;
for(let i=0;i<60;i++){G.gear=cap();headGear(me)}
assert.equal(built,1,'equal fresh arrays keep the same hat');assert.equal(me.hg,worn);
G.gear={...cap(),hat:['cap','#333','#222']};headGear(me);
assert.equal(built,2);assert.equal(worn.parent,null);
me.ch=hero().ch;headGear(me);assert.equal(me.hg.parent,me.ch.bones['DEF-head'],'a rebuilt body gets its hat back');
G.gear={};headGear(me);assert.equal(me.hg,null);
console.log('Head gear rebuilds only when what is worn changes.');
