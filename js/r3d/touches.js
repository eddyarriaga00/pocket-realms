// Hands, feet and props for the physical actions. Runs after every actor has
// been posed, so contacts are solved against this frame's bones.
import * as T from 'three';
import {workshop} from './joinery.js';
import {loft} from '../eclipse/sunwheel.js';
import {holdAt,gripFrame,plant,reach} from './pose.js';
import {palmLocal} from './grip.js';
import {press,windowSeat,proofTimes,drawerTimes,porchTop,fenceTop,ease,tributes,tributeTimes} from '../eclipse/touches.js';

// Built with the room, so the drawer and cushion are shared by every visit.
export function touchFixtures(L,g,work){
  if(!L.press&&!L.loft)return;
  // Fixed boards join the existing room mesh. One moving mesh per room.
  const moving=workshop();
  const add=(parent,w,h,d,x,y,z,color)=>(parent===g?work:moving).board(color,w,h,d,x,y,z);
  if(L.press){
    const {x,z,w,d}=press.chest,front=z+d/2;
    add(g,w,.52,d,x,.26,z,'#6f432c');
    add(g,w+.08,.05,d+.06,x,.765,z,'#a9744a');
    for(const s of [-1,1])add(g,.055,.22,d,x+s*(w/2-.028),.63,z,'#6f432c');
    add(g,w,.22,.05,x,.63,z-d/2+.025,'#4f2e22');
    const drawer=g.userData.drawer=new T.Group();drawer.name='Proof drawer';g.add(drawer);
    add(drawer,w-.13,.025,d-.08,x,.555,z+.02,'#8f5d3c');
    for(const s of [-1,1])add(drawer,.025,.09,d-.08,x+s*(w/2-.08),.6,z+.02,'#8f5d3c');
    add(drawer,w-.09,.17,.045,x,.63,front,'#a86f45');
    // Fingers have rubbed the brass pull and the timber beneath it pale.
    add(drawer,.32,.07,.004,x+.17,.655,front+.025,'#c99a6c');
    add(drawer,.235,.028,.045,x+.17,.67,front+.046,'#d8ac5c');
    for(let i=0;i<3;i++)add(drawer,.3,.008,.36,x-.04+.03*i,.575+.008*i,z+.1,'#efdcb6');
  }
  if(L.loft){
    const {x,z,w,d,top}=windowSeat,floor=loft.height;
    add(g,w,.06,d,x,floor+top-.13,z,'#995937');
    for(const s of [-1,1])add(g,.08,top-.16,d-.06,x+s*(w/2-.07),floor+(top-.16)/2,z,'#653820');
    const cushion=g.userData.cushion=new T.Group();cushion.name='Seat cushion';
    cushion.position.set(x,floor+top-.1,z);g.add(cushion);
    add(cushion,w-.08,.1,d-.04,0,.05,0,'#742d39');
    for(const s of [-1,1])add(cushion,.025,.104,d-.035,s*(w/2-.16),.05,0,'#e3b266');
  }
  const part=new T.Mesh(moving.build(),new T.MeshLambertMaterial({vertexColors:true}));
  part.castShadow=part.receiveShadow=true;
  (L.press?g.userData.drawer:g.userData.cushion).add(part);
}

function proofArt(){
  const c=document.createElement('canvas');c.width=128;c.height=160;
  const x=c.getContext('2d');
  // A two-ink river block with the printer’s vermilion seal. Paint once.
  const paper='#f8e6be',ink='#28344a',wash='#648486',red='#ad3b28';
  x.fillStyle=paper;x.fillRect(0,0,128,160);
  x.strokeStyle=ink;x.lineWidth=2;x.strokeRect(7,7,114,146);
  x.save();x.beginPath();x.rect(10,10,108,140);x.clip();
  x.fillStyle=red;x.beginPath();x.arc(82,34,16,0,2*Math.PI);x.fill();
  const shape=(color,d)=>{x.fillStyle=color;x.fill(new Path2D(d))};
  shape(wash,'M9 52 L37 21 54 42 63 37 90 59 108 42 120 51 V77 H9Z');
  shape(paper,'M22 40 L37 21 48 36 38 31 34 36 32 33Z');
  shape(ink,'M8 38 L43 58 67 66 8 97Z M120 49 L64 66 120 76Z');
  shape(wash,'M57 64 Q114 67 73 78 C-10 99 103 94 93 121 Q91 136 48 151 H10 Q78 120 46 111 Q-8 91 60 76 Q89 69 57 66Z');
  shape(paper,'M30 97 Q33 100 55 106 Q81 112 71 124 Q76 113 49 108Z M24 146 L66 127 48 139Z');
  for(const [u,v,h] of [[15,88,45],[26,81,30],[106,92,41],[96,87,25],[115,102,41],[15,152,58],[26,141,29]]){
    x.fillStyle=ink;x.fillRect(u-1,v-h,2,h);
    for(let i=0;i<4;i++){
      const w=h*(.09+.036*i),y=v-h+i*h*.18;
      x.beginPath();x.moveTo(u,y);x.lineTo(u+w,y+h*.32);x.lineTo(u-w,y+h*.32);x.fill();
    }
  }
  shape(ink,'M19 88 Q55 75 94 87 V94 Q55 82 19 95Z');
  x.fillStyle=ink;for(let i=0;i<6;i++)x.fillRect(24+i*13,79-Math.sin(i*.63)*5,2,10);
  x.fillStyle=red;x.fillRect(94,127,17,17);
  x.fillStyle=paper;x.fillRect(97,132,11,2);x.fillRect(101,130,2,11);
  x.restore();
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t;
}

