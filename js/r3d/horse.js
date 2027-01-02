import * as T from 'three';
import {horseGait} from '../locomotion.js';
import {coatBuilder} from './coat.js';

// Kasumi, Kumo and the player's saddle horse share a frame. Build the
// coloured surfaces just once per livery. Positive Z points down the road.
const coats=new Map();
const seatY=2.09,seatZ=-.03,seatPad=.10;
const walkPhase=[0,Math.PI,Math.PI*1.5,Math.PI*.5];
const trotPhase=[0,Math.PI,Math.PI,0];
const gallopPhase=[Math.PI*.18,0,Math.PI*.95,Math.PI*.78];
function sculpt(pal){
  const {loft,oval,parts,finish}=coatBuilder();
  const bay=new T.Color(pal.coat||'#985335'),sun=new T.Color(pal.belly||'#c38051');
  const hair=new T.Color(pal.dark||'#241a1c'),shine=hair.clone().multiplyScalar(2.4);
  const shade=bay.clone().multiplyScalar(.52),point=hair.clone().lerp(shade,.38);
  const sock=new T.Color(pal.sock||'#f2dfc0'),clay=new T.Color(0x94725d);
  const leather=new T.Color(pal.saddle||'#3b2022'),cloth=new T.Color(pal.cloth||'#253352');
  const cord=new T.Color(pal.cord||'#aa3433'),brass=new T.Color(0xe7ad5e);
  const rope=new T.Color(pal.rope||'#bb8150'),black=new T.Color(0x100e13);
  const sides=[-1,1];
  // Croup, tucked flank, barrel, withers and brisket. Keep saddle height
  // 2.08 and the old knee pivots for rider, camera and slope correction.
  const gloss=(u,v)=>v<-.55?shade:v>.76?bay:sun;
  const coat=(u,v)=>v<-.52?shade:v>.7?sun:bay;
  loft([[-1.12,1.76,0,0,shade],[-1.07,1.76,.22,.27,shade],[-.94,1.75,.36,.415,coat],
    [-.72,1.72,.42,.487,gloss],[-.55,1.7,.38,.45,coat],[-.4,1.68,.34,.395,shade],
    [-.22,1.64,.399,.43,coat],[.09,1.61,.443,.494,coat],[.35,1.62,.413,.516,coat],
    [.56,1.69,.38,.51,coat],[.79,1.68,.35,.497,gloss],[.96,1.66,.283,.37,coat],
    [1.055,1.66,.167,.24,shade],[1.08,1.66,0,0,shade]],true,16);
  // Layered wool pad and raised lacquer seat. Side panels lie over the
  // ribs rather than cutting across the belly.
  oval(0,seatY,seatZ,.396,seatPad,.46,leather,12);
  // Fit the tread and its strap together when building the cached tack.
  const rise=pal.stirrupRise||0;
  for(const s of sides){
    loft([[1.38,0,.018,.31,brass,s*.414],[1.412,0,.022,.39,cord,s*.421],
      [1.443,0,.021,.416,brass,s*.427],[1.47,0,.025,.419,cloth,s*.434],
      [1.64,0,.026,.449,cloth,s*.438],[1.86,0,.05,.452,cloth,s*.39],
      [2,.021,.108,.45,cloth,s*.244],[2.105,.01,.14,.42,cord,s*.115]],false,12);
    loft([[1.23+rise,.08,.016,.025,leather,s*.485],[1.61,.08,.025,.052,leather,s*.478],
      [1.93,.04,.035,.11,leather,s*.402],[2.09,.02,.06,.14,leather,s*.26]],false,8);
    oval(s*.485,1.745,.064,.021,.055,.055,brass);
    oval(s*.46,1.58,-.26,.015,.085,.073,brass,6);
    oval(s*.478,1.58,-.26,.008,.052,.04,cord,6);
    for(const dz of [-.103,.103])loft([[1.185+rise,.08+dz,.019,.02,brass,s*.484],
      [1.284+rise,.08+dz*.89,.021,.017,rope,s*.484],[1.36+rise,.08,.023,.025,brass,s*.485]],false,6);
    oval(s*.485,1.19+rise,.08,.073,.033,.136,brass,8);
    const z=s*.38;
    loft([[2.025,z,.30,.06,leather],[2.185,z*1.12,.29,.052,leather],
      [2.255,z*1.16,.248,.036,cord],[2.28,z*1.16,.235,.032,brass],
      [2.29,z*1.16,0,0,leather]],false,10);
  }
  finish();

  // The throat sweeps into the chest at both the drinking and standing
  // angles. A raised crest carries tapered, overlapping locks on each side.
  const neck=(u,v)=>v<-.5?shade:v>.6?bay:sun;
  loft([[-.37,-.13,0,0,shade],[-.24,-.115,.228,.23,shade],[-.06,-.083,.31,.316,coat],
    [.11,-.054,.308,.352,neck],[.3,.02,.28,.342,neck],[.5,.108,.247,.305,neck],
    [.675,.188,.202,.243,neck],[.825,.27,.171,.188,neck],[.945,.374,.145,.157,coat],
    [1.04,.438,.083,.094,shade],[1.07,.44,0,0,hair]],false,14);
  const mane=(u,v)=>v<-.65?shine:hair;
  loft([[.07,-.392,0,0,hair],[.32,-.316,.112,.092,hair],[.57,-.17,.119,.116,mane],
    [.79,-.004,.108,.127,mane],[.98,.193,.102,.111,mane],[1.085,.388,.067,.078,hair],
    [1.08,.421,0,0,hair]],false,9);
  for(const s of sides)for(let i=0;i<8;i++){
    const t=i/7,y=.26+t*.81,z=-.346+.38*t+.292*t*t;
    const end=(.38-.153*t)*(1+.23*Math.sin(4*i+s)),w=.29-.13*t;
    loft([[y-end,z+.041+.08*Math.sin(i),0,0,hair,s*w],[y-end*.59,z+.013,.038,.076,hair,s*w*.91],
      [y-.057,z,.06,.106,i%2?hair:mane,s*w*.48],[y,z,.038,.06,shine,s*.052],
      [y+.025,z,0,0,hair,0]],false,5);
  }
  finish();
  // Jaw, nose bridge, soft lip, nostrils and forelock. Each cheek strap
  // terminates at the brass ring on the noseband.
  loft([[-.204,-.026,0,0,shade],[-.148,-.039,.135,.166,shade],[0,-.02,.185,.215,coat],
    [.118,-.024,.173,.223,coat],[.218,-.011,.139,.175,coat],[.358,-.018,.108,.142,coat],
    [.46,-.028,.099,.116,shade],[.562,-.042,.113,.113,point],[.62,-.05,.116,.114,shine],
    [.689,-.05,.091,.083,hair],[.722,-.045,0,0,hair]],true,14);
  oval(0,-.137,.602,.09,.049,.083,hair);
  oval(0,-.106,.645,.104,.012,.056,black);
  loft([[.18,.179,0,0,sock],[.221,.157,.041,.022,sock],[.29,.137,.024,.016,sock],
    [.39,.099,.012,.019,sock],[.47,.085,0,0,clay]],true,7);
  loft([[.434,-.026,.111,.133,leather],[.448,-.026,.116,.134,rope],
    [.477,-.03,.116,.133,rope],[.484,-.03,.11,.13,leather]],true,12);
  for(const s of sides){
    oval(s*.116,-.018,.616,.013,.032,.044,black,7,s*.35);
    oval(s*.153,.106,.104,.037,.028,.074,shade,8,-s*.6);
    loft([[-.136,.057,.018,.027,leather,s*.142],[.004,-.024,.016,.023,rope,s*.19],
      [.175,-.052,.017,.024,rope,s*.127],[.194,-.04,.016,.021,leather,s*.05]],false,7);
    loft([[-.038,-.022,.016,.02,rope,s*.187],[.156,-.064,.014,.019,rope,s*.181],
      [.31,-.062,.014,.019,rope,s*.126],[.463,-.04,.016,.025,rope,s*.119]],true,6);
    oval(s*.118,-.041,.46,.021,.041,.041,brass);
    oval(s*.18,.015,0,.022,.032,.032,brass);
  }
  for(let i=-2;i<=2;i++){
    const x=i*.041;
    loft([[-.08,.176,.063,.049,hair,x],[.04,.211,.051,.047,shine,x],
      [.15,.193,.046,.034,hair,x+.018],[.24-.01*i,.153,0,0,hair,x+.052]],true,6);
  }
  finish();
  for(const s of sides){
    // Eyes scale to a line at the blink centre. No morph texture.
    oval(s*.166,0,.134,.025,.034,.048,black);
    oval(s*.184,-.004,.143,.011,.019,.018,clay,6);
    oval(s*.193,.011,.129,.008,.009,.011,sock,6);
  }
  finish();
  loft([[-.022,0,.04,.032,hair],[.051,0,.059,.043,shade],
    [.122,-.01,.052,.031,(u,v)=>v>.52?clay:point],[.184,-.023,.022,.018,hair],
    [.215,-.024,0,0,black]],false,9);
  finish();
  // Full dock with loose ends.
  loft([[-1.11,-.12,0,0,hair],[-.94,-.091,.109,.077,shine],[-.67,-.066,.131,.09,mane],
    [-.32,-.07,.106,.092,hair],[-.084,-.023,.097,.102,shine],[.071,0,0,0,hair]],false,9);
  for(let i=-2;i<=2;i++)loft([[-1.244+i*i*.054,-.16,0,0,hair,.071*i],
    [-.83,-.101,.05,.053,mane,.052*i],[-.32,-.064,.038,.047,hair,.036*i]],false,6);
  finish();

  // Shoulder and thigh taper toward the carpus and hock. A rounded
  // joint sits on the pivot so the sections overlap through a full stride.
  for(const fore of [true,false]){
    loft([[-.677,0,0,0,point],[-.619,0,.075,.08,point],[-.548,0,.072,.088,shade],
      [-.4,fore?-.02:.058,.082,.105,shade],[-.228,fore?-.044:.117,.112,.151,coat],
      [-.065,fore?-.036:.104,.135,.194,coat],[.151,0,.167,.257,gloss],
      [.34,-.025,.165,.275,coat],[.525,.017,.104,.22,coat],[.646,.022,0,0,bay]],false,10);
    finish();
  }
  for(const white of [false,true]){
    const stocking=white?sock:hair;
    loft([[-.76,.047,0,0,black],[-.759,.047,.098,.125,black],[-.74,.046,.098,.125,shine],
      [-.67,.03,.075,.087,point],[-.651,.027,.073,.081,stocking],[-.588,0,.057,.074,stocking],
      [-.518,-.023,.072,.087,stocking],[-.462,-.018,.061,.068,stocking],[-.424,-.015,.056,.061,point],
      [-.188,0,.053,.061,point],[-.069,0,.066,.077,shade],[0,0,.08,.088,point],
      [.065,0,0,0,point]],false,8);
    finish();
  }
  return parts;
}

