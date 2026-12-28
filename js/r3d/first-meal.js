// Keep the first supper's faces and props between the subtitle and the button.
// The lens shifts, and widens only if it must. The camera itself never moves.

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
  for(const [name,x,z] of shot.faces){
    const u=room.x+x,v=room.y+z,head=headOf(name);
    const posed=head&&Math.hypot(head.x-u,head.z-v)<.9;
    const hx=posed?head.x:u,hy=posed?head.y:floor+1.2,hz=posed?head.z:v;
    points.push(point(hx,hy-.06,hz),point(hx,hy+.32,hz));
  }
  for(const [x,y,z] of shot.props)points.push(point(room.x+x,floor+y,room.y+z));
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