export function makeTouches(scene,posy){
  const sheet=new T.Mesh(new T.PlaneGeometry(.2,.25),
    new T.MeshBasicMaterial({map:proofArt(),side:T.DoubleSide,color:0xe8dcc4}));
  sheet.name='Printed proof';sheet.visible=false;scene.add(sheet);
  const point=new T.Vector3(),goal=new T.Vector3(),pole=new T.Vector3(),ahead=new T.Vector3(),
    side=new T.Vector3(),a=new T.Vector3(),b=new T.Vector3(),spin=new T.Quaternion(),X=new T.Vector3(1,0,0),Z=new T.Vector3(0,0,1);
  const at=(ch,name,out)=>out.setFromMatrixPosition(ch.bones['DEF-'+name].matrixWorld);
  const chest=(ch,out)=>at(ch,'upper_armL',out).add(at(ch,'upper_armR',point)).multiplyScalar(.5);
  const turn=(ch,name,axis,angle)=>ch.bones['DEF-'+name]?.quaternion.multiply(spin.setFromAxisAngle(axis,angle));
  const forward=ch=>{ch.root.getWorldDirection(ahead).setY(0).normalize();side.set(ahead.z,0,-ahead.x);return ahead};
  // +X of the rig is its left side.
  function hand(ch,s,target,fingers,palm,weight,curl=.45){
    pole.copy(side).multiplyScalar(s==='L'?.7:-.7);pole.y-=1;pole.addScaledVector(ahead,-.3);
    holdAt(ch,s,target,gripFrame(fingers.x,fingers.y,fingers.z,palm.x,palm.y,palm.z),pole,weight,curl);
  }
  const up=new T.Vector3(0,1,0),fingers=new T.Vector3(),palm=new T.Vector3();

  const pull=new T.Vector3(),inDrawer=new T.Vector3(),contact=new T.Vector3(),read=new T.Vector3(),bag=new T.Vector3(),edge=new T.Vector3();
  const basis=new T.Matrix4(),across=new T.Vector3(),normal=new T.Vector3(),spine=new T.Vector3();
  function proof(act,hero,clerk,room,floor){
    const times=act.give?proofTimes:drawerTimes,t=act.t;
    const open=ease(t,times.pull-.35,times.pull)*(1-ease(t,times.close,times.close+.35));
    const slide=.24*open,{x,z,d}=press.chest;
    const drawer=room.userData.drawer;
    if(drawer)drawer.position.z=slide;
    if(!clerk)return;
    const origin=room.position;
    clerk.root.updateWorldMatrix(true,true);hero.root.updateWorldMatrix(true,true);
    pull.set(origin.x+x+.21,floor+.67,origin.z+z+d/2+.05+slide);
    forward(clerk);
    const grab=ease(t,times.approach-.3,times.pull-.35);
    const offer=act.give?ease(t,times.lift-.2,times.contact)*(1-ease(t,times.contact+.25,times.close)):0;
    const bend=grab*(1-offer)*(1-ease(t,times.leave,times.leave+.3));
    turn(clerk,'spine002',X,.24*bend);clerk.root.updateWorldMatrix(true,true);
    const release=1-ease(t,times.close+.32,times.end-.64);
    fingers.subVectors(pull,chest(clerk,a)).normalize();
    if(!act.give||t<times.pull||t>=times.leave+.2){
      hand(clerk,'R',pull,fingers,up,grab*release,.74);
      sheet.visible=false;
      return;
    }
    inDrawer.set(origin.x+x+.08,floor+.6,origin.z+z+.24+slide);
    contact.copy(chest(clerk,a)).lerp(chest(hero,b),.5);
    contact.y-=.055;
    read.copy(chest(hero,b)).addScaledVector(forward(hero),.15);read.y-=.115;
    bag.copy(hero.root.position).addScaledVector(side,-.16);bag.y+=.56*hero.root.scale.y/.64;
    goal.copy(inDrawer).lerp(contact,ease(t,times.lift-.25,times.contact-.1));
    goal.y+=.12*Math.sin(Math.PI*ease(t,times.pull,times.contact));
    goal.lerp(read,ease(t,times.contact,times.contact+.45)).lerp(bag,ease(t,times.close,times.leave+.1));
    sheet.visible=true;sheet.position.copy(goal);
    // Lay the sheet flat in the drawer. Tilt its surface toward the reader
    // only once it belongs to them. Solve both gloves on the actual edges.
    across.subVectors(chest(clerk,a),chest(hero,b)).setY(0).normalize();
    const tilt=ease(t,times.contact,times.contact+.48)*.74;
    normal.copy(up).multiplyScalar(Math.cos(tilt)).addScaledVector(across,-Math.sin(tilt));
    spine.crossVectors(across,up).normalize();
    across.crossVectors(normal,spine).normalize();
    sheet.quaternion.setFromRotationMatrix(basis.makeBasis(spine,across,normal));
    sheet.scale.setScalar(1-.6*ease(t,times.leave-.1,times.leave+.2));
    // Clerk keeps the far edge until the near one is taken.
    a.copy(across);
    forward(clerk);
    // The same hand pulls the drawer, lifts a print and closes it.
    const give=ease(t,times.pull,times.lift-.3)*(1-ease(t,times.contact+.05,times.close));
    fingers.copy(a).negate();
    edge.copy(pull).lerp(point.copy(goal).addScaledVector(a,.108),give);
    hand(clerk,'R',edge,fingers,up,release,.6);
    forward(hero);
    const take=ease(t,times.lift,times.contact-.04)*(1-ease(t,times.leave+.1,times.leave+.45));
    hand(hero,'R',edge.copy(goal).addScaledVector(a,-.108*sheet.scale.x),a,up,take,.55);
  }

  function seat(act,hero,room,floor,gentle){
    const w=act.weight||0,{x,sit,top}=windowSeat,cushion=room.userData.cushion;
    floor+=loft.height;
    const origin=room.position,squash=gentle?w:w*(1+.25*Math.sin(Math.PI*ease(act.t,.3,.75)));
    if(cushion)cushion.scale.y=1-.3*squash;
    const r=hero.root;
    r.position.x+=(origin.x+x-r.position.x)*w;
    r.position.z+=(origin.z+sit-r.position.z)*w;
    r.updateWorldMatrix(true,true);
    const hip=floor+top-.035*squash+.15*r.scale.y;
    r.position.y+=(hip-at(hero,'thighL',a).y)*w;
    r.updateWorldMatrix(true,true);
    // Long legs rest their soles on the boards. Short ones swing free.
    forward(hero);
    for(const s of 'LR'){
      at(hero,'foot'+s,goal);
      const short=floor+.07-goal.y;
      if(short>0){goal.y+=short;pole.copy(ahead);pole.y=1;plant(hero,s,goal,w,pole)}
    }
    if(act.reading==null)return;
    const lift=(gentle?1:ease(act.reading,0,.5))*w;
    turn(hero,'spine002',X,.07*lift);turn(hero,'neck',X,.3*lift);
    hero.root.updateWorldMatrix(true,true);
    forward(hero);
    const page=read.copy(chest(hero,b)).addScaledVector(ahead,.14+.07*lift);
    page.y-=.13+.13*(1-lift);
    sheet.visible=lift>.02;sheet.position.copy(page);sheet.scale.setScalar(1.15*lift);
    sheet.lookAt(chest(hero,a).addScaledVector(up,.3));
    fingers.copy(ahead).add(up).normalize();
    for(const s of 'LR'){
      const k=s==='L'?1:-1;
      goal.copy(page).addScaledVector(side,.11*k*lift);goal.y-=.04;
      palm.copy(side).multiplyScalar(-k);
      hand(hero,s,goal,fingers,palm,lift,.55);
    }
  }

  function lean(act,hero,height){
    const w=act.weight||0,{x,z,rest,wall,cx,cz}=act.spot,r=hero.root;
    const deck=height(cx,cz)+porchTop;
    r.position.z+=(rest-r.position.z)*w;
    r.position.y+=(deck-r.position.y)*w;
    r.rotation.x-=.085*w;
    r.updateWorldMatrix(true,true);
    forward(hero);
    // One boot up behind, sole to the boards. Both palms rest on the wall.
    goal.set(x-.07,deck+.2*r.scale.y/.64,wall+.09);
    pole.set(-.12,.1,1);
    plant(hero,'R',goal,w,pole);
    turn(hero,'neck',X,.08*w);
    for(const s of 'LR'){
      const k=s==='L'?1:-1;
      goal.set(x+.19*k,deck+.5*r.scale.y/.64,wall+.025);
      fingers.set(.15*k,-1,0);palm.set(0,0,1);
      hand(hero,s,goal,fingers,palm,w,.18);
    }
  }

  const torso=['spine001','spine002','spine003'];
  function vault(act,hero,height){
    const {mid,nx,nz}=act.spot,r=hero.root,u=act.u||0;
    const air=Math.sin(Math.PI*ease(u,.12,.9)),rail=height(mid.x,mid.z)+fenceTop;
    r.position.y+=.29*air;
    r.updateWorldMatrix(true,true);
    forward(hero);
    // Both boots swing out to the right of the planted left hand.
    const swing=ease(u,.14,.4)*(1-ease(u,.7,.92));
    for(const s of 'LR'){
      at(hero,'thigh'+s,goal);
      goal.addScaledVector(side,-(s==='L'?.22:.34)).addScaledVector(ahead,.1);goal.y-=.06;
      pole.copy(ahead).addScaledVector(up,1);
      plant(hero,s,goal,swing,pole);
    }
    // Fold over the supporting shoulder. The boots pass on the other side.
    const brace=ease(u,.12,.36)*(1-ease(u,.58,.83));
    for(const bone of torso){
      turn(hero,bone,Z,-.3*brace);
      turn(hero,bone,X,.22*brace);
    }
    hero.root.updateWorldMatrix(true,true);
    // Hips and boots stay above the top rail for every build.
    const off=Math.abs((r.position.x-mid.x)*nx+(r.position.z-mid.z)*nz);
    const near=1-ease(off,.22,.45);
    const low=Math.min(at(hero,'footL',a).y-.06,at(hero,'footR',a).y-.06,at(hero,'thighL',a).y-.1);
    if(near>0&&low<rail){r.position.y+=(rail-low)*near;r.updateWorldMatrix(true,true)}
    forward(hero);
    goal.set(mid.x,rail,mid.z).addScaledVector(side,.24);
    fingers.copy(ahead);palm.set(0,-1,0);
    hand(hero,'L',goal,fingers,palm,ease(u,.1,.28)*(1-ease(u,.6,.76)),.35);
  }

  const bouquets=[];
  function tribute(act,hero,height,gentle){
    const r=hero.root,w=gentle?1:act.weight||0,elapsed=act.t-act.walk;
    if(elapsed<0)return;
    r.updateWorldMatrix(true,true);
    const low=Math.min(at(hero,'shinL',a).y,at(hero,'shinR',b).y);
    r.position.y+=(height(r.position.x,r.position.z)+.056-low)*w;
    const carrying=!act.placed&&act.out==null,release=tributeTimes.place;
    // On the first visit ease the hands back after opening the fingers.
    // A return visit is just a bow. No flowers reappear in the hands.
    const lay=gentle?+(carrying||!!act.laid):(carrying||act.laid)?
      w*ease(elapsed,tributeTimes.kneel,release-.25)*(1-ease(elapsed,release+.09,release+.72)):0;
    turn(hero,'spine001',X,.56*lay);
    turn(hero,'spine002',X,.26*w+.34*lay);
    turn(hero,'neck',X,.16*w);
    r.updateWorldMatrix(true,true);
    forward(hero);
    const flowers=tributes[act.key].flowers;
    // The last few inches are a short fall. The two grave markers each
    // get their own bunch, staying in the corresponding hand until release.
    const drop=gentle?0:Math.max(0,Math.min(1,(elapsed-release+.25)/.25));
    for(let i=0;i<flowers.length;i++){
      const q=flowers[i],arm=i?'L':'R';
      if(lay){
        goal.set(q.x,height(q.x,q.z)+.06,q.z);
        pole.set(0,-.2,0).addScaledVector(side,i?1:-1);
        reach(hero,arm,goal,lay,pole);
        hero.bones['DEF-upper_arm'+arm].updateWorldMatrix(true,true);
      }
      if(carrying&&posy&&!gentle){
        let bunch=bouquets[i];
        if(!bunch){bunch=bouquets[i]=posy();scene.add(bunch)}
        bunch.visible=true;
        at(hero,'hand'+arm,bunch.position);
        bunch.rotation.y=r.rotation.y*(1-lay);
        if(drop){
          const p=bunch.position;
          p.x+=(q.x-p.x)*drop;
          p.z+=(q.z-p.z)*drop;
          p.y+=(goal.y-.02-p.y)*drop*drop;
        }
      }
    }
  }

  return (act,{hero,clerk,room,floor,height,gentle})=>{
    if(!act||act.kind!=='proof')sheet.visible=false;
    for(const bunch of bouquets)bunch.visible=false;
    if(room){
      const {drawer,cushion}=room.userData;
      if(drawer&&act?.kind!=='proof')drawer.position.z=0;
      if(cushion&&act?.kind!=='seat')cushion.scale.y=1;
    }
    if(!act||!hero)return;
    if(act.kind==='proof'&&room)proof(act,hero,clerk,room,floor);
    else if(act.kind==='seat'&&room)seat(act,hero,room,floor,gentle);
    else if(act.kind==='tribute')tribute(act,hero,height,gentle);
    else if(act.kind==='lean')lean(act,hero,height);
    else if(act.kind==='vault')vault(act,hero,height);
  };
}

