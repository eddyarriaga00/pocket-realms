// All positions here are street-grid tiles. Use simulation time, including for the signals.
export function flow(clock) {
  const hour = ((clock.t + .25) % 1) * 24;
  const rush = (hour >= 7 && hour < 9) || (hour >= 16 && hour < 19);
  const wet = clock.rain || clock.storm || clock.blizzard;
  const roadPace = wet ? .8 : clock.fog ? .85 : 1;
  return {
    name: rush ? 'Rush hour' : hour < 5 || hour >= 22 ? 'Late night' : hour < 12 ? 'Morning' : hour < 17 ? 'Midday' : 'Evening',
    pace: (rush ? .87 : 1) * roadPace, roadPace,
    walk: wet ? 1.38 : rush ? 1.18 : 1,
    gap: wet || clock.fog ? 3.65 : 2.95, wet
  };
}

export function safeCross(w, cars, player, tile, signal) {
  const q=w.cross;
  if (signal(q.vertical,q.i,q.j)!=='g') return false;
  const dx=q.to[0]-w.x, dz=q.to[1]-w.z;
  // Check the swept crossing, including cars already past the stop line.
  const near=(x,z)=>Math.abs(x-w.x-dx*.5)<Math.abs(dx)*.5+1.5 &&
    Math.abs(z-w.z-dz*.5)<Math.abs(dz)*.5+1.5;
  for (const car of cars) {
    if (car.gone || car.road) continue;
    const x=car.vert?car.line:car.pos,z=car.vert?car.pos:car.line;
    if (near(x,z) || near(x+(car.vert?0:car.dir*car.v*.6),z+(car.vert?car.dir*car.v*.6:0))) return false;
  }
  const c=player.car;
  if (c && !c.boat) {
    const x=player.x/tile,z=player.y/tile;
    if (near(x,z)||near(x+Math.sin(c.a)*c.v*.55/tile,z+Math.cos(c.a)*c.v*.55/tile)) return false;
  }
  return true;
}

// A soft stop curve gives drivers room to roll into a queue without bumping the next car.
export function follow(gap,clearance,speed) {
  const space=gap-clearance;
  return space<=0 ? 0 : Math.min(space*2.2,Math.sqrt(speed*speed+space*5));
}

const greetings=[
  ['You kept my seat?', 'By the window!'],
  ['How’s the new place?', 'Tiny. Great view.'],
  ['Try the plum soda.', 'The purple one?'],
  ['You cut your hair!', 'Finally noticed!'],
  ['Last train at eleven?', 'Ten fifty tonight.']
];
export function sidewalk(w,people,t,P,tile,wet) {
  w.faceTo=null;
  if (w.talk || w.hide || w.cross || w.panic>0) return;
  if (w.friend && t<w.until && !w.friend.hide && !w.friend.talk && !(w.friend.panic>0)) {
    w.faceTo=Math.atan2(w.friend.x-w.x,w.friend.z-w.z);
    w.line=w.reply && t<w.until-1.7?'…':w.words;
    return;
  }
  w.friend=null;
  if (w.until<=t) w.line='';
  const dx=w.x-P.x/tile,dz=w.z-P.y/tile,c=P.car;
  if (c && !c.boat && dx*dx+dz*dz<36 && Math.abs(c.v)>85) {
    const fx=Math.sin(c.a),fz=Math.cos(c.a);
    if (Math.abs(dx*fz-dz*fx)<1.65 && (dx*fx+dz*fz)*Math.sign(c.v)>0) {
      w.panic=1.35; w.pause=0; w.line='Watch it!'; w.until=t+2;
      return;
    }
  }
  if (w.nextLook>t || w.pause>0) return;
  w.nextLook=t+.65;
  if (wet || w.socialAt>t || dx*dx+dz*dz>625) return;
  for (const v of people) {
    if (v===w || v.ham || v.cross || v.panic>0 || v.hide || v.talk || v.pause>0 || v.socialAt>t || w.dir===v.dir) continue;
    const d=(v.x-w.x)**2+(v.z-w.z)**2;
    if (d<.75 || d>3.25) continue;
    const pair=greetings[(w.index+v.index+Math.floor(t/12))%greetings.length];
    w.friend=v;v.friend=w;w.reply=false;v.reply=true;
    w.words=pair[0];v.words=pair[1];w.line=w.words;
    w.pause=v.pause=3.4;w.until=v.until=t+3.4;w.socialAt=v.socialAt=t+26;
    break;
  }
}

export function trafficReport(cars,walkers) {
  let moving=0,waiting=0,crossing=0,walking=0;
  for(const c of cars) if(!c.gone && !c.road) c.v<.35?waiting++:moving++;
  for(const w of walkers) if(!w.hide && !w.ham) w.cross?.started?crossing++:walking++;
  return {moving,waiting,crossing,walking};
}
