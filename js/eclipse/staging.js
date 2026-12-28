// One-time facing for a relocation or a new objective. It waits for a calm
// frame, is spent once, and the player's own input always wins.
const SETTLE=.15,REACH=2.5;

export function makeStaging(){
  let key=null,pending=null;
  function arm(placed=true){
    pending={placed:placed||!!pending?.placed,calm:0};
  }
  return {
    arm,
    // Once a page or card has shown the new place, turn there instead of cutting.
    cover(){if(pending)pending.placed=false},
    // The first key belongs to the journey being resumed, so it turns nothing.
    observe(next){
      if(next==null||next===key)return;
      if(key!==null)arm(false);
      key=next;
    },
    step(dt,{input,busy,drop}){
      if(!pending)return null;
      if(input()){pending=null;return null}
      if(drop()){pending=null;return null}
      if(busy()){pending.calm=0;return null}
      // A placement is already under the transition. Set it before render.
      if(!pending.placed&&(pending.calm+=dt)<SETTLE)return null;
      const due=pending;pending=null;
      return due;
    },
    get needsCover(){return !!pending?.placed},
    get pending(){return !!pending}
  };
}

// Face the way the path leaves, not through the wall between here and the goal.
// Points are in tiles. Past the first step, a point counts only in clear sight.
export function headingFor(x,y,goal,route,clear){
  if(!goal||!Number.isFinite(goal.x+goal.y))return null;
  let next=null;
  for(const [u,v] of route||[]){
    const d=Math.hypot(u-x,v-y);
    if(d<.25)continue;
    if(next&&!clear(u,v))break;
    next=[u,v];
    if(d>=REACH)break;
  }
  const dx=(next?next[0]:goal.x)-x,dy=(next?next[1]:goal.y)-y;
  return Math.hypot(dx,dy)<.25?null:Math.atan2(dy,dx);
}

// This optional field is absent in older saves and during scripted scenes.
export function validView(view){
  return !!view&&Number.isFinite(view.angle)&&Number.isFinite(view.yaw)&&
    Number.isFinite(view.pitch)&&view.pitch>=.1&&view.pitch<=1.32;
}
