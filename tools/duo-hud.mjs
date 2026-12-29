// The compact Duo inset must follow the story through step 13 without changing earlyTrail.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const game=readFileSync('js/game.js','utf8'),css=readFileSync('css/eclipse.css','utf8');
const source=name=>game.match(new RegExp('function '+name+'\\(f\\)\\{[\\s\\S]*?\\n\\}'))[0];
const toggle=game.match(/classList\.toggle\('duoTrail',(.*)\);\n/)[1];
const active=new Function('trailStage','ROOM={inside:false}',source('earlyTrail')+source('duoColumn')+source('duoTrail')+'return '+toggle);
const story={campaign:true,edition:1,done:false,age:12,step:8};

for(let step=2;step<=13;step++)assert.equal(active({...story,step}),true,'step '+step);
for(const change of [{edition:0},{step:1},{step:14},{age:13},{done:true},{mode:'hardcore'},{campaign:false}])
  assert.equal(active({...story,...change}),false,JSON.stringify(change));
assert.equal(active(undefined),false,'Classic has no story record');
for(let age=7;age<=12;age++){
  const child={...story,step:0,child:{ageNow:age}};
  assert.equal(active({...child,age,child:{}}),true,'older save '+age);
  for(const mode of ['standard',undefined])assert.equal(active({...child,mode,away:true}),true,'childhood '+age);
  assert.equal(active(child,{inside:true,quietHome:false}),false,'childhood interior '+age);
  for(const change of [{edition:0},{done:true},{mode:'hardcore'},{campaign:false},{step:1}])
    assert.equal(active({...child,...change}),false,age+' '+JSON.stringify(change));
}
for(const child of [undefined,{done:true}])assert.equal(active({...story,step:0,child}),false,'storm');
for(const age of [6,13])assert.equal(active({...story,child:{ageNow:age},step:0}),false,'age '+age);
assert.match(source('earlyTrail'),/f\.step<=5/);

const stormToggle=game.match(/classList\.toggle\('duoStorm',(.*)\);\n/)[1];
const storm=new Function('trailStage',source('earlyTrail')+source('duoColumn')+source('duoStorm')+'return '+stormToggle);
for(const change of [{step:0},{step:0,child:{done:true}},{step:1},{step:1,mode:'standard'}])
  assert.equal(storm({...story,...change}),true,'storm '+JSON.stringify(change));
for(const change of [{step:2},{step:0,child:{ageNow:12}},{child:{ageNow:12}},{age:11},{age:13},{edition:0},{done:true},{mode:'hardcore'},{campaign:false}])
  assert.equal(storm({...story,step:1,...change}),false,'not storm '+JSON.stringify(change));
assert.equal(storm(undefined),false,'Classic has no storm layout');

// Walk the braces so every rule is checked against the queries that really enclose it.
const rules=[],stack=[];
let head='';
for(const token of css.replace(/\/\*[\s\S]*?\*\//g,'').split(/([{};])/)){
  if(token==='{'){rules.push({selector:head.trim(),within:[...stack],body:''});stack.push(head.trim());head=''}
  else if(token==='}'){stack.pop();head=''}
  else if(token===';'){const rule=rules.findLast(r=>r.selector===stack.at(-1));if(rule)rule.body+=head.trim()+';';head=''}
  else head=token;
}
const duo=rules.filter(r=>/\.duo(Trail|Storm)\b/.test(r.selector));
assert.ok(duo.length>10);
for(const {selector,within,body} of duo){
  const query=within[0]||'';
  assert.match(query,/^@media \(pointer:coarse\) and \(max-width:720px\)[^,]*aspect-ratio[^,]*,\s*\(pointer:coarse\) and \(max-height:720px\)[^,]*aspect-ratio/,selector);
  assert.match(selector,/:is\(\.forestPath,\.eclipseRoam\)/);
  assert.doesNotMatch(selector.replaceAll(':is(.duoTrail,.duoStorm)',''),/\.duo(Trail|Storm)\b/,selector);
  assert.doesNotMatch(body,/display:|visibility:|opacity:|font-size/,selector);
}
const block=css.slice(css.indexOf('body.r3d:is(.duoTrail,.duoStorm)'),css.indexOf('#start.eclipse #landing header {',css.indexOf('body.r3d:is(.duoTrail,.duoStorm)')));
assert.doesNotMatch(block,/birchTrail/);
// Dimming changes strength only: no focus layout or hiding rules remain.
const packing=readFileSync('css/packing.css','utf8');
assert.match(packing,/body\.hudDim #hud > :is\(\.tl,\.tr\) > :not\(#siteBanner\),\s*body\.hudDim #hud > :is\([^)]*#btns\) \{opacity:\.6\}/);
const dim=packing.match(/body\.hudDim[^{}]*\{[^}]*\}/g);
assert.equal(dim.length,2);
for(const rule of dim)assert.match(rule,/\{(opacity:\.6|filter:opacity\(\.6\))\}$/);
assert.doesNotMatch(dim.join(),/#hearthVoice|#subs|#talk|#bag|#phone|#ui\b/);
assert.doesNotMatch(packing+css,/\.hudFocus\b/);
for(const offset of block.match(/right:calc\(max\([^;]*;/g))assert.match(offset,/\/ var\(--(ui|column-zoom)/);
console.log('Duo HUD story range and scaled inset rules passed');
