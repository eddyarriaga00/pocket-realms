// The three tables share one room-owned diffuse map. Wear is registered in
// table coordinates, so the marks stay behind when a prop is picked up.
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

const width=384, height=192;

function surface(c,{id,w,d},row){
  const offset=row*height;
  c.save();
  c.translate(0,offset);
  c.beginPath();c.rect(0,0,width,height);c.clip();
  const line=(a,b,x,y,tone,size=1)=>{
    c.strokeStyle=tone;c.lineWidth=size;c.beginPath();c.moveTo(a,b);c.lineTo(x,y);c.stroke();
  };
  const oval=(x,y,r,s,tone,angle=0)=>{
    c.fillStyle=tone;c.beginPath();c.ellipse(x,y,r,s,angle,0,2*Math.PI);c.fill();
  };
  for(let j=0;j<3;j++){
    const y=j*64,knot=56+(row*117+j*161)%265;
    c.fillStyle=['#ae7049','#965838','#b07248'][(j+row)%3];c.fillRect(0,y,width,64);
    for(let i=0;i<35;i++){
      const v=2+i*1.75+.53*Math.sin(i*17+row),drift=Math.sin(i*3.1+j)*.6;
      c.beginPath();
      for(let u=0;u<=width;u+=8){
        const t=(u-knot)/28;
        const bend=(v-31)*.68*Math.exp(-t*t-((v-31)**2)/165);
        c.lineTo(u,y+v+bend+Math.sin(u*.032+j+v*.08)*(1+drift));
      }
      c.lineWidth=i%5?.72:1.2;
      c.strokeStyle=i%3?'#421a1727':'#ffe5a91f';c.stroke();
    }
    for(let i=0;i<94;i++){
      const x=(i*137.67+j*112)%width,v=y+((i*i*17.629+row*14)%60)+2;
      line(x,v,x+1+(i%7),v+.22,i%3?'#421a1724':'#fff1c01f',.7);
    }
    oval(knot,y+31,8,3.1,'#72351d88');oval(knot-1,y+30,4,1.6,'#46201a88');
    // Rubbed arrises and the dark sliver between boards.
    line(0,y+1,width,y+1,'#341517c9',2);
    line(0,y+3,width,y+3,'#ffd89475',1.6);
    line(0,y+63,width,y+63,'#4619169c',2);
    for(const x of [15,369]){
      oval(x,y+32,4,4,'#f2bc7688');oval(x,y+31,4,4,'#4c251f');
      oval(x,y+31,2.7,2.7,'#905032');line(x-2,y+32,x+2,y+30,'#542019');
    }
  }
  // Work in world units for contact, drips and tool marks.
  c.translate(width/2,height/2);c.scale(width/w,height/d);
  function stain(x,z,r,depth){
    c.save();c.translate(x,z);c.scale(r,depth);
    const fade=c.createRadialGradient(0,0,0,0,0,1);
    fade.addColorStop(0,'#271019ad');fade.addColorStop(.68,'#30131965');fade.addColorStop(1,'#37151a00');
    oval(0,0,1,1,fade);c.restore();
  }
  const cx=-w*.35,cz=-d*.24;
  stain(cx,cz,.18,.16);
  for(let i=0;i<7;i++){
    const x=cx+.114*Math.cos(i*2.22),z=cz+.108*Math.sin(i*2.22);
    oval(x,z,.017+i*.002,.023,'#ecc888aa',i);
  }
  if(id==='study'){
    stain(0,0,.74,.49);stain(.79,0,.19,.17);
    // A left-handed quill has caught the lip of the inkwell.
    for(let i=1;i<=6;i++)oval(.72-i*.031,.097+i*.03,.019/i+.003,.014,'#281e2ad9',i);
    line(.645,.168,.573,.247,'#2418269a',.006);
    stain(1.135,.276,.31,.28);
  }else if(id==='brew'){
    stain(0,.206,.29,.28);stain(-.65,.29,.43,.21);
    for(let j=0;j<6;j++)stain(-.51+j*.284,-.148,.146,.14);
    for(let i=0;i<12;i++){
      const x=.24+.13*Math.cos(i*2.4),z=.245+.022*i;
      oval(x,z,.013+i*.0009,.009,'#782129b8',i);
    }
  }
  // Fine paired knife scores at the working edge.
  for(let i=0;i<8;i++){
    const x=w*(id==='study'?-.31:.27)+.14*Math.sin(4*i),z=.29*d+.061*Math.cos(i);
    const end=x-.04+.067*Math.cos(i*2),tip=z+.05+.053*Math.sin(i);
    line(x,z,end,tip,'#51221c91',.009);line(x+.009,z,end+.009,tip,'#ffdb964f',.006);
  }
  c.restore();
}

export function worktables(tables,canvasTex){
  const map=canvasTex(width,height*tables.length,c=>tables.forEach((t,row)=>surface(c,t,row)));
  const boards=[];
  tables.forEach(({x,z,w,d,h},row)=>{
    for(let j=0;j<3;j++){
      const board=new T.BoxGeometry(w,.11,d/3-.013);
      const {uv,normal}=board.attributes;
      for(let i=0;i<uv.count;i++){
        // Side and underside take a strip of clean grain from the edge.
        const top=normal.getY(i)>0;
        const px=top?uv.getX(i):.06+.88*uv.getX(i);
        const py=top?1+(1-uv.getY(i))*62:6+(1-uv.getY(i))*10;
        uv.setXY(i,px,1-(row*height+j*64+py)/(height*tables.length));
      }
      boards.push(board.translate(x,h-.055,z+(j-1)*d/3));
    }
  });
  const table=new T.Mesh(mergeGeometries(boards),new T.MeshLambertMaterial({map}));
  table.name='Keeper’s worktops';table.receiveShadow=true;
  return table;
}