export function horse(pal={}){
  const key=JSON.stringify(pal);
  if(!coats.has(key))coats.set(key,sculpt(pal));
  const parts=coats.get(key),material=new T.MeshLambertMaterial({vertexColors:true});
  function skin(i,parent,x=0,y=0,z=0){
    const mesh=new T.Mesh(parts[i],material);
    mesh.position.set(x,y,z);
    mesh.castShadow=mesh.receiveShadow=true;
    parent.add(mesh);
    return mesh;
  }
  const root=new T.Group(),spine=skin(0,root),neck=skin(1,spine,0,1.9,.84);
  const head=skin(2,neck,0,.92,.42),eyes=skin(3,head,0,.069);
  head.rotation.x=.95;
  const ears=[skin(4,head,-.091,.157,-.073),skin(4,head,.091,.157,-.073)];
  ears[0].rotation.z=.27;ears[1].rotation.z=-.27;
  const tail=skin(5,spine,0,1.98,-1.04);
  const legs=[],lows=[];
  for(let i=0;i<4;i++){
    const fore=i<2;
    const leg=skin(fore?6:7,root,i%2 ? .21:-.21,1.36,fore ? .64:-.71);
    legs.push(leg);
    lows.push(skin(i===2?9:8,leg,0,-.6));
  }
  let ph = 0, gait = 0, earT = 0, earSide = 0, attention = 0;
  return { root, mats: [material], spine, neck, head, eyes, ears, legs, lows, tail,
    // Match the animated seat to the common rig. The thigh joints sit
    // 1.085 units above the body origin and the coat rests just below them.
    // Body translation includes leg growth and scale includes each hero's build.
    riderLift(body,scale){
      const a=spine.rotation.x;
      const top=root.scale.y*(spine.position.y+(seatY+seatPad)*Math.cos(a)-seatZ*Math.sin(a));
      return top+.053-scale*(body.position.y+1.085*body.scale.y);
    },
    tick(e, dt, t, sp, o = {}) {
    /* sp is ground speed in tiles a second. Gaits: walk (four beats), trot (diagonal pairs), gallop (hind pair, fore pair,
       a moment of suspension). The phase runs on, so changing gait never jumps a leg. */
    /* o.ride is the rider's pace scale: gaits change at the same effort and the legs slow with the ground */
    const ride = o.ride || 1, v = Math.max(0, sp || 0) / ride, want = horseGait(v);
    gait += (want - gait) * Math.min(1, dt * 3);
    const walk = Math.max(0, 1 - Math.abs(gait - 1)), trot = Math.max(0, 1 - Math.abs(gait - 2)), gal = Math.max(0, gait - 2), move = Math.min(1, gait);
    ph += dt * ride * (v < 0.15 ? 0 : 2.4 + v * (gal > 0.5 ? 0.62 : 0.95));
    const amp = (0.32 * walk + 0.5 * trot + 0.78 * gal) * move;
    for(let i=0;i<4;i++){
      const g=legs[i];
      const off = walkPhase[i] * walk + trotPhase[i] * trot + gallopPhase[i] * gal, s = Math.sin(ph + off), c = Math.cos(ph + off), fore = i < 2;
      g.rotation.x = (fore ? 0 : -0.18) - s * amp - (fore ? (o.rear || 0) * 1.0 : 0);
      /* the leg folds while it swings forward (s rising), so the hoof clears the ground */
      const fold = Math.max(0, c) * amp * (fore ? 1.5 : 1.1);
      lows[i].rotation.x = (fore ? fold : 0.3 - fold * 0.8) + (fore ? (o.rear || 0) * 1.3 : 0);
    }
    const bob = Math.abs(Math.sin(ph)) * (0.03 * walk + 0.07 * trot) + (Math.sin(ph * 1) * 0.5 + 0.5) * 0.12 * gal;
    spine.position.y = bob * move; spine.rotation.x = -(o.rear || 0) * 0.55 + Math.sin(ph) * 0.06 * gal;
    /* the head nods with each stride at the walk and the gallop, stays still at the trot; it drops to graze when told */
    earT -= dt;
    if (earT < 0) { earT = 1.5 + Math.random() * 3; earSide = 1 - earSide; }
    attention += ((o.listen ? 1 : 0) - attention) * Math.min(1, dt * 5);
    const flick = earT < .4 ? Math.sin(earT * Math.PI / .4) : 0;
    ears[0].rotation.x = -.55 + attention * .72 + (earSide ? 0 : flick * .42);
    ears[1].rotation.x = -.55 - attention * .28 + (earSide ? flick * .42 : 0);
    eyes.scale.y=.09+.91*Math.min(1,Math.abs(earT-.49)*9);
    const graze=o.low||0;
    neck.rotation.x = Math.sin(ph * 2) * 0.06 * walk + Math.sin(ph) * 0.12 * gal - 0.18 * gal + Math.sin(t * 1.3) * 0.03 + graze * 2.36;
    head.rotation.x = 0.95 + 0.25 * gal - (o.alert || 0) * 0.25 - graze * 1.78;
    head.rotation.y = Math.sin(t * 0.4) * 0.12 * (1 - move) + attention * .23;
    if(o.snort){
      neck.rotation.x-=.24*o.snort;
      head.rotation.x+=.41*o.snort;
      head.rotation.y-=.34*o.snort;
      eyes.scale.y*=1-.94*o.snort;
    }
    tail.rotation.x=.21+gal*.83+trot*.2+.052*Math.sin(t*2.3);
    tail.rotation.z=(.076*Math.sin(t*1.7)+.24*flick*(earSide?1:-1))*(1-gal*.6);
  }};
}
