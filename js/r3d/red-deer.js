import {wildCoat} from './wild-coat.js';
import * as T from 'three';
import {coatBuilder} from './coat.js';
import {sculpt} from './predators.js';

// The woodland red stag. Faces +z and stands on y = 0, in the same units as
// the Cinder Stag so the trail keeps its scale. One surface per moving part.
const BODY_Y=1.5;
// Legs in order: left fore, right fore, left hind, right hind.
const LEGS=[0,1,2,3].map(i=>{
  const fore=i<2;
  return {fore,x:i%2?.2:-.2,hipY:fore?-.12:-.05,hipZ:fore?.5:-.55,footZ:fore?.5:-.62,
    upper:fore?.71:.78,lower:fore?.52:.6,bend:fore?1:-1};
});
const FETLOCK=.17;
const WALK=[.25,.75,0,.5],BOUND=[.45,.55,0,.08];

let parts;
function build(){
  const {loft,oval,finish,parts:out}=coatBuilder();
  const c=h=>new T.Color(h);
  const russet=c('#8d5333'),sun=c('#a96b41'),shade=c('#6b3d29'),mane=c('#513226');
  const belly=c('#b9936b'),cream=c('#e4cea2'),dark=c('#2a1c18'),hoof=c('#211b1c');
  const flank=(u,v)=>v<-.6?belly:v>.9?shade:v<-.1?sun:russet;
  const patch=c('#cfae83');
  const rump=(u,v)=>v<-.6?belly:v<.65&&Math.abs(u)<.82?patch:russet;

  // 0 body: deep chest, high withers, tucked flank and a pale rump.
  loft([[-.87,.05,0,0,cream],[-.83,.06,.17,.2,rump],[-.72,.05,.29,.315,rump],
    [-.64,.045,.315,.33,flank],[-.5,.03,.335,.34,flank],[-.24,-.01,.285,.31,flank],[0,-.04,.305,.35,flank],
    [.28,-.03,.345,.41,flank],[.5,.02,.33,.43,flank],[.68,0,.275,.37,flank],
    [.8,-.02,.17,.25,shade],[.85,-.02,0,0,shade]],true,14);
  finish();

  // 1, 2 neck, in two joints so it can arch up or reach the grass. The lower
  // half carries the dark winter ruff.
  // Front pigment blends across the joint so the two halves read as one.
  const ruff=k=>(u,v)=>russet.clone().lerp(mane,k*Math.max(0,v));
  loft([[-.16,-.02,0,0,shade],[-.07,0,.235,.31,russet],[.12,.012,.215,.3,ruff(.75)],
    [.34,.015,.172,.232,ruff(.95)],[.5,0,.142,.184,ruff(.75)],[.61,0,0,0,russet]],false,12);
  // Taper the dark bib into uneven locks under the throat.
  for(let i=-3;i<=3;i++){
    const x=i*.046,edge=Math.abs(i)/3,b=.29-edge*.08,h=.23+(i%2)*.026;
    loft([[-.056,b+.065,0,0,mane,x],[h*.5,b,.036,.049,mane,x],
      [h,b-.059,.041,.058,mane,x],[h+.105,b-.099,0,0,shade,x]],false,6);
  }
  finish();
  loft([[-.1,0,0,0,russet],[-.02,0,.128,.166,ruff(.75)],[.2,.008,.12,.15,ruff(.55)],
    [.42,0,.108,.134,ruff(.2)],[.55,0,.09,.1,russet],[.59,0,0,0,russet]],false,12);
  finish();

  // 3 head: broad brow tapering to a soft muzzle with a pale chin band.
  const face=(u,v)=>v>.6?shade:v<-.6?belly:russet;
  const muzzle=(u,v)=>v<-.25?cream:mane;
  loft([[-.13,0,0,0,shade],[-.08,.005,.105,.115,russet],[.02,.01,.148,.142,face],
    [.11,0,.138,.13,face],[.2,-.025,.098,.098,face],[.32,-.05,.076,.078,face],
    [.41,-.064,.074,.072,muzzle],[.455,-.068,.08,.072,cream],[.49,-.07,.072,.064,muzzle],
    [.53,-.072,.045,.043,dark],[.55,-.073,0,0,dark]],true,14);
  for(const s of [-1,1]){
    oval(s*.102,.069,.141,.028,.021,.08,belly,8);
    oval(s*.121,.003,.15,.028,.016,.047,mane,8);
    oval(s*.047,-.052,.513,.024,.021,.028,dark,7);
    oval(s*.116,.036,.098,.03,.052,.066,cream,10);
    oval(s*.12,.094,.082,.033,.015,.062,shade,8,s*.12);
  }
  oval(0,-.11,.462,.05,.008,.055,dark,8);
  finish();

  // 4, 5 thigh and forearm: muscle above a slender joint.
  for(const {fore,upper:L} of [LEGS[0],LEGS[2]]){
    const forward=fore?0:.05;
    loft([[-L-.035,0,0,0,shade],[-L,0,.048,.058,shade],[-L*.86,0,.043,.052,russet],
      [-L*.56,forward*.5,.055,fore?.07:.075,russet],[-L*.33,forward,fore?.082:.088,fore?.108:.15,sun],
      [-L*.1,forward,fore?.104:.12,fore?.158:.215,russet],[.08,forward*.4,.096,fore?.14:.19,russet],
      [.16,0,0,0,russet]],false,10);
    finish();
  }
  // 6, 7 cannon bones, pale and fine below the hock.
  for(const {lower:L} of [LEGS[0],LEGS[2]]){
    loft([[-L-.025,0,0,0,mane],[-L,0,.041,.047,mane],[-L*.88,0,.029,.034,belly],
      [-L*.45,0,.031,.038,mane],[-L*.1,0,.042,.052,shade],[0,0,.05,.062,shade],
      [.055,0,0,0,shade]],false,8);
    finish();
  }
  // 8 pastern and cloven hoof. The slant is built in so the sole stays level.
  loft([[-FETLOCK,.072,0,0,hoof],[-FETLOCK+.002,.072,.056,.075,hoof],
    [-.12,.058,.047,.061,hoof],[-.095,.046,.033,.037,cream],[-.05,.022,.029,.033,mane],
    [0,0,.042,.048,mane],[.035,0,0,0,mane]],false,8);
  for(const s of [-1,1])oval(s*.027,-FETLOCK+.028,.126,.024,.027,.04,hoof,6);
  finish();

  // 9 eyes, a separate surface so they can blink and widen.
  for(const s of [-1,1]){
    oval(s*.135,0,.004,.022,.032,.043,c('#140d0c'),10);
    oval(s*.156,.012,.018,.006,.009,.011,c('#fff6e6'),6);
  }
  finish();

  // 10, 11 ears: cupped leaves with a pale lining and dark tip.
  for(const s of [-1,1]){
    const ear=sculpt();
    ear.sweep(russet,[[0,0,0,.035,.03],[s*.025,.09,-.004,.072,.028],[s*.05,.19,-.012,.074,.022],
      [s*.07,.28,-.022,.042,.014],[s*.08,.335,-.028,0]],10);
    ear.sweep(cream,[[s*.006,.035,.026,0],[s*.027,.11,.022,.043,.012],
      [s*.048,.2,.01,.044,.01],[s*.066,.27,-.004,0]],8);
    ear.sweep(dark,[[s*.063,.265,-.02,.046,.017],[s*.08,.34,-.028,0]],10);
    out.push(ear.finish());
  }

  // 12 antlers: brow, bay and tray tines under a three point crown.
  const rack=sculpt(),horn=c('#8a6a4a'),tip=c('#d9c39a');
  for(const s of [-1,1]){
    const tine=(rings,n=6)=>rack.sweep(horn,rings.map(([x,y,z,w])=>[s*x,y,z,w]),n);
    const point=(a,b,w)=>{
      const mid=a.map((v,i)=>v+(b[i]-v)*.62);
      tine([[...a,w],[...mid,w*.6]]);
      rack.sweep(tip,[[s*mid[0],mid[1],mid[2],w*.6],[s*b[0],b[1],b[2],0]],6);
    };
    tine([[.06,.09,0,.047],[.085,.16,-.015,.036],[.17,.32,-.09,.032],[.27,.47,-.14,.029],
      [.34,.65,-.14,.026],[.35,.81,-.1,.022]],7);
    // Raised burr at the antler base.
    tine([[.065,.11,0,.04],[.072,.133,-.007,.057],[.079,.153,-.012,.039]],10);
    point([.075,.14,-.005],[.15,.23,.25],.027);
    point([.115,.22,-.045],[.25,.35,.14],.022);
    point([.27,.47,-.14],[.42,.6,.05],.022);
    point([.35,.81,-.1],[.33,1.04,.01],.022);
    point([.35,.79,-.105],[.47,.99,-.13],.019);
    point([.34,.73,-.12],[.28,.93,-.25],.019);
  }
  out.push(rack.finish());

  // 13 short tail, cream underneath for the alarm flash.
  loft([[-.23,-.05,0,0,cream],[-.19,-.05,.045,.028,(u,v)=>v<0?cream:shade],
    [-.1,-.022,.082,.05,(u,v)=>v<-.1?cream:russet],[.03,0,.065,.055,russet],
    [.08,0,0,0,russet]],true,10);
  finish();
  for(const g of out)wildCoat(g);
  return out;
}

