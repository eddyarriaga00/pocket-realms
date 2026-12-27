import * as T from 'three';
import {arlenProp} from './handcraft.js';
import {gripFrame,holdAt} from './pose.js';

// Hands share contact points, even on the shorter childhood rig. Angles
// and reach weights are sampled from the dialogue clock, never accumulated.
export function makeArlen(root,person,{Elena,Daniel,Lily},ground,TS){
  const group=new T.Group(),items=new Map();
  group.name='The Arlen table';
  root.add(group);
  const aim=new T.Vector3(),target=new T.Vector3(),pole=new T.Vector3();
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
  const shoulder=new T.Quaternion(),elbow=new T.Quaternion(),wrist=new T.Quaternion();
  function hand(ch,side,u,h,v,frame,w=1,curl=.22){
    if(w<=0)return;
    // Solve the whole arm at contact before blending. Solving from a
    // half-raised elbow can send the wrist around the other way mid-lift.
    const upper=ch.bones['DEF-upper_arm'+side].quaternion;
    const lower=ch.bones['DEF-forearm'+side].quaternion;
    const palm=ch.bones['DEF-hand'+side].quaternion;
    if(w<1){shoulder.copy(upper);elbow.copy(lower);wrist.copy(palm);}
    const sign=ch.root.position.x<x?-1:1;
    holdAt(ch,side,target.set(x+u,y+h,z+v),frame,pole.set(sign*.5,-1,side==='R'?-sign:sign),1,.24+(curl-.24)*w);
    if(w<1){
      upper.slerp(shoulder,1-w);
      lower.slerp(elbow,1-w);
      palm.slerp(wrist,1-w);
    }
  }
  function sleeves(s,P,pl,dt){
    const {fit,beat,raise,turn,reach,brush,press}=s;
    const lily=beat==='seam'||beat==='lastInch',friend=lily?Lily:Elena;
    const h=(lily?.653:.721)+.016*brush-.021*press;
    const space=fit?(lily?.176:.224):beat==='offer'?.26:.229;
    const me=person(P,pl,(x-space)*TS,z*TS,1.36,dt,{
      always:true,still:true,snap:40,unarmedScene:true,weapon:'fist',
      pitch:.081-.058*turn,look:aim.set(x+.31,y+(fit?h+.21*turn:1.09),z)});
    const other=person(friend,friend.look,(x+space)*TS,z*TS,-1.29,dt,{
      always:true,height:friend.height,still:true,snap:40,talk:s.talk,
      pitch:(fit?.111:.04)-.055*turn,look:aim.set(x-.28,y+h+.31*turn,z+.06)}).ch;
    if(beat==='offer')return me;
    const weight=fit?raise:reach;
    const u=.01-.011*brush;
    hand(me.ch,'R',u,h,.123,open,weight,fit?.11:.37);
    if(fit){
      hand(me.ch,'L',-.025,h-.037,-.125,open,raise,.1);
      hand(other,'R',u+.042,h-.027,.071,under,reach);
      const pull=lily?s.thread:0;
      hand(other,'L',u-.037+.103*pull,h+.029+.083*pull,.148+.042*pull,pinch,reach,.42);
      const cuff=prop(s.cuff==='blue'?'blue':'green',u-.056,h+.009,.122);
      cuff.visible=raise>.93&&(beat!=='lastInch'||s.cuff==='green'||s.cuff==='blue');
      if(pull>.03&&cuff.visible){
        // Keep the loose end in Lily's fingers throughout the draw.
        other.bones['DEF-handL'].localToWorld(end.set(0,.113,.018));
        start.copy(cuff.position);start.z+=.037;
        const thread=prop('thread',0,0,0);
        thread.position.lerpVectors(start,end,.5);
        thread.scale.y=start.distanceTo(end);
        thread.quaternion.setFromUnitVectors(up,end.sub(start).normalize());
      }
    }else{
      hand(other,'L',u+.004,h+.003,.155,over,reach,.38+.34*press);
      hand(other,'R',u+.039,h-.031,.071,under,turn,.4);
    }
    return me;
  }
  function supper(s,P,pl,dt){
    const {beat,reach,turn,sign,draw,second,listen}=s;
    const ask=beat==='ask',wait=beat==='time',elias=beat==='elias',yes=beat==='accept',call=beat==='call';
    const stored=call&&s.answer==='time';
    prop('room',0,0,0);
    prop('flame',-.214,.814,-.246).scale.y=1.75+s.flicker;
    prop('mine',-.445,0,.067,'seat');
    prop('his',.445,0,.067,'seat');
    prop('hers',0,0,-.52,'seat');
    const me=person(P,pl,(x-.445)*TS,(z+.067)*TS,1.7+.61*(ask||wait?turn:0),dt,{
      always:true,still:true,seated:true,alt:-.015,snap:40,weapon:'fist',unarmedScene:true,
      pitch:.06+(yes?.112*draw:elias?.19*reach:0),look:aim.set(x+.36,y+.6+.43*listen,z-(ask||wait?.36:0))});
    const mum=person(Elena,Elena.look,x*TS,(z-.52)*TS,ask||wait?-.04-.42*listen:-.46,dt,{
      always:true,still:true,snap:40,height:Elena.height,seated:true,alt:-.017,
      pitch:.091+(ask||wait?.087*reach:0),talk:(ask||wait)&&s.talk,
      look:aim.set(x-.44,y+.93,z+.08)}).ch;
    const dad=person(Daniel,Daniel.look,(x+.445)*TS,(z+.067)*TS,-1.73,dt,{
      always:true,still:true,snap:40,height:Daniel.height,seated:true,alt:-.01,
      pitch:.084+(yes||elias?.149*reach:.012),talk:!ask&&!wait&&s.talk,
      look:aim.set(x-.345,y+(call?.99:.602+.36*listen),z+.054)}).ch;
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
    const pen=prop('pen',penX,.569+.034*pick+(ask?.11*(1-turn):0),penZ);
    pen.rotation.set(1.57*(1-pick)*(ask?turn:1),0,-.46*pick);
    if(ask)hand(mum,'L',penX,.592+.11*(1-turn),penZ,give,1-listen,.25);
    if(wait)hand(mum,'L',.028,.592,-.047-.288*slide,give,reach*(1-listen),.25);
    if(wait||stored){
      const carry=stored?1:second;
      prop('bowl',.174-.167*carry,.56,.217);
      hand(dad,'L',.25-.167*carry,.598,.217,pinch,wait?draw:0,.29);
    }
    if(call){
      hand(dad,'L',.185,.79+.083*turn,.29,over,reach*(1-listen),.14);
      hand(me.ch,'R',-.236,.58,.165,flat,1);
    }
    if(yes||elias){
      hand(dad,'R',penX,.585+.036*pick,penZ,write,yes?reach:draw,.54);
      if(elias){
        hand(me.ch,'R',-.066,.608,.141,open,reach);
        if(s.cuff==='blue'||s.cuff==='green')prop(s.cuff,-.122,.612,.141).visible=reach>.96;
        hand(dad,'L',-.122,.638,.139,pinch,reach*(1-draw));
      }else{
        hand(me.ch,'R',-.093,.586,.089,flat,draw);
        hand(dad,'L',.04,.586,.099,pinch,second);
      }
    }
    if(yes||elias||call&&!stored){
      prop('ink',.01,.566,.059).scale.x=call?1:yes?sign:second;
      if(yes||call&&s.answer==='accept'){
        prop('small',-.093,.567,.089,'print').visible=call||draw>.89;
        prop('large',.04,.567,.099,'print').visible=call||second>.89;
      }
    }
    return me;
  }
  group.play=(s,P,pl,dt)=>{
    group.visible=true;
    for(const child of group.children)child.visible=false;
    x=s.x;z=s.z;y=ground(x*TS,z*TS)+(s.table?.08:0);
    return s.table?supper(s,P,pl,dt):sleeves(s,P,pl,dt);
  };
  return group;
}
