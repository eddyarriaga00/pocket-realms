// Daniel sits back into the cart and steps down at the ward, on the real rigs. node tools/cart-board.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {register} from 'node:module';
const vendor=new URL('../js/vendor/',import.meta.url).href;
register('data:text/javascript,'+encodeURIComponent(`
export async function resolve(s,c,n){
  if(s==='three')return {url:'${vendor}three.module.min.js',format:'module',shortCircuit:true};
  if(s.startsWith('three/addons/'))return {url:'${vendor}addons/'+s.slice(13),format:'module',shortCircuit:true};
  return n(s,c);
}
export async function load(u,c,n){return n(u,u.includes('/js/')?{...c,format:'module'}:c)}`));
globalThis.self=globalThis.window=globalThis;
const T=await import('three');
const {GLTFLoader}=await import('three/addons/loaders/GLTFLoader.js');
GLTFLoader.prototype.loadAsync=function(url){
  const b=fs.readFileSync(new URL('../'+url,import.meta.url));
  return new Promise((ok,no)=>this.parse(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'',ok,no));
};
T.TextureLoader.prototype.loadAsync=async()=>new T.Texture();
const warn=console.warn;console.warn=()=>{};  // The knight portrait needs a DOM.
const {loadCharacters,makeCharacter,animate}=await import('../js/r3d/character.js');
await loadCharacters('models/');console.warn=warn;
const pose=await import('../js/r3d/pose.js');
const {familyCart,familyFlask,cartMemory}=await import('../js/r3d/handcraft.js');
const {westRoadShot}=await import('../js/eclipse/director.js');
const {washhouseMemory}=await import('../js/eclipse/personal-history.js');
const {lineSeconds}=await import('../js/line-time.js');
const {NARRATOR_CUES}=await import('../js/eclipse/narrator-cues.js');

const src=fs.readFileSync(new URL('../js/r3d/world3d.js',import.meta.url),'utf8');
const a=src.indexOf('  // All blocking is relative to the footboard.'),b=src.indexOf('  let lampEscort=null',a);
assert.ok(a>0&&b>a);
const TS=16,names=['Daniel','Elena','Amelia','Leo','Lily','hero'];
const cast=Object.fromEntries(names.map((n,i)=>[n,{name:n,height:[1.02,1,.97,.78,.72,.886][i],
  look:{age:n==='hero'?12:18,avatar:[6,5,2,1,4,1][i],relation:n,sword:false}}]));
function scene(){
  const rigs={};
  function person(e,look,x,y,yaw,dt,st){
    const ch=rigs[e.name]??=makeCharacter(look,true);
    ch.root.scale.setScalar(.64*e.height);ch.root.position.set(x/TS,0,y/TS);
    ch.root.rotation.set(st.pitch||0,yaw,0,'YXZ');
    for(let i=0;i<(ch.posed?1:30);i++)animate(ch,1/60,{still:st.still,speed:0,seated:st.seated,splint:st.splint,unarmedScene:true,cutToMark:!ch.posed&&!i});
    ch.posed=true;ch.root.updateMatrixWorld(true);
    return {ch};
  }
  const env={T,person,scene:new T.Scene(),familyCart,familyFlask,cartMemory,...pose,gy:()=>0,TS,
    elias:null,daniel:cast.Daniel,elena:cast.Elena,amelia:cast.Amelia,leo:cast.Leo,lily:cast.Lily,
    fordWrist:new T.Vector3(),fordPole:new T.Vector3(),lookPoint:new T.Vector3(),heroLook:new T.Vector3()};
  const walk=new Function(...Object.keys(env),src.slice(a,b)+'return walkWest;')(...Object.values(env));
  return {rigs,play(shot){
    walk(cast.hero,cast.hero.look,1/60,shot);
    for(const ch of Object.values(rigs))ch.root.updateMatrixWorld(true);
    return rigs;
  }};
}
const at=(ch,n)=>new T.Vector3().setFromMatrixPosition(ch.bones[n].matrixWorld);
const palm=(ch,n)=>ch.bones['DEF-hand'+n].localToWorld(new T.Vector3(0,.09,.02));
const boots=d=>['L','R'].map(s=>at(d,'DEF-foot'+s));
const story=(step,extra)=>({campaign:true,step,age:12,dawn:{},seen:{rest:'song'},...extra});
const boarding=()=>story(8,{dialogueStop:'safeRoad',interlude:true});

