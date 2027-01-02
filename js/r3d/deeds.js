// Poses for the actions in eclipse/deeds.js, laid over the living rigs after
// their idle animation, with the one small prop each of them handles.
import * as T from 'three';
import {reach,fist} from './pose.js';
import {palmWorld} from './grip.js';
import {makeStoryHands} from './story-hands.js';
import {deedPose,atLintel} from '../eclipse/deeds.js';

const ease=(t,a,b)=>T.MathUtils.smoothstep(t,a,b);
const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),mid=new T.Vector3(),goal=new T.Vector3();
const spin=new T.Quaternion(),X=new T.Vector3(1,0,0);
const lat=new T.Vector3(),front=new T.Vector3(),side=new T.Vector3(),polar=new T.Vector3(),palm=new T.Vector3(),own=new T.Vector3();

// These belong to the scenery, so the latch and hook don't disappear
// when Elias lowers his hand. Rebuild from the chapter cursor on reload.
export function showFitting(site,index,child,deed,gentle,ground,ts){
  const point=child?.fittings?.[index];
  let fitting=site.userData.fitting;
  if(!point){
    if(fitting)fitting.visible=false;
    return;
  }
  if(!fitting){
    fitting=new T.Group();
    fitting.name=index?'Lamp hook':'Post latch';
    site.userData.fitting=fitting;
    site.add(fitting);
    fitting.position.set(point.x,ground(point.x*ts,point.y*ts)+point.h,point.y);
    site.worldToLocal(fitting.position);
    const add=(geometry,color,emissive)=>{
      const part=new T.Mesh(geometry,new T.MeshLambertMaterial({color,emissive}));
      fitting.add(part);
      return part;
    };
    if(index){
      add(new T.BoxGeometry(.34,.042,.045),0x64534a,0x261b13).position.set(-.15,.04,0);
      const hook=add(new T.TorusGeometry(.054,.013,6,14,Math.PI*1.38),0xd9a84a,0x724911);
      hook.rotation.z=Math.PI*.92;
      hook.position.set(-.022,-.023,0);
      const tie=add(new T.TorusGeometry(.034,.006,5,14),0xbcc5cf,0x343338);
      tie.position.set(-.025,.04,0);
      tie.rotation.y=1.3;
      const collar=add(new T.BoxGeometry(.035,.075,.078),0xce9955,0x67411b);
      collar.position.set(-.105,.04,0);
    }else{
      add(new T.BoxGeometry(.081,.07,.28),0x64534a,0x261b13).position.z=-.105;
      add(new T.BoxGeometry(.19,.04,.05),0xd9a84a,0x4a300c);
      add(new T.BoxGeometry(.11,.063,.067),0xe9dfc6,0x39352a).rotation.z=.07;
      const collar=add(new T.BoxGeometry(.104,.081,.038),0xce9955,0x67411b);
      collar.position.z=-.123;
    }
  }
  fitting.visible=true;
  const wrapping=deed?.id===(index?'hook':'latch');
  const turn=wrapping?ease(deedPose(deed,gentle),.33,.78):0;
  const tie=fitting.children[2];
  const bound=child.mended>index||gentle&&wrapping?1:turn;
  tie.visible=bound>0;
  tie.scale.x=bound;
}

