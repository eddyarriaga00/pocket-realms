import * as T from 'three';
import {palmWorld} from './grip.js';
import {gripFrame,holdAt,followArms} from './pose.js';
import {workshop,yearProp} from './handcraft.js';

// The bindings live on the same moving target as the practice cuts. A
// restored cut count must remove exactly the same ends as a live strike.
export function practiceBands(post){
  function band(height,color,side){
    const {place,rod,finish}=workshop();
    place(new T.TorusGeometry(.282,.021,6,24).scale(1,1,1.24).rotateX(Math.PI/2),color,0,0,0);
    for(const k of [-1,1]){
      const end=side?.28:.068;
      rod([0,0,.29],[k*end,side?side*.053:.046,.32],.021,color,.015);
      if(side)rod([k*end,side*.053,.32],[k*.37,side*.031,.338],.015,0xffbe68,.004);
    }
    place(new T.OctahedronGeometry(.047),color,0,0,.306);
    const mesh=finish(side?'Red practice tie':'Blue stop knot');
    mesh.position.y=height;
    post.add(mesh);
    return mesh;
  }
  const low=band(.732,0xf03631,-1),high=band(.944,0xf03631,1),blue=band(.838,0x3395ff,0);
  return (cuts,s)=>{
    low.visible=cuts===0;
    high.visible=cuts>=0&&cuts<2;
    blue.visible=cuts>=0;
    const tie=s?.school&&s.beat==='tie';
    blue.scale.setScalar(tie?.89+.11*s.draw:1);
    high.scale.y=tie?1.65-.65*s.draw:1;
  };
}

export function schoolProp(kind){
  const {place,turn,rod,finish}=workshop();
  const oak=0x774330,brass=0xd69b42,bone=0xffe8b2,blue=0x264658;
  const box=(x,y,z,w,h,d,c)=>place(new T.BoxGeometry(w,h,d),c,x,y,z);
  if(kind==='stand'){
    for(const a of [-1,1]){
      box(a*.155,.345,0,.044,.68,.252,oak);
      box(a*.155,.025,0,.065,.04,.344,0x522e25);
      box(a*.155,.581,0,.057,.032,.306,brass);
    }
    box(0,.25,0,.315,.041,.046,oak);
    box(0,.663,0,.47,.054,.34,0x613729);
    for(let j=-2;j<=2;j++)box(0,.694,j*.072,.495,.012,.07,j%2?0xbd8351:0xa56e42);
  }else if(kind==='basin'){
    turn(-.083,0,0,[[0,0],[.103,0],[.151,.107],[.139,.117],[.129,.108],[.095,.015],[0,.015]],0x936147,24);
    turn(-.083,0,0,[[.141,.09],[.145,.089],[.149,.101],[.145,.103]],brass,24);
    place(new T.CircleGeometry(.138,24).rotateX(-Math.PI/2),0x4792a9,-.083,.093,0);
    for(let i=0;i<3;i++)box(.148,.019+.034*i,-.012,.163,.034,.259,i===1?0x365975:blue);
    box(.148,.105,.064,.165,.01,.026,brass);
    for(const a of [-1,1])box(.149,.105,a*.102,.162,.006,.006,bone);
  }else if(kind==='wave'){
    place(new T.RingGeometry(.93,1,24).rotateX(-Math.PI/2),0xe2ffff,0,0,0);
    for(let i=0;i<7;i++)place(new T.IcosahedronGeometry(.045),0xb2e8ff,Math.cos(i*2.7)*.67,.36+.33*Math.sin(i*2),Math.sin(i*2.7)*.67);
  }else if(kind==='slate'){
    box(0,.018,0,.482,.032,.32,oak);
    box(0,.037,0,.454,.009,.291,0x1b2e38);
    for(const a of [-1,1]){
      box(0,.043,.128*a,.435,.003,.003,brass);
      for(const b of [-1,1])box(.208*a,.044,.117*b,.014,.004,.014,brass);
    }
    for(let i=0;i<6;i++){
      const u=-.15+i*.06;
      box(u,.044,.06,.027,.002,.002,bone);
      box(u,.044,.06,.002,.002,.012,bone);
    }
  }else if(kind==='line'||kind==='near'){
    box(.5,0,0,1,.004,.005,bone);
  }else if(kind==='peg'||kind==='row'){
    for(let i=0;i<(kind==='peg'?1:6);i++){
      const x=i*.06;
      turn(x,0,0,[[0,0],[.02,0],[.016,.013],[.01,.02],[.01,.069],[0,.077]],i%2?oak:0xa16d3a,8);
      place(new T.OctahedronGeometry(.018),kind==='peg'?0x5ac3fa:brass,x,.075,0);
    }
  }
  return finish('School '+kind);
}