const clamp=v=>Math.max(0,Math.min(1,v));
const ease=v=>v*v*(3-2*v);
const mix=(a,b,k)=>a+(b-a)*k;

export function redDeer(){
  parts??=build();
  const material=new T.MeshLambertMaterial({vertexColors:true,map:wildCoat(),color:new T.Color(1.21,1.21,1.21)});
  function skin(i,parent,x=0,y=0,z=0){
    const mesh=new T.Mesh(parts[i],material);
    mesh.position.set(x,y,z);
    mesh.castShadow=mesh.receiveShadow=true;
    parent.add(mesh);
    return mesh;
  }
  const root=new T.Group(),body=skin(0,root,0,BODY_Y,0);
  const neck=skin(1,body,0,.12,.6),throat=skin(2,neck,0,.5,0),head=skin(3,throat,0,.5,0);
  const eyes=skin(9,head,0,.038,.1),antlers=skin(12,head);
  const ears=[-1,1].map((s,i)=>skin(10+i,head,s*.1,.085,-.055));
  const tail=skin(13,body,0,.2,-.82);
  const legs=LEGS.map(l=>{
    const upper=skin(l.fore?4:5,root,l.x,BODY_Y+l.hipY,l.hipZ);
    const lower=skin(l.fore?6:7,upper,0,-l.upper,0);
    const foot=skin(8,lower,0,-l.lower,0);
    return {upper,lower,foot};
  });

  // Two bone reach from the hip to the fetlock, in the fore-aft plane.
  function plant(i,footY,footZ,curl,pitch,drop){
    const l=LEGS[i],{upper,lower,foot}=legs[i];
    const cos=Math.cos(pitch),sin=Math.sin(pitch);
    const hipY=BODY_Y-drop+l.hipY*cos-l.hipZ*sin,hipZ=l.hipY*sin+l.hipZ*cos;
    const y=footY-hipY,z=footZ-hipZ,a=l.upper,b=l.lower;
    const d=Math.max(Math.abs(a-b)+.02,Math.min(a+b-.002,Math.hypot(y,z)));
    const aim=Math.atan2(-z,-y);
    const top=aim-l.bend*Math.acos((a*a+d*d-b*b)/(2*a*d));
    const shin=Math.atan2(d*Math.sin(aim)-a*Math.sin(top),d*Math.cos(aim)-a*Math.cos(top));
    upper.position.set(l.x,hipY,hipZ);
    upper.rotation.x=top;
    lower.rotation.x=shin-top;
    foot.rotation.x=curl-shin;
  }

  const gait=LEGS.map((l,i)=>({off:WALK[i],p:WALK[i],z:0,lift:0,curl:0,swing:false,from:0,start:0,u:0}));
  let glance=0,phase=0,move=0,run=0,graze=0,alert=0,fear=0,jolt=0,clock=0,was=false;
  // A planted hoof retreats exactly as far as the body advances. Gait changes
  // only retime a leg, never faster than its cycle, so none can run backwards.
  function step(dt,travel,cycle){
    const duty=mix(.66,.32,run),stride=mix(.54,.72,run),moving=travel>dt*.08;
    let stepping=gait.some(g=>g.swing);
    gait.forEach((g,i)=>{
      const l=LEGS[i],target=mix(WALK[i],BOUND[i],run);
      const shift=((target-g.off)%1+1.5)%1-.5;
      g.off+=Math.max(-cycle*.5,Math.min(cycle*.5,shift));
      const p=((phase+g.off)%1+1)%1,wrapped=p<g.p-.5;
      g.p=p;
      // Grazing deer ease one forefoot ahead; an alarmed one braces wide.
      const rest=(i===0?.17:0)*graze+(l.fore?.07:-.05)*fear;
      if(moving){
        if(g.swing&&wrapped){g.swing=false;g.z=stride*(.5-p/duty)}
        else if(!g.swing&&(p>=duty||g.z-travel<(l.fore?-.35:-.44))){
          g.swing=true;g.from=g.z-travel;g.start=p;g.u=0;
        }else if(!g.swing)g.z-=travel;
        if(g.swing){
          g.u=Math.max(g.u,clamp((p-g.start)/(1-g.start)));
          g.z=mix(g.from,stride/2,ease(g.u));
        }
      }else{
        // Standing: finish any step, then square up one hoof at a time.
        if(!g.swing&&!stepping&&Math.abs(g.z-rest)>.04){
          g.swing=stepping=true;g.from=g.z;g.start=p;g.u=0;
        }
        if(g.swing){
          g.u=Math.min(1,g.u+dt/.3);
          g.z=mix(g.from,rest,ease(g.u));
          if(g.u===1)g.swing=false;
        }
      }
      const arc=g.swing?Math.sin(g.u*Math.PI):0;
      const height=arc*mix(.16,.34,run)*(moving?1:.4);
      // A step interrupted by stopping or starting eases from where it was.
      g.lift=g.swing?mix(g.lift,height,1-Math.exp(-dt*30)):0;
      g.curl=g.swing?mix(g.curl,arc*mix(.7,1.25,run)*(moving?1:.4),1-Math.exp(-dt*30)):0;
      legs[i].planted=!g.swing;
    });
  }
  function tick(e,dt,t,sp=0,o={}){
    const speed=Math.max(0,sp),k=rate=>1-Math.exp(-dt*rate);
    // The smoothed speed poses the body; hooves follow the ground actually covered.
    const pace=Math.max(0,o.pace??speed);
    const startled=!!o.startled;
    if(startled&&!was)jolt=1;
    was=startled;
    jolt*=Math.exp(-dt*7);
    move+=(clamp(speed/.3)-move)*k(8);
    run+=(ease(clamp((speed-1.3)/1.3))-run)*k(6);
    fear+=((startled?1:0)-fear)*k(10);
    alert+=((o.watching||startled?1:0)-alert)*k(6);
    graze+=((startled?0:clamp((o.low||0)/2))*(1-clamp(speed*2))-graze)*k(startled?14:5);
    clock+=dt;

    // Model units are scaled by .74 on the trail.
    const travel=dt*pace/.74;
    const cycle=travel*mix(.66,.32,run)/mix(.54,.72,run);
    phase=(phase+cycle)%1;
    const gather=Math.sin(phase*Math.PI*2);
    const pitch=run*move*.085*Math.cos(phase*Math.PI*2)+graze*.15;
    const drop=move*mix(.035,.08,run)-run*move*.07*Math.max(0,gather)+graze*.04+jolt*.09;
    body.position.y=BODY_Y-drop+(1-move)*.006*Math.sin(t*2.1);
    body.rotation.x=pitch;

    if(dt>0)step(dt,travel,cycle);
    gait.forEach((g,i)=>plant(i,FETLOCK+g.lift,LEGS[i].footZ+g.z,g.curl,pitch,drop));

    const crop=graze*(.5+.5*Math.sin(t*5.2))*clamp(Math.sin(t*.9)*2);
    const lookAway=(1-graze)*(1-alert)*(1-move);
    const lean=mix(mix(.62,.3,alert),1,run*move)+move*(1-run)*.05*Math.sin(phase*Math.PI*4);
    const low=mix(lean,2.3,graze),mid=mix(lean-.14,2.72,graze)-crop*.05;
    neck.rotation.x=low-pitch;
    throat.rotation.x=mid-low;
    head.rotation.x=mix(mix(.42,.2,alert)-run*move*.18,1.38,graze)+crop*.1-mid;
    // Look across the trail without swinging the whole rack as the
    // observer steps around behind him. Ease out before lowering the head.
    glance+=((o.watching&&!startled?(o.look||0):0)-glance)*k(5);
    head.rotation.y=lookAway*.22*Math.sin(t*.47)+glance*(1-graze)*.78;
    head.rotation.z=lookAway*.05*Math.sin(t*.31);

    const twitch=Math.max(0,Math.sin(t*1.9)*Math.sin(t*.73)-.55)*1.6*(1-alert);
    const chew=graze*.12;
    ears.forEach((ear,i)=>{
      const s=i?1:-1;
      // Forward and upright while watching, swept back in flight.
      ear.rotation.z=-s*(mix(.98,.58,alert)+chew)-s*run*.3;
      ear.rotation.x=mix(-.28,.14,alert)-run*move*.75+(i?0:twitch*.5);
      ear.rotation.y=s*(mix(.34,.08,alert)+(i?twitch*.45:0));
    });
    const blink=clock%4.3>4.16&&!startled;
    eyes.scale.set(1,blink?.12:1+.22*fear,1+.1*fear);
    tail.rotation.x=mix(-.08,1.35,fear)+.08*Math.sin(t*3.1)*(1-fear);
    tail.rotation.y=Math.sin(t*4.3)*.12*twitch;
  }
  tick(null,0,0);
  return {root,mats:[material],body,neck,throat,head,eyes,ears,antlers,tail,legs,tick};
}
