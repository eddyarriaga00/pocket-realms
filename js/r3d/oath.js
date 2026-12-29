// A hand-scale counterpart to the sword in the Lost Forest stone.
// Colours are baked once per blade upgrade. No separate draws for inlays.
import * as T from 'three';

const blades=new Map();
export function oathBlade(colour='#dfe9f5',sword){
  const key=sword?.id||colour;
  if(blades.has(key))return blades.get(key);
  const [length,root,belly,point,sweep,guard,rise]=sword?.cut||[1,.032,.021,.014,0,.123,.027];
  if(sword)colour=sword.color;
  const positions=[],colours=[];
  const steel=new T.Color(colour), shadow=steel.clone().multiplyScalar(.39);
  const bright=steel.clone().lerp(new T.Color('#ffffff'),.42);
  const gold=new T.Color('#bc874a'),bronze=new T.Color('#854d35');
  const cord=new T.Color('#592922'),ink=new T.Color('#2c1f2b'),glass=new T.Color('#a9fcfe');
  if(sword){
    glass.set(sword.color).multiplyScalar(1.35);
    gold.lerp(steel,.47);
    bronze.lerp(shadow,.55);
    cord.lerp(shadow,.4);
  }
  function face(tint,a,b,c,d){
    for(const v of d?[a,b,c,a,c,d]:[a,b,c]){
      positions.push(...v);
      colours.push(tint.r,tint.g,tint.b);
    }
  }
  // Blade has a shallow fuller and polished bevels on both faces.
  // Reverse both X and Z on the reverse face to keep the winding.
  for(const side of [-1,1]){
    const sections=[[.097,root],[.179,root-.003],[.784,belly],[.918,point],[1,0]];
    const profile=[[-1,0],[-.67,.006],[-.18,.009],[.18,.009],[.67,.006],[1,0]];
    const surfaces=[bright,shadow,glass,steel,bright];
    const ring=([h,w])=>profile.map(([x,z])=>[side*x*w+sweep*Math.max(0,h-.179)**2,.097+(h-.097)*(length-.097)/.903,side*z*Math.min(1,w/.021)]);
    let prev=ring(sections[0]);
    for(const section of sections.slice(1)){
      const next=ring(section);
      for(let i=0;i<5;i++){
        const tint=i===2&&section[0]>.784?steel:surfaces[i];
        face(tint,prev[i],prev[i+1],next[i+1],section[1]?next[i]:null);
      }
      prev=next;
    }
  }
  // Gilded quillons, with a dark inlay for each birthday.
  for(const side of [-1,1]){
    function arc(t){
      const x=t*guard*side,h=.085+rise*t*t;
      const w=.016-.006*t+.008*t**6;
      return [[x,h-w,.018],[x,h+w,.018],[x,h+w,-.018],[x,h-w,-.018]];
    }
    const stops=[0,.23];
    for(let i=0;i<6;i++)stops.push(.298+i*.107,.328+i*.107);
    stops.push(.927,1);
    for(let i=1;i<stops.length;i++){
      const a=arc(stops[i-1]),b=arc(stops[i]);
      const stripe=i>=3&&i<=13&&i%2===1;
      for(let k=0;k<4;k++){
        const j=(k+1)%4;
        const tint=k%2?bronze:stripe?ink:gold;
        if(side>0)face(tint,a[k],b[k],b[j],a[j]);
        else face(tint,b[k],a[k],a[j],b[j]);
      }
    }
    const [a,b,c,d]=arc(1);
    if(side>0)face(gold,d,c,b,a);
    else face(gold,a,b,c,d);
    const corners=[[0,.048],[.031,.085],[0,.122],[-.031,.085]];
    const stone=(i,s,z)=>[side*corners[i][0]*s,.085+(corners[i][1]-.085)*s,z*side];
    for(let i=0;i<4;i++){
      const j=(i+1)%4;
      face(gold,stone(i,1,.017),stone(j,1,.017),stone(j,.68,.024),stone(i,.68,.024));
      face(i<2?glass:steel,stone(i,.68,.024),stone(j,.68,.024),[0,.085,.037*side]);
    }
  }
  // Faceted pommel and leather grip bound with five rings.
  function band(y,r,h,s,tint){
    const p=(i,r,y)=>[r*Math.sin(i*Math.PI/5),y,r*Math.cos(i*Math.PI/5)];
    for(let i=0;i<10;i++){
      const a=p(i,r,y),b=p(i+1,r,y),c=p(i+1,s,h),d=p(i,s,h);
      if(!r)face(tint,b,c,d);
      else face(tint,a,b,c,s?d:null);
    }
  }
  band(-.134,0,-.104,.029,bronze);
  band(-.104,.029,-.078,.016,gold);
  band(-.078,.016,.077,.017,cord);
  for(let i=0;i<5;i++){
    const y=-.078+i*.036;
    band(y,.016,y+.003,.019,bronze);
    band(y+.003,.019,y+.007,.017,gold);
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(colours,3));
  geo.computeVertexNormals();
  geo.computeBoundingSphere();
  blades.set(key,geo);
  return geo;
}
