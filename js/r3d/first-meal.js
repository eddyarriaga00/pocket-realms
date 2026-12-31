// Keep the first supper's faces and props between the subtitle and the button.
// The lens shifts, and widens only if it must. The lens fit never changes the camera path.

// Measure only when the dialogue's layout changes, never from the frame loop.
export function watchClearBand(shot,page){
  if(shot.watching||!page||typeof ResizeObserver==='undefined')return;
  shot.watching=true;
  const article=page.querySelector('article'),text=page.querySelector('p'),footer=page.querySelector('footer');
  const observer=new ResizeObserver(()=>{
    if(!page.isConnected){observer.disconnect();return}
    shot.band={
      top:Math.min(text.getBoundingClientRect().bottom,article.getBoundingClientRect().bottom)+4,
      bottom:footer.getBoundingClientRect().top-4
    };
  });
  for(const el of [page,article,text,footer])observer.observe(el);
}

// Where the bent spoon is, relative to its place, while the first line is read.
// An earned spoon (3) stays put. Your own comes down; Leo's comes from across.
const atPlace=Object.freeze([0,0,0]);
export function mealSpoonOffset(spoon,seconds,still){
  const left=still||spoon===3?0:1-Math.min(1,Math.max(0,seconds-.25));
  if(!left)return atPlace;
  const k=left*left*(3-2*left);
  // Slide down the gap left of the pot. Keep the handle clear of the cups.
  return spoon===2?[-.028*k,.055*k,.145*k]:[-.10*k,0,-.815*k];
}

// Room-local heads and props as world points. A rig still standing on its
// previous mark has not been posed for this page, so use the authored mark.
export function firstMealPoints(shot,room,floor,headOf,point){
  const points=[];
  // Fit once in the travelling camera's frame, even on rotation halfway
  // through the walk. The final desk marks travel with that same frame.
  const pan=shot.aisle?.pan||0;
  for(const [name,x,z] of shot.faces){
    const u=room.x+x+pan,v=room.y+z,head=headOf(name);
    const posed=head&&Math.hypot(head.x-u,head.z-v)<.9;
    const hx=posed?head.x:u,hy=posed?head.y:floor+1.2,hz=posed?head.z:v;
    points.push(point(hx,hy-.06,hz),point(hx,hy+.32,hz));
  }
  for(const [x,y,z] of shot.props)points.push(point(room.x+x+pan,floor+y,room.y+z));
  return points;
}

function bounds(camera,points){
  let left=Infinity,right=-Infinity,low=Infinity,high=-Infinity;
  for(const p of points){
    const q=p.clone().project(camera);
    left=Math.min(left,q.x);right=Math.max(right,q.x);
    low=Math.min(low,q.y);high=Math.max(high,q.y);
  }
  return {left,right,low,high};
}

export function releaseFirstMeal(camera){
  camera.zoom=1;
  camera.clearViewOffset();
}

// band is the clear strip as fractions of the canvas height, from the top.
// The first `faces` points are heads. Props give way to them, never the reverse.
export function fitFirstMeal(camera,points,band,faces){
  releaseFirstMeal(camera);
  const top=1-2*band.top,bottom=1-2*band.bottom,side=.94;
  if(!(top>bottom))return;
  const all=bounds(camera,points),heads=bounds(camera,points.slice(0,faces));
  const need=b=>Math.min(1,(top-bottom)/(b.high-b.low),2*side/(b.right-b.left));
  const zoom=Math.min(need(heads),Math.max(.55,need(all)));
  // Move no further than needed, then bring the heads inside.
  const shift=(at,min,max,from,to)=>Math.min(to-max*zoom,Math.max(from-min*zoom,at));
  const sx=shift(shift(0,all.left,all.right,-side,side),heads.left,heads.right,-side,side);
  const sy=shift(shift(0,all.low,all.high,bottom,top),heads.low,heads.high,bottom,top);
  const width=camera.aspect*1000;
  camera.zoom=zoom;
  camera.setViewOffset(width,1000,-sx*width/2,sy*500,width,1000);
}

