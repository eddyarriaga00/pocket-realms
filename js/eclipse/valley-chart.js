// Southern extension of the keeper's survey. The same world coordinates
// drive the painted road, compass and the walk back up from the meadow.
import {ford,bend} from './ford.js';
import {PATH} from './hunt.js';

export const valley=[430,195,451,264];
export const roadSites=[['bridge',ford.x,ford.z],['mile',439.45,229.5],['meadow',437,250]];
const labels={
  cottage:[0,31],still:[0,89],loom:[0,147],beacon:[0,205],resin:[0,266],meadow:[0,380],
  post:[1,73],spring:[1,131],oath:[1,189],chimes:[1,247],bridge:[1,311],mile:[1,380]
};
export function roadLabel(id){
  if(!labels[id])return;
  const [side,y]=labels[id];
  return [side?302:58,y];
}
export function roadChart(c,X,Y,broken,rand,path,box,roof){
  const line=(col,w,coords)=>path(col,w,...coords.flatMap(([x,z])=>[X(x),Y(z)]));
  // Clearings at the hearth, on the ridge and in the long grass.
  const base=c.createLinearGradient(0,0,0,450);
  base.addColorStop(0,'#233d3b');base.addColorStop(.54,'#173435');base.addColorStop(1,'#425437');
  c.fillStyle=base;c.fillRect(0,0,360,450);
  for(const [x,z,r] of [[440,206,62],[440,237,38],[438,251,88]]){
    const glow=c.createRadialGradient(X(x),Y(z),1,X(x),Y(z),r);
    glow.addColorStop(0,'#b5ac5e88');glow.addColorStop(1,'#84984b00');
    c.fillStyle=glow;c.fillRect(X(x)-r,Y(z)-r,2*r,2*r);
  }
  // Work down the hillside so the foreground crowns overlap the far row.
  for(let v=-10;v<470;v+=7){
    for(let i=0;i<38;i++){
      const u=rand()*360,y=v+rand()*7,r=3+rand()*5;
      if(Math.abs(u-180)<(v>Y(242)?44:23)+10*Math.sin(y*.13)+rand()*9)continue;
      path('#102428',0,u-r,y,u,y-2.55*r,u+r,y);
      path(i%3?'#285451':'#417261',0,u-r*.93,y-2,u,y-2.55*r,u+.38*r,y-4);
      path('#97a17766',.7,u-r*.6,y-r,u,y-2.55*r);
    }
  }
  for(let i=0;i<150;i++){
    const u=X(437)+rand()*86-43,v=Y(250)+rand()*88-44;
    box(u,v,1.3,1.3,i%5?'#a7ba7499':'#ffcf91');
  }
  const way=[[440.5,201],[440.5,216.5],[440.5,227],...PATH.slice().reverse()];
  c.lineJoin='round';
  for(const [w,col] of [[14,'#2b302b'],[12,'#bf975c'],[9,'#947046'],[2,'#e0bd7880']])line(col,w,way);
  const river=[];
  for(let i=-31;i<=31;i++)river.push([ford.x+i,ford.z+bend(i)]);
  for(const [w,col] of [[29,'#18282b'],[26,'#77b6a6'],[23,'#235a69'],[17,'#1d4557']])line(col,w,river);
  for(let i=0;i<85;i++){
    const j=Math.floor(rand()*60)-30;
    box(X(ford.x+j),Y(ford.z+bend(j))+rand()*16-8,rand()*7+1,.8,'#a5d4c480');
  }
  const u=X(ford.x),v=Y(ford.z);
  for(let i=-4;i<=4;i++){
    const y=v+i*3.7;
    if(broken&&Math.abs(i)<3){
      const a=u+Math.sin(i*3)*1.4;
      path('#c5cebb',0,a-6,y,a-3,y-1.6,a+4,y-1.5,a+6,y+1,a-4,y+1.4);
    }else{
      box(u-9,y-1.9,18,4,'#25191a');box(u-8,y-1.4,16,3,'#d09c63');
    }
  }
  for(const side of [-1,1]){
    for(const sign of [-1,1])box(u+side*8-1,v+sign*11-1,3,3,'#f4cd84');
    const x=u+side*10,h=Y(216.5);
    box(x,h-11,1,12,'#f2c985');
    path('#b83b34',0,x,h-11,x+side*9,h-9,x,h-4);
  }
  roof(X(440.5),Y(199.5),31,23,'#9c5340');
  box(X(440.5)-4,Y(199.5)+1,8,7,'#ffd388');
}
