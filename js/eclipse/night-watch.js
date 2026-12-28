// Eclipse free roam: ordinary monsters keep to the night, while Hunters walk at any hour.
// Nothing here is saved.

// Wild creatures that leave at dawn. Scripted, called and accepted fights keep their own lifecycles.
export const wildMonster=(e,contract)=>e.kind!=='hare'&&e.kind!=='thug'&&
  !(e.hunter||e.forestShade||e.gang||e.fromBoss||e.wb||e.wbPart||e.ramp||e.trial||e.rift||
    e.spire||e.kilnWrit||e.raid||(e.great&&contract===e.site));

export const HUNTERS={day:1,night:2,first:25,again:{day:75,night:40},damage:12};

export function createHunterWatch(g){
  const T=g.T;
  let wait=HUNTERS.first,warned=false;
  const roaming=e=>!!e.roam;
  const leave=e=>{e.roam='leave';e.seize=0;e.openArm=0;e.listen=0;e.near=0};
  function clear(){
    for(const e of g.enemies())if(e.roam)g.remove(e);
    wait=HUNTERS.first;
  }
  function walk(e,x,y,speed,dt){
    const d=Math.hypot(x-e.x,y-e.y);
    if(d<1)return;
    const k=Math.min(d,speed*dt)/d,dx=(x-e.x)*k,dy=(y-e.y)*k;
    if(!g.safe(e.x+dx,e.y+dy))g.move(e,dx,dy);
  }
  function hears(p,d,night){
    const reach=!p.moving?1.2:p.quiet?2.5:night?9:7;
    return d<reach*T;
  }
  function act(e,dt,p,night){
    if(e.stun>0||e.frozen>0)return;
    const d=Math.hypot(p.x-e.x,p.y-e.y);
    if(e.roam==='leave'){
      e.fade-=dt*.7;
      walk(e,2*e.x-p.x,2*e.y-p.y,30,dt);
      if(e.fade<=0||d>30*T)g.remove(e);
      return;
    }
    e.fade=Math.min(1,e.fade+dt*.6);
    if(d>30*T){g.remove(e);return}
    e.st-=dt;
    // It commits to a spot when the hand opens, so stepping or rolling away works.
    if(e.roam==='wind'){
      if(e.st>0)return;
      e.roam='recover';e.st=1.4;e.seize=1;g.sfx('hunterLunge');
      if(Math.hypot(p.x-e.ax,p.y-e.ay)<1.1*T&&!p.dashing)g.hit(e);
      return;
    }
    if(e.roam==='recover'){
      if(e.st<=0)leave(e);
      return;
    }
    const heard=hears(p,d,night);
    if(heard){e.lx=p.x;e.ly=p.y;e.lost=0}
    else e.lost=(e.lost||0)+dt;
    e.near=Math.max(0,1-d/(6*T));
    if(e.roam==='roam'){
      if(heard&&e.fade>=1){
        e.roam='listen';e.st=1.2;e.listen=1;g.sfx('hunterListen');
        if(!warned){warned=true;g.warn()}
        return;
      }
      if(e.st<=0){e.st=3+g.random()*3;e.heading=g.random()*Math.PI*2}
      walk(e,e.x+Math.cos(e.heading)*T,e.y+Math.sin(e.heading)*T,14,dt);
    }else if(e.roam==='listen'){
      if(e.st>0)return;
      e.listen=0;e.roam=e.lost<.3?'stalk':'roam';e.st=0;
    }else{
      if(e.lost>3||(!heard&&Math.hypot(e.lx-e.x,e.ly-e.y)<T)){e.roam='roam';e.st=0;return}
      if(heard&&d<1.8*T&&!g.enemies().some(o=>o!==e&&(o.roam==='wind'||o.roam==='recover'))){
        e.roam='wind';e.st=.9;e.ax=p.x;e.ay=p.y;e.openArm=g.random()<.5?-1:1;g.sfx('hunterWind');
        return;
      }
      walk(e,e.lx,e.ly,34,dt);
    }
  }
  function arrive(p){
    for(let i=0;i<8;i++){
      const a=g.random()*Math.PI*2,r=(11+g.random()*4)*T;
      const x=p.x+Math.cos(a)*r,y=p.y+Math.sin(a)*r;
      if(!g.open(x,y)||g.safe(x,y))continue;
      const e=g.make(x,y);
      Object.assign(e,{hunter:true,roam:'roam',fade:0,st:0,heading:a+Math.PI,lx:x,ly:y});
      return true;
    }
    return false;
  }
  return {
    clear,
    step(dt,{allowed,night,player}){
      if(!allowed){clear();return}
      const group=g.enemies();
      if(!group.some(roaming)&&wait>dt){wait-=dt;return}
      const sheltered=player.riding||g.safe(player.x,player.y);
      let present=0;
      for(const e of group){
        if(!e.roam)continue;
        if(e.roam!=='leave'&&(sheltered||++present>(night?HUNTERS.night:HUNTERS.day)))leave(e);
        act(e,dt,player,night);
      }
      if(sheltered||(wait-=dt)>0)return;
      let count=0;
      for(const e of g.enemies())if(e.roam)count++;
      if(count>=(night?HUNTERS.night:HUNTERS.day))return;
      wait=arrive(player)?HUNTERS.again[night?'night':'day']:3;
    }
  };
}
