import * as T from 'three';
import {arlenProp} from './handcraft.js';
import {gripFrame,holdAt} from './pose.js';

// Hands share contact points, even on the shorter childhood rig. The dialogue
// clock sets each goal. Marks, hands and heads ease from wherever they were,
// so an early Continue never resets a pose. None of this moves the player.
export function makeArlen(root,person,{Elena,Daniel,Lily},ground,TS){
  const group=new T.Group(),items=new Map();
  group.name='The Arlen table';
  root.add(group);
  const aim=new T.Vector3(),eyes=new T.Vector3(),target=new T.Vector3(),pole=new T.Vector3();
  const open=gripFrame(1,-.16,0,0,1,0),over=gripFrame(-1,-.28,0,0,-1,0);
  const under=gripFrame(-1,.04,0,0,1,0),pinch=gripFrame(-.64,-.69,-.19,0,-1,0);
  const write=gripFrame(-.6,-.61,.17,0,0,1),flat=gripFrame(.76,-.62,.14,0,-1,0);
  const give=gripFrame(.1,-.64,.88,-1,0,0);
  const start=new T.Vector3(),end=new T.Vector3(),up=new T.Vector3(0,1,0);
  let x,y,z;
  function prop(id,u,h,v,key=id){
    let m=items.get(id);
    if(!m){
      if(id==='thread'){
        m=new T.Mesh(new T.CylinderGeometry(.0027,.0027,1,5),new T.MeshBasicMaterial({color:0xd6b67b}));
      }else if(id==='flame'){
        m=new T.Mesh(new T.SphereGeometry(.016,8,5),new T.MeshBasicMaterial({color:0xffc577}));
        m.scale.y=1.8;
      }else m=arlenProp(key);
      group.add(m);items.set(id,m);
    }
    m.position.set(x+u,y+h,z+v);m.visible=true;
    return m;
  }
  const cast=new Map();
  let calm=false,step=0,scene,owner,lead,leadX,leadZ;
  const towards=(a,b,rate)=>calm?b:a+Math.max(-rate*step,Math.min(rate*step,b-a));
  // One actor: walk to the mark facing the way they go, turn, then sit.
  function actor(name,e,look,from,u,v,yaw,st){
    let a=cast.get(name);
    if(!a){
      const at=calm?[u,v]:from;
      a={u:at[0],v:at[1],shift:calm?st.shift||0:0,yaw,pace:0,ready:calm?1:0,seat:calm?1:0,pitch:st.pitch,
        look:st.look.clone(),hands:{}};
      if(!calm&&Math.hypot(u-a.u,v-a.v)>.06)a.yaw=Math.atan2(u-a.u,v-a.v);
      cast.set(name,a);
    }
    const du=u-a.u,dv=v-a.v,d=calm?0:Math.hypot(du,dv);
    // Small shifts between pages are a sidestep, not a turn away.
    const heading=d>.12?Math.atan2(du,dv):yaw;
    if(d>.004){
      a.pace+=(Math.min(1.5,d*4+.18)-a.pace)*(-Math.expm1(-10*step));
      const k=Math.min(1,a.pace*step/d);
      a.u+=du*k;a.v+=dv*k;
    }else{a.u=u;a.v=v;a.pace=0}
    const turn=Math.atan2(Math.sin(heading-a.yaw),Math.cos(heading-a.yaw));
    a.yaw+=calm?turn:Math.max(-5*step,Math.min(5*step,turn));
    const there=d<.05&&Math.abs(turn)<.2,walking=d>.004;
    a.ready=towards(a.ready,there?1:0,3.2);
    if(st.seated)a.seat=towards(a.seat,there?1:0,2.2);
    a.pitch=towards(a.pitch,st.pitch,.5);
    if(calm)a.look.copy(st.look);
    else{
      aim.subVectors(st.look,a.look);
      a.look.addScaledVector(aim,Math.min(1,1.6*step/(aim.length()||1)));
    }
    // A stool draws closer without getting up from it.
    a.shift=towards(a.shift,st.shift||0,.35);
    const sit=st.seated?a.seat*a.seat*(3-2*a.seat):0;
    a.body=st.person(e,look,(x+a.u+a.shift)*TS,(z+a.v)*TS,a.yaw,st.dt,{
      always:true,directed:true,still:!walking,snap:30,unarmedScene:true,weapon:st.weapon,
      height:st.height,talk:st.talk,pitch:a.pitch,look:a.look,
      seated:sit,alt:st.seated?st.alt*sit:0});
    a.ch=a.body.ch;
    a.sign=u<0?-1:1;
    return a;
  }
  function hand(a,side,u,h,v,frame,w=1,curl=.22){
    const c=a.hands[side]??={w:0,at:new T.Vector3(),q:new T.Quaternion(),curl};
    c.goal=w*a.ready;c.curl=curl;target.set(u,h,v);
    if(calm||c.w===0){c.at.copy(target);c.q.copy(frame)}
    else{
      aim.subVectors(target,c.at);
      c.at.addScaledVector(aim,Math.min(1,1.2*step/(aim.length()||1)));
      c.q.rotateTowards(frame,6*step);
    }
  }
  // Released hands lower from their last contact rather than dropping.
  function solve(){
    for(const a of cast.values())for(const side in a.hands){
      const c=a.hands[side];
      c.w=towards(c.w,c.goal||0,3.5);c.goal=0;
      holdAt(a.ch,side,target.copy(c.at).add(start.set(x,y,z)),c.q,
        pole.set(a.sign*.5,-1,side==='R'?-a.sign:a.sign),c.w,c.curl);
    }
  }
  function sleeves(s,P,pl,dt){
    const {fit,beat,raise,turn,reach,brush,press}=s;
    const lily=beat==='seam'||beat==='lastInch',offer=beat==='offer';
    const h=(lily?.653:.721)+.016*brush-.021*press;
    const space=fit?(lily?.176:.224):offer?.26:.229;
    // The hero starts where they really stood, always from their own side.
    const fu=Math.min(-space,P.x/TS-x),fv=Math.max(-.6,Math.min(.6,P.y/TS-z));
    const far=Math.hypot(fu+space,fv),near=far>2.3?2.3/far:1;
    const me=actor('hero',P,pl,[-space+(fu+space)*near,fv*near],-space,0,1.36,{
      person,dt,weapon:'fist',pitch:.081-.058*turn,look:eyes.set(x+.31,y+(fit?h+.21*turn:1.09),z)});
    // Lily and Elena trade places; whoever is listening waits a step back.
    const friend=(name,e,front,from,back)=>actor(name,e,e.look,from,
      front?space:back[0],front?0:back[1],front?-1.29:Math.atan2(-space-back[0],-back[1]),{
        person,dt,height:e.height,talk:front&&s.talk,
        pitch:front?(fit?.111:.04)-.055*turn:.03,
        look:eyes.set(x-(front?.28:space),y+h+(front?.31*turn:.34),z+.06)});
    const mum=friend('Elena',Elena,!lily,[space+.8,-.2],[space+.52,-.14]);
    const sister=friend('Lily',Lily,lily,[space+.25,-1],[space+.07,-.6]);
    const other=lily?sister:mum;
    if(offer){
      // Elena holds her own hands while she waits for the answer.
      hand(mum,'L',space-.13,.69,.018,under,reach,.36);
      hand(mum,'R',space-.13,.704,-.018,over,reach,.36);
      solve();
      return me.body;
    }
    const weight=fit?raise:reach;
    const u=.01-.011*brush;
    hand(me,'R',u,h,.123,open,weight,fit?.11:.37);
    if(fit){
      hand(me,'L',-.025,h-.037,-.125,open,raise,.1);
      hand(other,'R',u+.042,h-.027,.071,under,reach*me.ready);
      const pull=lily?s.thread:0;
      hand(other,'L',u-.037+.103*pull,h+.029+.083*pull,.148+.042*pull,pinch,reach*me.ready,.42);
      solve();
      const cuff=prop(s.cuff==='blue'?'blue':'green',u-.056,h+.009,.122);
      cuff.visible=raise>.93&&me.hands.R.w>.93&&(beat!=='lastInch'||s.cuff==='green'||s.cuff==='blue');
      if(pull>.03&&cuff.visible&&other.ready>.9){
        // Keep the loose end in Lily's fingers throughout the draw.
        other.ch.bones['DEF-handL'].localToWorld(end.set(0,.113,.018));
        start.copy(cuff.position);start.z+=.037;
        const thread=prop('thread',0,0,0);
        thread.position.lerpVectors(start,end,.5);
        thread.scale.y=start.distanceTo(end);
        thread.quaternion.setFromUnitVectors(up,end.sub(start).normalize());
      }
    }else{
      hand(other,'L',u+.004,h+.003,.155,over,reach,.38+.34*press);
      hand(other,'R',u+.039,h-.031,.071,under,turn,.4);
      solve();
    }
    return me.body;
  }
  function supper(s,P,pl,dt){
    const {beat,reach,turn,sign,draw,second,listen}=s;
    const ask=beat==='ask',wait=beat==='time',elias=beat==='elias',yes=beat==='accept',call=beat==='call';
    const stored=call&&s.answer==='time';
    prop('room',0,0,0);
    prop('flame',-.214,.814,-.246).scale.y=1.75+s.flicker;
    const mine=prop('mine',-.445,0,.067,'seat');
    const stool=prop('his',.445,0,.067,'seat');
    prop('hers',0,0,-.52,'seat');
    const me=actor('hero',P,pl,[-1.15,.32],-.445,.067,1.7+.61*(ask||wait?turn:0),{
      person,dt,seated:true,alt:-.015,weapon:'fist',shift:yes?.13*draw:0,
      pitch:.06+(yes?.112*draw:elias?.19*reach:0),look:eyes.set(x+.36,y+.6+.43*listen,z-(ask||wait?.36:0))});
    const mum=actor('Elena',Elena,Elena.look,[-.2,-1.15],0,-.52,ask||wait?-.04-.42*listen:-.46,{
      person,dt,height:Elena.height,seated:true,alt:-.017,
      // Delight lifts her chin; Elias's name bows it.
      pitch:.091+(ask||wait?.087*reach:yes?-.07*reach:elias?.15*reach:0),talk:(ask||wait)&&s.talk,
      look:eyes.set(x-(elias?.12:.44),y+(elias?.6:.93),z+.08)});
    const dad=actor('Daniel',Daniel,Daniel.look,[1.15,.32],.445,.067,-1.73,{
      person,dt,height:Daniel.height,seated:true,alt:-.01,shift:elias?-.27*reach:yes?-.09*draw:0,
      pitch:.084+(yes||elias?.149*reach:.012),talk:!ask&&!wait&&s.talk,
      look:eyes.set(x-.345,y+(call?.99:.602+.36*listen),z+.054)});
    mine.position.x+=me.shift;stool.position.x+=dad.shift;
    if(yes){
      hand(mum,'L',-.075,.79,-.33,under,reach,.3);
      hand(mum,'R',-.075,.805,-.362,over,reach,.3);
    }
    if(elias)hand(mum,'L',-.015,.8,-.43,flat,reach,.18);
    const slide=wait?turn:0;
    if(!stored){
      const form=prop('form',0,.556,.042-.277*slide);
      form.rotation.x=slide*.09;
      // Close the leather cover before the supper bowl comes across.
      if(wait){
        const cover=prop('cover',0,.573,-.059-.277*slide);
        cover.rotation.x=-Math.PI*(1-sign)+slide*.09;
      }
    }
    const pick=yes?reach*(1-draw):elias?draw:0;
    const written=yes?sign:second;
    const penX=ask?.13-.02*(1-turn):.13+(-.12+.094*written)*pick;
    const penZ=ask?-.17+.075*turn:.059-.154*(1-pick);
    // The pen rests on the table until Elena has sat and reached it.
    const lift=ask?Math.max(0,((mum.hands.L?.w||0)-.75)*4)*(1-turn):0;
    const pen=prop('pen',penX,.569+.034*pick+.11*lift,penZ);
    pen.rotation.set(1.57*(1-pick)*(1-lift),0,-.46*pick);
    if(ask)hand(mum,'L',penX,.592+.11*lift,penZ,give,1-listen,.25);
    if(wait)hand(mum,'L',.028,.592,-.047-.288*slide,give,reach*(1-listen),.25);
    if(wait||stored){
      const carry=stored?1:second;
      prop('bowl',.174-.167*carry,.56,.217);
      hand(dad,'L',.25-.167*carry,.598,.217,pinch,wait?draw:0,.29);
    }
    if(call){
      hand(dad,'L',.185,.79+.083*turn,.29,over,reach*(1-listen),.14);
      hand(me,'R',-.236,.58,.165,flat,1);
    }
    if(yes||elias){
      hand(dad,'R',penX,.585+.036*pick,penZ,write,yes?reach:draw,.54);
      if(elias){
        hand(me,'R',-.14,.62,.141,open,reach);
        if(s.cuff==='blue'||s.cuff==='green')prop(s.cuff,-.19,.624,.141).visible=reach>.96&&me.ready>.9;
        hand(dad,'L',-.165,.646,.14,pinch,reach*(1-draw));
      }else{
        hand(me,'R',-.075,.578,.055,flat,draw);
        hand(dad,'L',.034,.583,.055,pinch,second);
      }
    }
    if(yes||elias||call&&!stored){
      prop('ink',.01,.566,.059).scale.x=call?1:yes?sign:second;
      if(yes||call&&s.answer==='accept'){
        prop('small',-.093,.567,.089,'print').visible=call||draw>.89;
        prop('large',.04,.567,.099,'print').visible=call||second>.89;
      }
    }
    solve();
    return me.body;
  }
  group.play=(s,P,pl,dt)=>{
    group.visible=true;
    for(const child of group.children)child.visible=false;
    x=s.x;z=s.z;y=ground(x*TS,z*TS)+(s.table?.08:0);
    calm=s.still;step=Math.min(dt,.05);
    // Walk in afresh for a new scene, or once the world has taken the hero back.
    if(s.scene!==scene||s.owner!==owner||
      lead&&(Math.abs(lead.x-leadX)>.01||Math.abs(lead.z-leadZ)>.01))cast.clear();
    scene=s.scene;owner=s.owner;
    const me=s.table?supper(s,P,pl,dt):sleeves(s,P,pl,dt);
    lead=me.ch.root.position;leadX=lead.x;leadZ=lead.z;
    return me;
  };
  return group;
}