// A vendor tells the takings over: coins heaped in the left palm, the right
// hand moving them across one at a time. Purely visual.
export function coinCount(scene){
  const geo=new T.CylinderGeometry(.021,.021,.007,12);
  const gold=new T.MeshLambertMaterial({color:0xf0bd52,emissive:0x4a3208});
  const coins=Array.from({length:5},()=>{const o=new T.Mesh(geo,gold);o.name='Vendor coin';o.visible=false;scene.add(o);return o});
  const at=new T.Vector3(),pole=new T.Vector3(),palm=new T.Vector3(),pick=new T.Vector3(),turn=new T.Quaternion();
  const up=new T.Vector3(0,1,0),frame=new T.Quaternion();
  const cup=gripFrame(-.8,0,.6,0,1,0),pinch=gripFrame(.8,-.35,.45,0,-1,0);
  const ease=T.MathUtils.smoothstep;
  function hide(){for(const coin of coins)coin.visible=false}
  // `beat` is seconds since the sale, `left` how long the count still runs.
  return {coins,hide,show(ch,beat,left,calm,counter=false){
    const weight=ease(beat,0,.35)*ease(left,0,.35);
    if(!ch||weight<=0){hide();return}
    const r=ch.root,s=r.scale.y;
    turn.setFromAxisAngle(up,r.rotation.y);
    // Count above the Press counter and its stack of books.
    const raise=counter?.37:0;
    const local=(x,y,z)=>at.set(x*s,(y+raise)*s,z*s).applyQuaternion(turn).add(r.position);
    holdAt(ch,'L',local(.07,.97,.27),frame.multiplyQuaternions(turn,cup),
      pole.set(.8,-1,-.3).applyQuaternion(turn),weight,.3);
    // One coin every half second: reach down, take it, set it by the thumb.
    const n=calm?0:Math.min(2,Math.max(0,Math.floor((beat-.4)/.5)));
    const u=calm?0:T.MathUtils.clamp((beat-.4-n*.5)/.5,0,1);
    const lift=Math.sin(Math.PI*u);
    holdAt(ch,'R',local(.015-.045*lift,1.035+.05*lift,.275),frame.multiplyQuaternions(turn,pinch),
      pole.set(-.8,-1,-.3).applyQuaternion(turn),weight,.55);
    ch.bones['DEF-handL'].localToWorld(palmLocal(palm));
    ch.bones['DEF-handR'].localToWorld(pick.set(0,.135,.035));
    coins.forEach((coin,i)=>{
      coin.visible=weight>.6;
      // Three go across; two stay heaped in the middle of the palm.
      const moved=i<3&&!calm&&(i<n||i===n&&u>.75);
      at.set(moved?.045:-.012+(i%2)*.022,.012+(moved?i:i%3)*.0075,moved?.02:(i%3)*.012-.012)
        .multiplyScalar(s).applyQuaternion(turn).add(palm);
      coin.position.copy(at);
      if(!calm&&i===n&&u>.3&&u<=.75)coin.position.copy(pick);
      coin.scale.setScalar(s);
    });
  }};
}
