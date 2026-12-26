import {wildFoe} from './field-combat.js';

// In seconds of enemy motion. Match the bodies, wind-ups and committed
// headings used in updateEnemies. A dash passing beside us is no threat.
export function timeToRush(e,p,weapon){
  let wind=0,heading,flight,speed=170,radius;
  if(e.kind==='wolf'){
    if(e.state==='crouch'){
      wind=e.st;flight=.36;heading=Math.atan2(e.ly-e.y,e.lx-e.x);
    }else if(e.state==='lunge'){
      heading=e.la;flight=e.st;
    }else return Infinity;
    radius=9;
  }else if(e.kind==='boar'){
    if(e.state!=='scrape'&&e.state!=='charge')return Infinity;
    if(e.state==='scrape')wind=e.st;
    heading=e.la;flight=wind>0?.85:e.st;radius=11;
  }else if(e.kind==='shade'&&(e.sw>0||e.sd>0)){
    wind=Math.max(0,e.sw||0);flight=wind>0?.26:e.sd;
    heading=e.sa;radius=10;speed=150;
  }else return Infinity;
  if(!wildFoe(e)||e.dead||e.shield||e.fear>0||e.stun>0||e.frozen>0||e.stag>0||
     e.riftBoss||e.kilnWrit||e.west||!(flight>0))return Infinity;
  const dx=p.x-e.x,dy=p.y-e.y;
  const along=dx*Math.cos(heading)+dy*Math.sin(heading);
  const side2=dx*dx+dy*dy-along*along;
  if(!(along>0&&side2<radius*radius))return Infinity;
  const travel=Math.max(0,along-Math.sqrt(radius*radius-side2))/speed;
  if(travel>flight)return Infinity;
  return Math.max(0,wind)+Math.max(0,travel-(weapon?lead(e,weapon):0));
}

const cross={name:'Catch and Cross',form:'return',power:1.6,reach:1,color:'#ffe0ac',stagger:.44};
const point={name:'Returning Point',form:'riposte',power:1.55,reach:1,color:'#ffe0ac',stagger:.44};
const perfect=.29,limit=.55;
// Seconds from the extended pose to a body hit at the committed speed.
function lead(e,weapon){
  if(e.kind==='shade')return weapon==='fist'?.035:.055;
  return (e.kind==='boar'?.077:.066)+(weapon==='fist'?0:.016);
}
export const guardCost=12;

// One read, one catch, one answer. Never store actor references on P.
// Threat selection piggybacks on the existing enemy pass.
export function fieldGuard(available=()=>true){
  let foe=null,eta=Infinity,cover=null,opening=null,until=0,rest=0;
  return {
    get foe(){return foe},
    get cover(){return cover},
    get ready(){return !!foe&&!cover&&rest<=0},
    get precise(){return this.ready&&eta<=perfect-.04},
    get opening(){return opening},
    begin(dt){
      foe=null;eta=Infinity;
      rest=Math.max(0,rest-dt);
      if(opening&&((until-=dt)<=0||opening.dead))opening=null;
      if(!cover)return;
      cover.age+=dt;
      if(cover.brace)cover.brace=Math.max(0,cover.brace-dt);
      const end=cover.end??limit;
      const lift=Math.min(1,cover.age/.075);
      const drop=Math.max(0,(cover.age-end)/.12);
      cover.u=(cover.weapon==='fist'?.47:.19)*lift*(1-drop);
      if(drop>=1)cover=null;
    },
    consider(e,p,scale=1){
      const arrival=timeToRush(e,p,p.wep);
      if(!(arrival<Infinity&&scale>0))return;
      const t=arrival/scale;
      if(t<eta&&t<=limit-.05&&available(e)){foe=e;eta=t}
    },
    raise(p){
      if(!this.ready)return;
      const angle=Math.atan2(foe.y-p.y,foe.x-p.x);
      cover={weapon:p.wep,form:'parry',cut:3,age:0,u:.001,angle,foe};
      opening=null;rest=.82;
      return cover;
    },
    // Stop the leading edge at the hands before the body crosses the hero.
    // Only extend an actual collision course, never widen the hit radius.
    meets(e,p){
      return cover?.foe===e&&cover.end==null&&cover.age<=limit&&
        timeToRush(e,p)<=lead(e,cover.weapon);
    },
    catch(e,p){
      if(!cover||cover.end!=null||cover.age>limit||cover.foe!==e||!available(e)||
         p.wep!==cover.weapon||!wildFoe(e)||e.shield||e.dead)return;
      const x=e.x-p.x,y=e.y-p.y;
      if(x*Math.cos(cover.angle)+y*Math.sin(cover.angle)<.35*Math.hypot(x,y))return;
      const clean=cover.age<=perfect;
      cover.brace=.16;cover.age=Math.max(cover.age,.075);cover.end=cover.age+.075;
      cover.u=cover.weapon==='fist'?.47:.19;
      foe=null;
      if(clean){opening=e;until=.85}
      return clean?'parry':'block';
    },
    answer(p){
      if(!opening||opening.dead||opening.shield||!wildFoe(opening))return null;
      return Math.hypot(opening.x-p.x,opening.y-p.y)<=(p.wep==='fist'?25:32)&&available(opening)?opening:null;
    },
    take(p,target){
      const move=target&&target===this.answer(p)?p.wep==='fist'?cross:point:null;
      this.cancel();
      return move;
    },
    cancel(){
      cover=null;opening=null;foe=null;eta=Infinity;
    }
  };
}
