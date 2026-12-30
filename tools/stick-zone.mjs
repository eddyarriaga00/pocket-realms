import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {bindTouchLook} from '../js/r3d/touch-look.js';

// The game's own placement and touch handlers, run against stand-ins.
const game=readFileSync(new URL('../js/game.js',import.meta.url),'utf8');
const cut=(from,to)=>{const a=game.indexOf(from),b=game.indexOf(to,a);assert(a>=0&&b>a,from);return game.slice(a,b)};
const body=`
  let gameHeight=h,gameEdge=0,R=43,padKey='',lastTouch=0,sprintHold=0,paintId=null,bTap=null,aimC=null;
  const started=true,buildOn=false,kitPlan=null,P={dead:false,car:null},taps=new Map(),input={x:0,y:0},stick={id:null,tilt:0};
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  const base={},knob={style:{}},pad={style:{setProperty(){}},classList:{add(){},remove(){},toggle(){}}};
  const document={documentElement:{}},getComputedStyle=()=>({getPropertyValue:()=>String(zoom)});
  const unlock=()=>{},overlayOpen=()=>false,worldPt=()=>false,tapPerson=()=>false,setSprint=()=>{},selectGround=()=>{},paint=()=>{},r3=null;
  ${cut('function shapeStick(', 'function pollPad(')}
  const on={},addEventListener=(type,fn,options)=>{if(!options?.capture)on[type]=fn};
  ${cut('const moveSide =','const VIEW =').replace('function placePad(x, y) {','function placePad(x, y) { base.x = x; base.y = y;').replace('function knobAt(dx, dy) {','function knobAt(dx, dy) { knob.x = dx; knob.y = dy;')}
  ${cut("addEventListener('touchstart', e => {",'// action buttons fire on touch-down')}
  return {on,base,knob,input,stick,moveSide,stickSize,resize:v=>gameHeight=v,get radius(){return R},get zoom(){return UIZ}};`;
const make=new Function('SET','innerWidth','h','zoom',body);
function rig(w,h,lefty=false,size=100,zoom=1){
  const s=make({lefty,stickSz:size},w,h,zoom);s.stickSize();
  const cam={tid:null,drag:null,pinch:null,distT:9,moved:0,vY:0},canvas={},looks=[],listeners={};
  globalThis.addEventListener=(type,fn)=>listeners[type]=fn;
  bindTouchLook(cam,canvas,s.moveSide,(dx,dy)=>(looks.push([dx,dy]),0),()=>{},()=>{});
  const held=new Map();
  const send=(type,id,x,y,target=canvas)=>{
    const t={identifier:id,clientX:x,clientY:y,target:held.get(id)?.target||Object.assign(target,{closest:target.closest||(()=>null)})};
    if(type==='end'||type==='cancel')held.delete(id);else held.set(id,t);
    const e={type:'touch'+type,touches:[...held.values()],changedTouches:[t],timeStamp:0,cancelable:false,preventDefault(){}};
    s.on['touch'+type](e);listeners['touch'+type]?.(e);
  };
  return Object.assign(s,{send,cam,looks});
}
const near=(a,b)=>Math.abs(a-b)<1e-9;

// Sizes, hands and interface zoom; realistic first reports from 2px to a flick.
for(const [w,h] of [[450,640],[640,450],[390,844]])for(const lefty of [false,true])for(const size of [80,100,125])for(const zoom of [1,1.22]){
  const s=rig(w,h,lefty,size,zoom),left=lefty?w/2:0,m=s.radius+7*s.zoom;
  for(const first of [2,6,18,29,45,300])for(const [x,y] of [[left+w/4,h*.75],[left+21,h*.47],[left+w/2-21,h-1]]){
    s.send('start',1,x,y);
    const held={...s.base};
    assert(held.x>=left+m-1e-9&&held.x<=left+w/2-m+1e-9&&held.y>=h*.46+m-1e-9&&held.y<=h-m+1e-9,'ring inside the zone');
    s.send('move',1,x+first,y);
    assert.deepEqual(s.base,held,'base stays put on the first report');
    if(first>5&&first<30)assert(near(s.knob.x,4),'gentle first step');
    s.send('move',1,x,y);
    assert.deepEqual([s.input.x,s.input.y],[0,0],'returning to centre stops movement');
    s.send('move',1,x,y-s.radius);
    assert(near(s.input.x,0)&&near(s.input.y,-1),'rim reaches full speed without sideways drift');
    for(const [dx,dy] of [[900,0],[-900,0],[0,-900],[0,900],[600,-600]]){
      s.send('move',1,x+dx,y+dy);
      assert.deepEqual(s.base,held,'base stays put');
      assert(Math.hypot(s.knob.x,s.knob.y)<=s.radius+1e-9,'thumb clamped');
      assert(near(Math.hypot(s.input.x,s.input.y),1),'full input');
    }
    s.send('end',1,x,y);
    assert.deepEqual([s.stick.id,s.input.x,s.input.y],[null,0,0]);
  }
}
// Look and action contacts leave the stick alone; release and cancel clear it.
for(const lefty of [false,true])for(const release of ['end','cancel']){
  const s=rig(450,640,lefty),x=lefty?340:110,other=450-x,button={closest:()=>true};
  s.send('start',1,x,500);s.send('move',1,x,380);
  s.send('start',2,other,300);s.send('move',2,other+30,300);
  assert.deepEqual(s.looks,[[30,0]]);
  s.send('start',3,x,600,button);s.send('end',3,x,600);
  assert.equal(s.stick.id,1);assert(s.input.y<-.99);
  s.send(release,2,other+30,300);assert(s.input.y<-.99);assert.equal(s.cam.tid,null);
  s.send('start',2,other,300);
  s.send(release,1,x,380);
  assert.deepEqual([s.stick.id,s.input.x,s.input.y],[null,0,0]);
  assert.equal(s.cam.tid,2,'look survives the movement release');
}
// A shorter window or bigger stick mid-drag keeps the ring inside without moving the input origin.
const s=rig(450,640);
s.send('start',1,110,600);
s.resize(500);s.stickSize();
assert.equal(s.base.y,500-50);assert.equal(s.stick.oy,600);
// Too small for the ring: centre it rather than inverting the bounds.
const tiny=rig(191,230,false,125,1.22);
tiny.send('start',1,40,200);
const m=tiny.radius+7*1.22;
assert(near(tiny.base.x,191/4));assert(near(tiny.base.y,(230*.46+m+230-m)/2));
console.log('stick-zone ok');
