// A bite is committed to one heading. The landing leaves a safe counter window.
export function stepMaw(e,dt,target,distance,move,rand,sound){
  if(e.air>0){
    const step=Math.min(e.air,dt);
    e.air=Math.max(0,e.air-dt);
    move(e,e.vx*step,e.vy*step,3);
    if(!e.air&&distance<45)sound('mawLand');
    if(!e.bit&&e.aim&&target&&Math.hypot(target.x-e.x,target.y-e.y)<7){
      e.bit=true;
      return true;
    }
    return false;
  }
  if(e.hop>0)e.hop-=dt;
  if(e.hop>0&&!e.aim&&distance<110)e.hop=Math.min(e.hop,.42);
  if(e.hop<=0&&e.heading==null){
    e.aim=!!target&&distance<110;
    e.heading=e.aim?Math.atan2(target.y-e.y,target.x-e.x):rand(0,Math.PI*2);
    e.hop=e.aim?.36:0;
    if(e.aim&&distance<45)sound('mawCoil');
  }
  if(e.hop<=0){
    const speed=e.aim?58:42;
    e.vx=Math.cos(e.heading)*speed;
    e.vy=Math.sin(e.heading)*speed;
    e.heading=null;
    e.bit=false;
    e.air=.35;
    e.hop=e.wildForm&&(e.quickHop=!e.quickHop)?.12:rand(.32,.62);
  }
  return false;
}