export function makeDeeds(scene){
  const root=new T.Group();root.name='Deed props';scene?.add(root);
  const mat=(color,emissive)=>new T.MeshLambertMaterial({color,emissive});
  const brass=mat(0xd9a84a,0x4a300c),stone=mat(0x8a8d94,0x17181c),linen=mat(0xe9dfc6,0x39352a),thread=mat(0xde5246,0x9a211c);
  const mesh=(geometry,material,parent=root)=>{const m=new T.Mesh(geometry,material);parent.add(m);return m};
  const bell=new T.Group();root.add(bell);
  mesh(new T.CylinderGeometry(.018,.042,.062,12),brass,bell);
  mesh(new T.TorusGeometry(.015,.004,5,12),brass,bell).position.y=.044;
  const bundle=new T.Group();root.add(bundle);
  // Share the actual blanket, face and clasp with the two carried poses.
  const fromWrap=new T.Quaternion(),toWrap=new T.Quaternion();
  const fromScale=new T.Vector3(),toScale=new T.Vector3();
  const flat=mesh(new T.DodecahedronGeometry(.07,0),stone);flat.scale.set(1.2,.45,.9);
  const rock=mesh(new T.DodecahedronGeometry(.065,0),stone);
  const cloth=mesh(new T.BoxGeometry(.085,.014,.07),linen);
  const wire=mesh(new T.TorusGeometry(.03,.004,5,14),stone);
  const loop=mesh(new T.TorusGeometry(.027,.0055,5,16),thread);
  const line=mesh(new T.CylinderGeometry(.006,.006,1,5),thread);
  const iron=mat(0x64534a,0x261b13);
  const nail=new T.Group();root.add(nail);
  mesh(new T.BoxGeometry(.016,.016,.23),iron,nail).position.z=-.09;
  mesh(new T.SphereGeometry(.016,8,5),brass,nail).position.z=.023;
  // The banner's loose tail and its loop, the brass striker, the stone's breath.
  const red=mat(0xb8362f,0x4a100d),strip=new T.BoxGeometry(.075,1,.012);
  const tail=mesh(strip,red),tailEnd=mesh(strip,red),eye=mesh(new T.TorusGeometry(.045,.008,6,18),brass);
  const striker=mesh(new T.CylinderGeometry(.016,.022,.11,8),brass);
  // Feather the vapour into the air. One tiny shared mask, no solid orbs.
  const cloud=new Uint8Array(32*32*4);
  for(let i=0;i<1024;i++){
    const u=(i%32-15.5)/16,v=((i>>5)-15.5)/16;
    const density=Math.max(0,1-u*u-v*v);
    cloud.set([255,255,255,Math.round(255*density*density)],i*4);
  }
  const mist=new T.DataTexture(cloud,32,32);
  mist.magFilter=mist.minFilter=T.LinearFilter;mist.needsUpdate=true;
  const breath=[0,1,2].map(()=>{
    const puff=new T.Sprite(new T.SpriteMaterial({color:0xd8e4ea,map:mist,transparent:true,depthWrite:false}));
    root.add(puff);return puff;
  });
  // The fallen lantern in hand, with an iron sleeve that slides down as its shutter.
  const lantern=new T.Group();root.add(lantern);
  const ember=mat(0x9fb4b8,0x567078);
  const glow=mesh(new T.CylinderGeometry(.045,.05,.11,10),ember,lantern);
  for(const y of [-.068,.068])mesh(new T.CylinderGeometry(.062,.062,.024,10),iron,lantern).position.y=y;
  mesh(new T.TorusGeometry(.035,.006,5,12,Math.PI),brass,lantern).position.y=.08;
  const shutter=mesh(new T.CylinderGeometry(.056,.056,.112,10,1,true),iron,lantern);
  // A loose board, the dark under it, and long fingers that come through the gap.
  const under=new T.Group();root.add(under);
  const dark=new T.MeshBasicMaterial({color:0x030305}),hide_=mat(0x2b2622,0x0b0908);
  mesh(new T.BoxGeometry(.66,.008,.22),dark,under).position.set(0,.004,.11);
  const board=new T.Group();under.add(board);board.position.z=.22;
  mesh(new T.BoxGeometry(.7,.035,.23),mat(0x9a7650,0x1d140b),board).position.set(0,.028,-.115);
  for(const x of [-.3,.3])mesh(new T.CylinderGeometry(.014,.012,.007,6),iron,board).position.set(x,.048,-.12);
  const fingers=[-.19,-.07,.07,.2].map((x,i)=>{
    const f=new T.Group();under.add(f);f.position.set(x,.012,.015);
    mesh(new T.CylinderGeometry(.009,.016,.15,6),hide_,f).rotation.x=Math.PI/2;
    const nailTip=mesh(new T.ConeGeometry(.01,.08,6),hide_,f);
    nailTip.position.set(0,-.018,-.1);nailTip.rotation.x=-2.2-.08*i;
    return f;
  });
  const tip=new T.Vector3(),rest=new T.Vector3(),sag=new T.Vector3();
  const props=[bell,bundle,flat,rock,cloth,wire,loop,line,nail,tail,tailEnd,eye,striker,lantern,under,...breath];
  const story=makeStoryHands(root);
  const hide=()=>{for(const p of props)p.visible=false;story.hide()};
  hide();

  const bone=(ch,name,out)=>ch.bones['DEF-'+name].getWorldPosition(out);
  const hand=(ch,s,target,w,bend=1,curl=.3)=>{
    if(w<=0)return;
    bone(ch,'upper_arm'+s,own);
    ch.root.getWorldDirection(front);
    // Elbows stay down and out, on their own side of the chest.
    side.set(front.z,0,-front.x).multiplyScalar(s==='L'?1:-1);
    polar.copy(side).multiplyScalar(.6*bend);polar.y=-1;polar.addScaledVector(front,-.25);
    reach(ch,s,target,w,polar);
    fist(ch,s,curl*w);
  };
  const span=(piece,from,to)=>{
    c.copy(to).sub(from);const length=c.length();
    piece.visible=length>.01;
    piece.position.copy(from).addScaledVector(c,.5);piece.scale.set(1,length,1);
    if(length>.01)piece.quaternion.setFromUnitVectors(own.set(0,1,0),c.divideScalar(length));
  };
  const holding=(ch,s,out)=>palmWorld(ch.bones['DEF-hand'+s],out);
  // A point in front of someone's chest, in their own facing.
  const ahead=(ch,forward,lift,across,out)=>{
    bone(ch,'upper_armL',a);bone(ch,'upper_armR',b);
    ch.root.getWorldDirection(front);front.y=0;front.normalize();
    out.lerpVectors(a,b,.5).addScaledVector(front,forward);
    side.set(front.z,0,-front.x);
    out.addScaledVector(side,across);out.y+=lift;
    return out;
  };

  // Whoever shares the action steps within arm's reach, then steps back.
  const near=(who,hero,w,slope=false)=>{
    lat.copy(hero.root.position).sub(who.root.position);lat.y=0;
    const gap=lat.length();
    // The crossing is on a bank. Follow the slope instead of burying
    // the approaching parent's boots as they step up towards Elias.
    if(slope)lat.y=hero.root.position.y-who.root.position.y;
    if(gap>.48)who.root.position.addScaledVector(lat,(1-.48/gap)*w);
    who.root.updateWorldMatrix(true,true);
  };

  // A breath that shows: three puffs drifting off a point.
  function puff(at,t,life,gentle,drift){
    for(let i=0;i<breath.length;i++){
      const u=gentle?(i+1)/4:(t*.55+i/3)%1;
      breath[i].visible=life>.04;
      breath[i].position.set(at.x+.045*(i-1)+drift.x*u,at.y+.1+.34*u*life,at.z+.03*Math.sin(i*2.1)+drift.z*u);
      const size=life*(.11+.21*u);
      breath[i].scale.set(size*1.28,size,1);
      breath[i].material.opacity=.53*life*Math.sin(Math.PI*u);
    }
  }
  const still=new T.Vector3(),away=new T.Vector3(0,0,-.75),grip=new T.Vector3();

  // Actions the player times themselves (eclipse/handwork.js).
  function work(deed,{hero,at},gentle){
    const {id,k,done}=deed;
    if(!at)return;
    hero.root.updateWorldMatrix(true,true);
    if(id==='lift'||id==='shut'){
      const up=id==='shut'?1:ease(k,0,.8),shut=id==='shut'?(done?1:k):0;
      ahead(hero,.19,id==='lift'?.04:-.03,-.02,goal);
      lantern.visible=true;lantern.position.lerpVectors(at,goal,up);
      hand(hero,'L',c.copy(lantern.position).addScaledVector(lat.set(front.z,0,-front.x),.065),ease(k+(id==='shut'),0,.25),1,.5);
      hand(hero,'R',c.copy(lantern.position).addScaledVector(lat.set(front.z,0,-front.x),-.065).setY(lantern.position.y+.08*(1-shut)),
        ease(k+(id==='shut'),0,.25),1,.6);
      shutter.position.y=.115*(1-shut);
      const pulse=gentle?.6:.5+.5*Math.sin(deed.t*2.4);
      ember.emissive.setRGB(.2+.25*pulse,.27+.3*pulse,.3+.3*pulse).multiplyScalar(1-shut);
      glow.scale.setScalar(1+.04*pulse*(1-shut));
      // Shutting it does not stop the breathing. It moves up the road.
      if(done)puff(grip.copy(at).addScaledVector(away,.8),deed.t+deed.after,1,gentle,away);
      else if(shut<.95)puff(lantern.position,deed.t,up*(1-shut)*.8,gentle,still);
    }else if(id==='rap'||id==='pin'){
      // It bucks while the hands are light on it and lies flat under weight.
      const loose=id==='pin'&&!done?1-k:0;
      const buck=gentle?0:Math.max(0,Math.sin(deed.t*7.5))**3;
      under.visible=true;under.position.copy(at);under.position.y-=.05;
      under.rotation.y=hero.root.rotation.y;
      // Bend from the back over the board, and pull its near edge in to him.
      for(const name of ['spine001','spine002','spine003'])
        hero.bones['DEF-'+name]?.quaternion.multiply(spin.setFromAxisAngle(X,.6));
      hero.root.updateWorldMatrix(true,true);
      ahead(hero,0,0,0,c);goal.copy(at).sub(c).setY(0);
      const short=Math.max(0,goal.length()-.22);
      under.position.addScaledVector(goal.normalize(),-short);
      board.rotation.x=loose*(.34+.22*buck);
      for(let i=0;i<fingers.length;i++){
        const out=loose*(gentle?.8:.65+.35*Math.sin(deed.t*3.1+i*1.7));
        fingers[i].visible=out>.08;fingers[i].position.z=.09-.11*out;fingers[i].position.y=.012+.02*out;
      }
      under.updateMatrixWorld(true);
      const press=id==='rap'?Math.sin(Math.PI*ease(deed.stroke,.1,.7)):0;
      for(const [s,x] of [['L',.11],['R',-.11]]){
        if(id==='rap'&&s==='L')continue;
        goal.copy(board.localToWorld(c.set(x,.07,-.17)));
        if(id==='rap'&&!done)goal.y+=.13*(1-press);
        hand(hero,s,goal,id==='rap'||done?1:deed.held?1:.75,1,id==='rap'?.9:.15);
      }
      if(loose>.3)puff(board.localToWorld(grip.set(0,-.08,-.2)),deed.t,loose*.6,gentle,still);
    }else if(id==='ring'){
      // Brass on stone, lifted and brought down for each ring.
      const strike=Math.sin(Math.PI*ease(deed.stroke,.05,.75));
      ahead(hero,0,0,0,c);
      goal.copy(at).sub(c);const gap=goal.length();
      goal.normalize().multiplyScalar(Math.min(.32,gap)).add(c);
      goal.y+=gentle?.04:.13*(1-strike)-(done?.21*ease(deed.after,0,1.35):0);
      hand(hero,'R',goal,1,1,.6);
      striker.visible=true;holding(hero,'R',striker.position);
      front.subVectors(at,striker.position).normalize();
      striker.quaternion.setFromUnitVectors(goal.set(0,1,0),front);
      striker.position.addScaledVector(front,.05);
      striker.scale.y=.17/.11;
    }else if(id==='offer'){
      // A flat palm, held still just under where her muzzle will arrive.
      ahead(hero,.17,-.1,-.04,mid);
      goal.copy(at);goal.y-=.05;
      mid.lerp(goal,ease(k,.25,1));
      hand(hero,'R',mid,1,1,0);
    }else if(id==='stroke'){
      // Down her nose, then lift clear and begin again at the top.
      const u=gentle?.5:deed.stroke;
      goal.copy(at);goal.y+=.1-.15*ease(u,.05,.85)+(done?.03:0);
      hand(hero,'R',goal,1,1,0);
    }else if(id==='catch'){
      // `at` is the loop on the post. The hem it hangs from is above it.
      const near=gentle?1:(deed.swing+1)/2;
      ahead(hero,.24,-.06,-.02,goal);
      rest.copy(at);rest.y+=.3;rest.z-=.42;rest.x-=.1;
      tip.lerpVectors(rest,goal,near);
      hand(hero,'R',ahead(hero,.17,-.08,-.08,mid),.85,1,0);
      banner(at,tip);
    }else if(id==='tuck'){
      ahead(hero,.22,-.08,-.02,mid);
      tip.lerpVectors(mid,at,ease(k,0,.75));
      if(!done){
        hand(hero,'R',tip,1,1,.6);
        hand(hero,'L',goal.copy(at).addScaledVector(lat.set(front.z,0,-front.x),.04),ease(k,0,.3));
      }else tip.copy(at).y-=.06*ease(deed.after,0,.3);
      banner(at,tip);
    }else if(id==='press'){
      const up=done?1-ease(deed.after,.4,.85):deed.held?ease(k,0,.12):.45;
      ahead(hero,0,0,0,c);
      goal.copy(at).sub(c);const gap=goal.length();
      goal.normalize().multiplyScalar(Math.min(.32,gap)).add(c);
      mid.copy(ahead(hero,.14,-.12,-.06,mid)).lerp(goal,up);
      hand(hero,'R',mid,1,1,.6);
      striker.visible=true;holding(hero,'R',striker.position);
      front.subVectors(at,striker.position);
      const reachTip=Math.min(.145,front.length());
      striker.quaternion.setFromUnitVectors(goal.set(0,1,0),front.normalize());
      striker.position.addScaledVector(front,reachTip-.085);
      striker.scale.y=.17/.11;
      // The stone breathes, slower and smaller the longer the brass stays.
      puff(at,deed.t,done?0:1-k,gentle,still);
    }
  }
  function banner(at,end){
    eye.visible=true;eye.position.copy(at);
    rest.copy(at);rest.x+=.07;rest.y+=.42;rest.z-=.07;
    sag.lerpVectors(rest,end,.55);sag.y-=.07;
    span(tail,rest,sag);span(tailEnd,sag,end);
  }

  // `cast` holds the rigs present; `at` is a world point, `ground` the height there.
  function apply(deed,cast,gentle){
    hide();
    if(!deed)return;
    const {hero,elias,mother,father,at,ground}=cast;
    if(!hero)return;
    if(deed.work)return work(deed,cast,gentle);
    if(deed.id==='palm')return story.palm(deed,cast,gentle);
    if(deed.id==='invite')return story.invite(deed,cast,gentle);
    const u=deedPose(deed,gentle),id=deed.id;
    const away=1-ease(u,.86,1);
    if(id==='stamp'){
      // Shift onto the right boot, lift the left heel, then plant it sharply.
      if(gentle)return;
      const lift=ease(u,0,.48)*(1-ease(u,.48,.68));
      for(const [joint,angle] of [['thighL',-.55],['shinL',.84],['footL',-.29]])
        hero.bones['DEF-'+joint]?.quaternion.multiply(spin.setFromAxisAngle(X,angle*lift));
      hero.root.updateMatrixWorld(true);
    }else if(id==='bell'){
      if(!father)return;
      near(father,hero,deed.pending?0:ease(u,0,.24)*away,true);
      bone(father,'upper_armR',c);bone(hero,'upper_armR',mid);mid.add(c).multiplyScalar(.5);mid.y-=.14;
      hand(father,'R',mid,ease(u,0,.34)*(1-ease(u,.6,.82)));
      const take=ease(u,.18,.46);
      goal.copy(mid).lerp(ahead(hero,.09,-.11,.02,c),ease(u,.6,.82));
      hand(hero,'R',goal,take*away);
      bell.visible=u<.97;
      holding(u<.53?father:hero,'R',bell.position);bell.position.y-=.02;
    }else if(id==='child'){
      if(!mother)return;
      near(mother,hero,deed.pending?0:ease(u,0,.24)*away,true);
      const pass=ease(u,.34,.72);
      const from=mother.gear.baby,to=hero.gear.baby;
      // A resumed page can load the parents after the handoff. Don't hide
      // the carried model unless the transfer has two real attachment points.
      bundle.visible=!deed.pending&&u<.93&&!!from?.parent&&!!to?.parent;
      if(bundle.visible){
        if(!bundle.children.length)bundle.add(new T.Mesh(from.geometry,from.material));
        from.matrixWorld.decompose(mid,fromWrap,fromScale);
        to.matrixWorld.decompose(goal,toWrap,toScale);
        bundle.scale.lerpVectors(fromScale,toScale,pass);
        bundle.quaternion.slerpQuaternions(fromWrap,toWrap,pass);
      }else{
        ahead(mother,.17,-.14,0,mid);
        ahead(hero,.13,-.15,0,goal);
      }
      bundle.position.lerpVectors(mid,goal,pass);
      bundle.position.y+=.05*Math.sin(Math.PI*pass);
      for(const [who,w] of [[mother,ease(u,0,.26)*(1-ease(u,.7,.9))],[hero,ease(u,.16,.44)*away]]){
        for(const s of 'LR'){
          c.copy(bundle.visible?bundle.position:mid);
          lat.set(s==='L'?.09:-.09,-.045,0).applyQuaternion(who.root.quaternion);
          hand(who,s,goal.copy(c).add(lat),w);
        }
      }
      // Held out from her, then into his arms: the coat closes at the end.
      if(to&&bundle.visible)to.visible=false;
    }else if(id==='dig'||id==='stones'||id==='plank'){
      const down=ease(u,.08,.24)*(1-ease(u,.82,.96));
      // Bend from the back: a knee alone leaves the hands short of the soil.
      for(const name of ['spine001','spine002','spine003'])
        hero.bones['DEF-'+name]?.quaternion.multiply(spin.setFromAxisAngle(X,(id==='plank'?.65:.5)*down));
      hero.root.updateWorldMatrix(true,true);
      ahead(hero,.22,0,0,mid);mid.y=ground+.07;
      if(id==='plank'&&at){
        // Press on the plank itself.
        ahead(hero,0,0,0,c);goal.copy(at).sub(c);goal.y=0;
        const reachable=Math.min(.3,goal.length());
        goal.normalize().multiplyScalar(reachable).add(c);
        mid.x=goal.x;mid.z=goal.z;
      }
      if(id==='dig'){
        const stroke=Math.sin(u*Math.PI*9);
        for(const [s,sign] of [['L',1],['R',-1]]){
          goal.copy(mid).addScaledVector(lat.set(front.z,0,-front.x),.07*sign-.02*stroke);
          goal.addScaledVector(front,.05*stroke*sign);goal.y+=.07*Math.max(0,stroke*sign);
          hand(hero,s,goal,down);
        }
        flat.visible=down>.5;holding(hero,'R',flat.position);
      }else if(id==='stones'){
        const trip=(Math.min(.999,ease(u,.12,.86))*3)%1;
        const set=Math.sin(Math.PI*trip);
        goal.copy(mid).addScaledVector(lat.set(front.z,0,-front.x),-.2*(1-set));
        goal.y+=.2*(1-set);
        for(const [s,sign] of [['L',1],['R',-1]]){
          c.copy(goal).addScaledVector(lat,.055*sign);
          hand(hero,s,c,down);
        }
        rock.visible=down>.5&&trip<.72;rock.position.copy(goal);
      }else{
        const knock=Math.sin(ease(u,.24,.74)*Math.PI);
        // Keep the free hand braced beside the striking hand.
        hand(hero,'L',c.copy(mid).addScaledVector(lat.set(front.z,0,-front.x),.18),down);
        goal.copy(mid);goal.y+=.11*(1-knock)-.08;
        hand(hero,'R',goal,down);
      }
    }else if(id==='latch'||id==='hook'){
      if(!at)return;
      const up=ease(u,0,.3)*away,turn=ease(u,.3,.82)*Math.PI*4;
      ahead(hero,0,0,0,c);
      goal.copy(at).sub(c);goal.y=0;
      const gap=goal.length();
      goal.normalize().multiplyScalar(Math.min(.34,gap)).add(c);
      goal.y=at.y;
      lat.set(front.z,0,-front.x);
      mid.copy(goal).addScaledVector(lat,.035*Math.sin(turn));mid.y+=.035*Math.cos(turn);
      hand(hero,'R',mid,up);
      hand(hero,'L',c.copy(goal).addScaledVector(lat,.085),up);
      const prop=id==='latch'?cloth:wire;
      prop.visible=up>.5&&u<.78;
      holding(hero,'R',prop.position);
      prop.position.lerp(at,ease(u,.58,.78));
    }else if(id==='wrist'){
      const up=ease(u,0,.28)*(1-ease(u,.9,1)*.5),turn=ease(u,.26,.8)*Math.PI*4;
      hand(hero,'L',ahead(hero,.17,-.13,.02,goal),up);
      holding(hero,'L',mid);
      goal.copy(mid).addScaledVector(lat.set(front.z,0,-front.x),-.055+.025*Math.sin(turn));
      goal.y+=.035*Math.cos(turn);
      hand(hero,'R',goal,up*(1-ease(u,.82,.96)));
      bone(hero,'handL',loop.position);bone(hero,'forearmL',c);
      loop.visible=u>.36;
      loop.quaternion.setFromUnitVectors(goal.set(0,0,1),c.sub(loop.position).normalize());
      loop.scale.setScalar(1.45-.45*ease(u,.5,.85));
    }else if(id==='wick'){
      if(!at)return;
      const up=ease(u,0,.32)*away;
      ahead(hero,0,0,0,c);
      goal.copy(at).sub(c);const gap=goal.length();
      goal.normalize().multiplyScalar(Math.min(.3,gap)).add(c);
      lat.set(front.z,0,-front.x);
      for(const [s,sign] of [['L',1],['R',-1]]){
        mid.copy(goal).addScaledVector(lat,.05*sign);mid.y+=.025*sign*Math.sin(u*Math.PI*8);
        hand(hero,s,mid,up);
      }
      holding(hero,'R',palm);
      mid.copy(palm).lerp(at,ease(u,.22,.7));
      c.copy(mid).sub(palm);
      const length=c.length();
      line.visible=length>.02;
      line.position.copy(palm).addScaledVector(c,.5);
      line.scale.set(1,length,1);
      if(length>.02)line.quaternion.setFromUnitVectors(goal.set(0,1,0),c.divideScalar(length));
    }else if(id==='hang'){
      if(!elias||!at)return;
      // Up in two hands, into his, then onto the nail over the door.
      if(atLintel(deed,gentle)){
        // The porch is raised above the path. Use the nail as the reference
        // for both the boot height and the short reach above his head.
        nail.visible=true;nail.position.copy(at);nail.position.y+=.044;
        elias.root.position.set(at.x+.17,at.y-1.3,at.z+.26);
        elias.root.rotation.y=Math.PI;
        elias.root.updateWorldMatrix(true,true);
        goal.copy(at);goal.y-=.33*(1-ease(u,.56,.81));
        hand(elias,'R',goal,away);
        holding(elias,'R',bell.position);
        bell.position.lerp(at,ease(u,.75,.84));bell.visible=true;
        return;
      }
      near(elias,hero,deed.pending?0:ease(u,0,.24));
      const lift=ease(u,0,.28),given=ease(u,.3,.48);
      bone(elias,'upper_armR',c);ahead(hero,.16,.03,0,mid);
      mid.lerp(c,.3);mid.y=Math.min(mid.y+.04,c.y-.08);
      for(const [s,sign] of [['L',1],['R',-1]]){
        goal.copy(mid).addScaledVector(lat.set(front.z,0,-front.x),.04*sign);
        hand(hero,s,goal,lift*(1-ease(u,.52,.7)));
      }
      goal.copy(mid);
      hand(elias,'R',goal,given*away);
      bell.visible=true;
      if(u<.45){holding(hero,'R',bell.position);holding(hero,'L',palm);bell.position.lerp(palm,.5)}
      else holding(elias,'R',bell.position);
    }
  }
  return {root,apply,story,lantern,shutter,under,board,fingers,bell,bundle,rock,flat,loop,line,cloth,wire,tail,tailEnd,eye,striker,breath};
}