// One small texture per roll. Only redraw on a slot/name change.
function register(){
  const c=document.createElement('canvas');
  c.width=512;c.height=256;
  const ink=c.getContext('2d'),map=new T.CanvasTexture(c);
  map.colorSpace=T.SRGBColorSpace;
  const page=new T.Mesh(new T.PlaneGeometry(.408,.222).rotateX(-Math.PI/2),new T.MeshBasicMaterial({map,color:0xe2ceb0,toneMapped:false}));
  page.name='Spring register';
  let last;
  page.write=name=>{
    if(last===name)return;
    last=name;
    ink.fillStyle='#ffe4ae';ink.fillRect(0,0,512,256);
    ink.strokeStyle='#ac7749';ink.lineWidth=3;
    ink.strokeRect(12,10,488,236);ink.strokeRect(19,16,474,224);
    ink.fillStyle='#753322';ink.font='bold 27px Georgia,serif';ink.textAlign='center';
    ink.fillText('ARLEN   ✦   SPRING',256,68);
    ink.fillRect(58,84,396,2);ink.fillRect(49,171,414,1);
    ink.fillStyle='#2d2524';ink.font='italic 44px Georgia,serif';
    ink.fillText(name,151,150,193);ink.fillText('Amelia',365,150,187);
    ink.fillStyle='#963128';ink.beginPath();ink.arc(256,205,21,0,Math.PI*2);ink.fill();
    ink.fillStyle='#f5c481';ink.font='26px serif';ink.fillText('✦',256,214);
    map.needsUpdate=true;
  };
  return page;
}