// Beside the washhouse the direct sightline puts the lens inside the wall.
// Frame the street on the first outside frame and when reloading at that door.
export function linenHeading(f,x,z){
  return f?.campaign&&f.dawn&&f.age===12&&f.mode!=='hardcore'&&f.step===10&&
    !f.seen?.linen&&x===414.5&&z===196.5 ? 1.43 : null;
}

// A continuous walk along the aisle between the supper table and the desk.
// Sample in room coordinates. The save and collision marks never chase the rig.
function progress(t,start,span){
  const u=Math.min(1,Math.max(0,(t-start)/span));
  return u*u*(3-2*u);
}
function walk(mark,t,start,span,x,z,dx,dz,yaw){
  const u=Math.min(1,Math.max(0,(t-start)/span)),k=u*u*(3-2*u);
  mark.x=x+k*dx;mark.z=z+k*dz;mark.yaw=yaw;
  mark.speed=6*u*(1-u)*Math.hypot(dx,dz)/span;
}
export function mealWalk(shot,t,still){
  const m=shot.aisle;
  if(still)t=7;
  const supper=m.desk?6:t;
  walk(m.Lily,supper,.05,.89,6.15,3.22,.1,.57,.18+.12*progress(supper,.5,.6));
  walk(m.Leo,supper,.28,.9,7.99,3.11,-.12,.47,-.24);
  walk(m.Daniel,supper,0,.85,9.67,5.03,-.49,.01,-1.57+.26*progress(supper,.7,.74));
  m.Daniel.sit=progress(supper,.81,.74);
  if(!m.desk){
    walk(m.hero,t,.13,1.06,7.2,7.29,0,-.87,Math.PI);
    walk(m.amelia,t,0,1,8.24,7.21,0,-.78,Math.PI);
    return;
  }
  const turn=progress(t,0,.58),reach=progress(t,2.24,.51)-progress(t,3.74,.55);
  const slide=progress(t,2.77,.95);
  const face=Math.PI-1.57*progress(t,.16,.6)-.47*progress(t,2,1);
  walk(m.hero,t,.4,1.96,7.2,6.42,2.19,.09,face);
  walk(m.amelia,t,.22,1.96,8.24,6.43,2.39,.39,Math.PI-1.73*turn-
    (m.returning?1.13:1.94)*progress(t,1.69,.73)+(m.returning?-.75:1.06)*slide-(m.returning?.96:1.64)*progress(t,3.97,.82));
  m.reach=reach;m.slide=slide;
  // Only an already shared desk gets a second gesture. Amelia remembers
  // either the line that kept the water out or the crates under the beds.
  if(m.lesson==='drip'){
    m.offer=progress(t,4.1,.58)-progress(t,5.65,.48);
    m.take=progress(t,4.68,.82);
    // Step within reach before opening a palm. A twelve-year-old cannot
    // take the lace at full extension from the far corner of the desk.
    if(t>=4.14)walk(m.hero,t,4.14,1.04,9.39,6.51,.347,.075,face+.56*progress(t,4.1,.98));
    const lift=progress(t,4.71,.65),carry=progress(t,5.7,.66);
    m.x=10.7-.62*lift-.13*carry;
    m.y=.857+.107*lift+.14*Math.sin(Math.PI*lift)-.05*carry;
    m.z=7.235-.455*lift-.105*carry;
  }else if(m.lesson==='raise'){
    m.nudge=progress(t,4.48,.54);
    m.boot=progress(t,4.08,.4)-progress(t,5.02,.42);
  }
  // Track the pair in a level two-shot and let the desk enter the frame.
  m.pan=-2.4*(1-progress(t,.22,2.38));
  shot.at.x=m.end+m.pan;
}