for(const wide of [false,true]){
  const view=(f,image,index,t,still=false)=>westRoadShot(f,image,index,t,still,wide);
  // One continuous lens across the page turn into the boarding.
  const banner=view(boarding(),'lantern',0,8),board=view(boarding(),'home',1,0);
  for(const key of ['yaw','dist','pitch','y','settle','checkLily','checkLeo'])assert.ok(Math.abs(banner[key]-board[key])<1e-9,key);
  assert.equal(view(boarding(),'home',1,.7).checkLily,1);
  assert.equal(view(boarding(),'home',1,1.38).checkLeo,1);
  assert.equal(view(boarding(),'home',1,1.38).settle,0);
  assert.equal(banner.sit,0);assert.equal(board.sit,0);
  assert.deepEqual([view(boarding(),'home',1,0,true).sit,view(boarding(),'home',1,0,true).swing],[1,1]);

  const s=scene();
  let feet,last,low=Infinity;
  // Stand, sit back over fixed soles, then draw the legs up.
  for(let frame=0;frame<=180;frame++){
    const shot=view(boarding(),'home',1,frame/60),rigs=s.play(shot),d=rigs.Daniel;
    const hip=at(d,'DEF-thighL'),now=boots(d);
    feet??=now;
    const post=new T.Vector3(shot.mark.x-.262,.624,shot.mark.z+.205);
    if(shot.sit>.45&&!shot.swing)assert.ok(palm(d,'R').distanceTo(post)<.04,'rail '+frame+' '+palm(d,'R').distanceTo(post));
    assert.ok(palm(rigs.Elena,'R').distanceTo(at(d,'DEF-upper_armL'))<.09,'Elena keeps hold '+frame);
    if(!shot.swing)now.forEach((p,i)=>assert.ok(p.distanceTo(feet[i])<.012,'planted '+frame+' '+p.distanceTo(feet[i])));
    if(last){
      assert.ok(hip.distanceTo(last.hip)<.015,'hip step '+frame+' '+hip.distanceTo(last.hip));
      now.forEach((p,i)=>assert.ok(p.distanceTo(last.feet[i])<.03,'boot step '+frame+' '+p.distanceTo(last.feet[i])));
    }
    assert.ok(hip.y<=low+1e-6,'only lowers');low=hip.y;
    last={hip,feet:now};
  }
  assert.ok(feet.every(p=>p.y<.12),'starts on the ground');
  assert.ok(last.feet.every(p=>p.y>.17),'ends with legs drawn up');
  // A direct reload of the next pages finds the same seat.
  const reload=scene().play(view({...boarding(),seen:{safeRoad:true}},'home',0,0)).Daniel;
  assert.ok(at(reload,'DEF-thighL').distanceTo(last.hip)<.004);

  // The ward gate reverses it, once each memory's held shot has finished.
  for(const [evening,from] of [['hand',7.51],['light',0],[undefined,4.64]]){
    const f=story(9,{edition:1,seen:{safeRoad:true},child:{said:{evening}}});
    const before=view(f,'city',4,from),after=view(f,'city',4,from+2.9);
    assert.deepEqual([before.beat,before.sit,before.swing,before.help],['gate',1,1,0],evening);
    assert.deepEqual([after.beat==='gate',after.sit,after.swing,after.help],[true,0,0,1],evening);
    if(evening==='light')assert.ok(view(f,'city',4,4.11).sit===0,'standing before the window cut');
    if(evening==='hand')assert.equal(view(f,'city',4,7.5).sit,1);
  }
  // Every memory moves the same way, on the clock that follows its held shot.
  for(const [evening,from,edition] of [[undefined,0,0],['hand',7.51,1],['light',0,1],[undefined,4.64,1]]){
    const f=story(9,{edition,seen:{safeRoad:true},child:{said:{evening}}}),label=(evening||'edition '+edition)+' ';
    const g=scene();
    let prev,ground;
    for(let frame=0;frame<=180;frame++){
      const shot=view(f,'city',4,from+frame/60),rigs=g.play(shot),d=rigs.Daniel;
      assert.equal(shot.beat,'gate',label+frame);
      const hip=at(d,'DEF-thighL'),now=boots(d),arm=at(d,'DEF-upper_armL');
      if(prev){
        assert.ok(hip.distanceTo(prev.hip)<.015,label+'hip '+frame);
        now.forEach((p,i)=>assert.ok(p.distanceTo(prev.feet[i])<.03,label+'boot '+frame));
      }
      if(!shot.swing&&shot.sit<1){
        ground??=now;
        now.forEach((p,i)=>assert.ok(p.distanceTo(ground[i])<.012,label+'planted '+frame));
      }
      if(!shot.swing)assert.ok(Math.min(...['L','R'].map(n=>palm(rigs.Elena,n).distanceTo(arm)))<.09,label+'Elena supports '+frame);
      prev={hip,feet:now};
    }
    assert.ok(prev.hip.y>.58&&prev.feet.every(p=>p.y<.12),label+'standing');
    const still=scene().play(view(f,'city',4,0,true)).Daniel;
    assert.ok(at(still,'DEF-thighL').distanceTo(prev.hip)<.01,label+'reduced motion');

    // Continue waits for the reading, muted or voiced, so the step down cannot be tapped past.
    const memory=washhouseMemory(f);
    if(!memory)continue;
    const cue='washhouse-'+memory,done=from+2.6;
    assert.ok(lineSeconds(NARRATOR_CUES[cue].text)>=done,cue+' muted '+lineSeconds(NARRATOR_CUES[cue].text));
    // Skipped recordings and reloads restart from the seated pose.
    assert.equal(view(f,'city',4,0).sit,1,cue);
  }

  // Your hand is on his arm through the stumble and until he starts to sit.
  const h=scene();
  for(const [image,index] of [['lantern',0],['home',1]])for(let frame=0;frame<=110;frame++){
    const shot=view(boarding(),image,index,frame/60),rigs=h.play(shot);
    if(shot.sit>.15)continue;
    const gap=palm(rigs.hero,'R').distanceTo(at(rigs.Daniel,'DEF-forearmL'));
    assert.ok(gap<.065,image+' arm '+frame+' '+gap);
  }
}
console.log('cart boarding ok');
