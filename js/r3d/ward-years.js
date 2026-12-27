import * as T from 'three';
import {palmWorld} from './grip.js';
import {gripFrame,holdAt} from './pose.js';
import {yearProp,arlenProp} from './handcraft.js';

// All movable props share the scene clock. Nothing here advances a quest.
export function makeWardYears(parent,person,{Leo,Amelia,Daniel},ground,TS){
  const group=new T.Group(),props=new Map();
  group.name='Arlen years';
  parent.add(group);
  const aim=new T.Vector3(),target=new T.Vector3(),pole=new T.Vector3();
  const file=gripFrame(.82,-.49,0,0,0,-1),catchGrip=gripFrame(-.86,-.4,0,0,0,-1);
  const small=gripFrame(0,-.5,.88,0,1,0),mark=gripFrame(.63,-.78,0,0,0,1);
  const take=gripFrame(-1,-.24,0,0,1,0);
  let x,y,z;
  function prop(id,u,h,v){
    let m=props.get(id);
    if(!m){
      m=id==='blue'||id==='green'?arlenProp(id):yearProp(id);
      props.set(id,m);group.add(m);
    }
    m.visible=true;
    m.position.set(u,h,v);
    return m;
  }
  function hand(ch,side,u,h,v,frame,w,curl=.4){
    const a=ch.root.position.x-x;
    // The two near elbows open towards the viewer as the cord tightens.
    const front=(a<-.16&&side==='R')||(a>.16&&side==='L');
    pole.set(a>.16?.46:a<-.16?-.46:side==='R'?-1:1,-1,front?.86:0);
    holdAt(ch,side,target.set(x+u,y+h,z+v),frame,pole,w,curl);
  }
  function mend(s,P,pl,dt){
    const {beat,reach,turn,finish,stroke}=s;
    const first=beat==='split',offer=beat==='rasp',pair=beat==='pair',wrap=beat==='wrap';
    const lift=first?.105*(1-reach):pair?.046*finish:0;
    const h=.666+lift;
    prop('bench',0,-.076,0);
    prop(first||offer?'split':beat,0,.171+lift,0).scale.setScalar(.84);
    const me=person(P,pl,(x-.416)*TS,(z+.051)*TS,1.54,dt,{
      always:true,still:true,snap:40,unarmedScene:true,weapon:'fist',
      pitch:.14-.093*finish,look:aim.set(x,y+h,z-.26*finish)});
    const dad=person(Daniel,Daniel.look,(x+.423)*TS,(z+.028)*TS,-1.51,dt,{
      always:true,still:true,snap:40,height:Daniel.height,talk:s.talk&&(offer||wrap||first&&s.cuff==='blue'),
      pitch:.149-.08*finish,look:aim.set(x-.21*finish,y+h+.2*finish,z)});
    const boy=person(Leo,Leo.look,(x+.036)*TS,(z-.29)*TS,-.21+.14*turn,dt,{
      always:true,still:true,snap:40,height:Leo.height,alt:.054,talk:pair&&s.talk,pitch:.1*(1-finish),
      look:aim.set(x-.37*finish,y+h+.19*finish,z)});
    const filing=pair||offer;
    const slide=pair?turn:0;
    const u=-.141+.021*stroke-.041*slide;
    if(filing){
      const tool=prop('rasp',u,.696-.117*slide*slide,.016+.185*slide);
      tool.rotation.set(0,-.36*slide,-.07+.28*slide);
      hand(me.ch,'R',u,tool.position.y,tool.position.z,file,1,.78);
      // Once the file leaves the wood the grip owns it, even if the
      // shorter arm reaches extension before the end of the stroke.
      palmWorld(me.ch.bones['DEF-handR'],tool.position).sub(group.position);
    }else prop('rasp',-.088,.193,-.149);
    if(first||pair)hand(me.ch,'L',-.082,h,-.019,file,first?1:turn,.7);
    if(first){
      hand(dad.ch,'L',-.018,h+.033,.038,catchGrip,reach*(1-finish));
      if(s.cuff==='blue'||s.cuff==='green')prop(s.cuff,-.136,h+.029,-.019);
    }else if(wrap){
      const pull=.091+.136*turn;
      hand(me.ch,'R',-pull,h+.024,.072,file,1,.72);
      hand(dad.ch,'L',pull,h+.024,.072,catchGrip,1-finish,.68);
      for(const k of [-1,1]){
        const cord=prop(k<0?'cordLeft':'cord',k*.021,h,.015);
        const len=pull-.021;
        const drop=k<0?0:.241*finish;
        cord.rotation.set(0,-Math.atan2(.057,k*len),Math.atan2(.024-drop,Math.hypot(len,.057)),'YZX');
        cord.scale.x=Math.hypot(len,.057,.024-drop);
      }
    }
    if(!pair)hand(dad.ch,'R',.124,h-.031,-.031,catchGrip,1,.61);
    if(offer||pair)hand(boy.ch,'L',.061,h,-.012,small,pair?1:turn,.69);
    return me;
  }
  const axis=new T.Vector3(0,1,0),joint=new T.Quaternion();
  function groundKnees(ch){
    const B=ch.bones,knee=B['DEF-shinR'];
    knee.updateWorldMatrix(true,false);
    ch.root.position.y+=y+.052-knee.matrixWorld.elements[13];
    // Leaning to draw must not lift the shins with the torso.
    for(const side of 'LR'){
      const shin=B['DEF-shin'+side],boot=B['DEF-foot'+side];
      boot.getWorldPosition(target);
      target.y=y+.065;
      shin.worldToLocal(target).normalize();
      joint.setFromUnitVectors(axis,target);
      shin.quaternion.multiply(joint);
      boot.quaternion.premultiply(joint.invert());
    }
  }
  function well(s,P,pl,dt){
    const {beat,reach,finish,turn,reachShadow,draw}=s;
    const cross=beat==='cross',chalk=beat==='chalk',call=beat==='leo';
    const fall=cross?s.fall:1;
    const pailX=.014,pailZ=-.274;
    prop(s.handle==='pair'||s.handle==='wrap'?s.handle:'plain',pailX,0,pailZ);
    prop('ward',414-x,.012,205.5-z);
    if(s.wave>0&&s.wave<1){
      const pulse=prop('pulse',-.12,.035,.041);
      pulse.scale.setScalar(.044+.28*s.wave);
      pulse.material.opacity=.88*(1-s.wave);
    }
    const shade=prop('shade',.48,.022,.184);
    shade.rotation.y=2.953;
    shade.scale.set(.264+.58*reachShadow,1,.8);
    const me=person(P,pl,(x+.48)*TS,(z+.184)*TS,-1.96-.59*(call?turn:0),dt,{
      always:true,still:true,snap:40,unarmedScene:true,weapon:'fist',alt:.093,pitch:.207-.167*(call?turn:0),
      look:aim.set(x-.25,y+.05+(call?.82*turn:0),z-.21)});
    const boy=person(Leo,Leo.look,(x+.29)*TS,(z-.344)*TS,-1.03+1.33*(call?turn:0),dt,{
      always:true,still:true,snap:40,height:Leo.height,alt:.093,talk:call&&s.talk,pitch:.13-.1*turn,
      look:aim.set(x-.27+(call?.68*turn:0),y+.19+(call?.77*turn:0),z)});
    const kneel=cross?0:1;
    const girl=person(Amelia,Amelia.look,(x-.646)*TS,(z-.162)*TS,1.17,dt,{
      always:true,still:true,snap:40,height:Amelia.height,talk:(chalk||beat==='trace')&&s.talk,
      alt:.093,kneel,pitch:cross?.124+.24*fall:.82-.23*finish,
      look:aim.set(x-.27+.62*finish,y+.097+.7*finish,z+.07)});
    if(kneel)groundKnees(girl.ch);
    hand(boy.ch,'L',pailX+.067,.59,pailZ,catchGrip,call?1-reach:1,.76);
    if(call){
      hand(me.ch,'R',.432,.679,-.079,take,reach,.44);
      hand(boy.ch,'L',.431,.666,-.105,small,turn,.47);
    }
    const slate=prop('slate',-.526,.024+.693*(1-fall*fall),.122);
    slate.rotation.set(.27*(1-fall),-.38*fall,.22*(1-fall));
    if(cross)hand(girl.ch,'R',-.534,.73,.111,file,1-fall);
    else{
      hand(girl.ch,'L',-.15,.35,-.274,file,1,.16);
      const v=.186-.18*(chalk?draw:0);
      const h=.027+.142*(chalk?1-reach+finish:1-.68*reach);
      const pen=prop('chalk',-.308,h,v);
      pen.rotation.y=-.18;
      hand(girl.ch,'R',-.285,h+.161,v,mark,1,.53);
      if(chalk&&draw>0)prop('line',-.313,.026,.186-.09*draw).scale.z=draw;
    }
    return me;
  }
  group.play=(s,P,pl,dt)=>{
    group.visible=true;
    for(const m of group.children)m.visible=false;
    x=s.x;z=s.z;y=ground(x*TS,z*TS)+(s.yearAge===14?.093:0);
    group.position.set(x,y,z);
    return s.yearAge===13?mend(s,P,pl,dt):well(s,P,pl,dt);
  };
  return group;
}