export function makeSchool(parent,person,Amelia,ground,TS){
  const group=new T.Group(),props=new Map();
  group.name='Arlen school';
  parent.add(group);
  const aim=new T.Vector3(),target=new T.Vector3(),pole=new T.Vector3();
  const left=gripFrame(.85,-.54,0,0,0,-1),right=gripFrame(-.85,-.54,0,0,0,-1);
  const wash=gripFrame(.85,-.54,0,0,0,1);
  // Follow the direction of each pull. Turning the palm toward the
  // wrong side of the cord sends the elbow across its twist limit.
  const rollGrip=(q,deg)=>q.multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),deg*Math.PI/180));
  const pencilAxis=new T.Vector3(.025,.16,0).normalize();
  // A low elbow folds the wrist back on itself here, where a slight lean
  // spins the forearm. Keep the elbow out behind her through the stroke.
  const chalk=rollGrip(right.clone(),30),chalkElbow=new T.Vector3(1,.2,0);
  const knot=rollGrip(gripFrame(-.87,.34,-.37,0,-.32,1),45);
  const pin=rollGrip(gripFrame(-.93,.06,-.23,0,-1,-.16),-150);
  const edge=gripFrame(.79,-.34,-.52,0,1,0);
  const tie=gripFrame(-.85,-.54,0,0,1,0);
  function prop(id,u,h,v){
    let m=props.get(id);
    if(!m){
      m=id==='roll'?register():id==='chalk'?yearProp(id):schoolProp(id);
      group.add(m);props.set(id,m);
    }
    m.visible=true;m.position.set(u,h,v);
    return m;
  }
  function hand(ch,side,u,h,v,frame,w,curl=.3,elbow){
    const hero=ch.root.position.x<group.position.x;
    const front=hero?side==='R':side==='L';
    if(elbow)pole.copy(elbow);else pole.set(hero?-.46:.46,-1,front?.84:-.5);
    holdAt(ch,side,target.set(u,h,v).add(group.position),frame,pole,w,curl);
  }
  group.play=(s,P,pl,dt)=>{
    for(const m of props.values())m.visible=false;
    const {x,z,beat,reach,draw,lift,wave}=s;
    const yard=beat==='tie'||beat==='lesson',rinse=beat==='rinse',roll=beat==='roll';
    const y=ground(x*TS,z*TS)+(roll||rinse?.093:0);
    group.position.set(x,y,z);group.visible=true;
    const h=yard?.86:rinse?.82:.747;
    const a=yard?.438:.412,b=yard?.491:.034;
    const me=person(P,pl,(x-a)*TS,(z+b)*TS,yard?1.98:1.57,dt,{
      always:true,still:true,snap:40,unarmedScene:true,weapon:'fist',alt:rinse||roll?.093:0,
      pitch:.128-.072*lift,look:aim.set(x+.294*lift,y+h+.312*lift,z+(yard?.31:0))});
    const friend=person(Amelia,Amelia.look,(x+a)*TS,(z+b)*TS,yard?-1.98:-1.57,dt,{
      always:true,still:true,snap:40,height:Amelia.height,alt:rinse||roll?.093:0,talk:s.talk,
      pitch:.139-.094*lift,look:aim.set(x-.38*lift,y+h+.323*lift,z+(yard?.32:0))});
    const follow=()=>{followArms(me.ch,dt,s.still);followArms(friend.ch,dt,s.still)};
    if(yard){
      const pull=beat==='tie'?draw:1;
      hand(friend.ch,'L',.091+.136*pull,.949+.036*pull,.342,knot,1-.82*lift,.56);
      hand(friend.ch,'R',.088,.841,.337,tie,1-.72*lift,.44);
      hand(me.ch,'R',-.12-.154*pull,.72-.037*pull,.338,edge,1-.69*lift,.53);
      follow();
      return me;
    }
    prop('stand',0,0,0);
    if(rinse){
      prop('basin',0,.7,0);
      const dip=.104*(1-reach+lift);
      hand(me.ch,'R',-.108+.027*draw,.795+dip,.046,left,1,.21);
      hand(me.ch,'L',-.093,.801+dip,-.04+.018*draw,wash,1,.24);
      hand(friend.ch,'L',.168,.832,.058,right,reach,.23);
      if(wave>0&&wave<1)prop('wave',-.084,.799,0).scale.set(.115*wave,.216*wave*(1-wave),.115*wave);
    }else if(roll){
      const v=-.037+.067*reach;
      prop('roll',0,.705,v).write(P.name||'Traveler');
      hand(me.ch,'R',-.177,.731,v+.098,left,reach,.13);
      hand(friend.ch,'R',.171,.735,v-.091,right,1,.12);
      hand(friend.ch,'L',.127-.066*draw,.747+.072*lift,v+.083,right,draw,.12);
    }else{
      prop('slate',0,.7,0);
      const ask=beat==='measure',missing=beat==='six';
      // The player has ruled the near half. Amelia draws from her end
      // until the two strokes meet. Keep the tip in the chalk groove.
      const width=ask?.18*draw:.18;
      prop('near',-.18,.747,-.016).scale.x=.18;
      if(width>0)prop('line',.18,.747,-.016).scale.x=-width;
      if(ask){
        const u=.18-width,v=-.016;
        const rise=.044*(1-reach+lift);
        const pencil=prop('chalk',u,.75+rise,v);
        hand(friend.ch,'L',u+.064,.876+rise,v+.069,chalk,1,.67,chalkElbow);
        hand(me.ch,'R',-.185,.77,.106,left,reach,.2);
        follow();
        // The tip owns the stroke on the slate. Once it lifts, the solved
        // palm carries the tool even at the shorter rig’s reach limit.
        palmWorld(friend.ch.bones['DEF-handL'],target).sub(group.position);
        pole.subVectors(target,pencil.position).normalize();
        pencil.quaternion.setFromUnitVectors(pencilAxis,pole);
        pencil.position.lerp(target.addScaledVector(pole,-.162),1-reach+lift);
      }else{
        // Six pegs leave the learner's end bare. For seven they finish
        // the far end together. The lift and placement replay from any frame.
        const side=missing?-1:1;
        const u=side*(.18-.058*(1-draw)),v=.067-.083*draw;
        const height=.75+.105*(1-draw);
        prop('row',missing?-.12:-.18,.75,-.016);
        prop('peg',u,height,v);
        if(missing){
          hand(me.ch,'R',u-.017,height+.065+.08*lift,v,left,1-lift,.48);
          hand(friend.ch,'L',.136,.768,.093,right,1,.22);
        }else{
          hand(friend.ch,'L',u+.017,height+.065+.08*lift,v,pin,1-lift,.48);
          hand(me.ch,'R',-.15,.773,.103,left,1,.17);
        }
        follow();
      }
    }
    if(beat==='rinse'||beat==='roll')follow();
    return me;
  };
  return group;
}
