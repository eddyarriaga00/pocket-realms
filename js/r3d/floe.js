// One shared Cryo sheet. Keep the flat walking surface and let the
// chipped lip fall below it. A separate rim normal catches grazing light.
import * as T from 'three';

const edge=[[-.41,-.47],[-.18,-.51],[-.04,-.46],[.02,-.49],[.33,-.48],
  [.51,-.27],[.48,.08],[.51,.29],[.24,.5],[-.09,.49],
  [-.2,.43],[-.38,.49],[-.5,.18],[-.47,-.31]];

export function icePlate(){
  const geo=new T.BufferGeometry(),positions=[],uv=[],color=[],index=[];
  function point(x,y,z,r,g,b){
    positions.push(x,y,z);
    uv.push(.5+x*.88,.5-z*.88);
    color.push(r,g,b);
  }
  point(0,.05,0,.84,.96,1);
  for(const [x,z] of edge)point(x,.05,z,1,1,1);
  for(let i=0;i<edge.length;i++){
    const next=(i+1)%edge.length;
    index.push(0,next+1,i+1);
    const start=positions.length/3;
    for(const k of [i,next]){
      const [x,z]=edge[k],size=1.03+.035*(k%3);
      point(x,.05,z,1,1,1);
      point(x*size,.017-.009*(k%3),z*size,.47,.86,1);
      point(x*.94,-.064,z*.94,.13,.32,.51);
    }
    for(let n=start;n<start+2;n++)index.push(n,n+3,n+1,n+1,n+3,n+4);
  }
  for(const [name,array,stride] of [['position',positions,3],['color',color,3],['uv',uv,2]])
    geo.setAttribute(name,new T.Float32BufferAttribute(array,stride));
  geo.setIndex(index);
  geo.computeVertexNormals();
  return geo;
}

// A single small texture, drawn once. Cracks start at actual chipped edges.
export function frostGlass(random){
  const cv=document.createElement('canvas');
  cv.width=cv.height=128;
  const g=cv.getContext('2d');
  g.translate(64,64);
  const pool=g.createLinearGradient(-43,-54,44,44);
  pool.addColorStop(0,'#acdfe9');
  pool.addColorStop(.34,'#5798b6');
  pool.addColorStop(.62,'#427a99');
  pool.addColorStop(1,'#91c8d8');
  g.fillStyle=pool;g.fillRect(-64,-64,128,128);
  g.beginPath();
  for(const [x,z] of edge)g.lineTo(112.64*x,112.64*z);
  g.closePath();g.lineJoin='round';
  for(const width of [23,12,7,3]){
    g.strokeStyle=width>7?'#9ae5f53c':'#e6ffff9e';
    g.lineWidth=width;g.stroke();
  }
  function crack(x,y,dx,dy,width){
    const k=.32+random()*.3,jitter=(random()-.5)*.23;
    const a=x+dx*k+dy*jitter,b=y+dy*k-dx*jitter;
    g.beginPath();g.moveTo(x,y);g.lineTo(a,b);g.lineTo(x+dx,y+dy);
    g.strokeStyle='#12385766';g.lineWidth=width*3.5;g.stroke();
    g.strokeStyle='#efffffda';g.lineWidth=width;g.stroke();
    if(width>.7)crack(a,b,.31*dx-.24*dy,.24*dx+.31*dy,width*.55);
  }
  for(const [i,x,y] of [[2,13,-10],[10,14,-11],[6,26,6],[12,-33,-26],[8,17,26],[4,32,-40]]){
    const a=edge[i][0]*115,b=edge[i][1]*115;
    crack(a,b,x-a,y-b,1.15);
  }
  for(let k=0;k<27;k++){
    const x=random()*100-50,y=random()*100-50;
    for(let i=0;i<6;i++){
      g.fillStyle=i?'#c5ffff72':'#f1ffffcf';g.beginPath();
      g.arc(x+6*random(),y+9*random(),i?.25+random()*.65:1.18,0,Math.PI*2);g.fill();
    }
  }
  const map=new T.CanvasTexture(cv);
  map.colorSpace=T.SRGBColorSpace;
  return map;
}
