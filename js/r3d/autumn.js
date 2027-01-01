import * as T from 'three';
import {gripFrame,holdAt,followArms} from './pose.js';
import {palmWorld} from './grip.js';
import {workshop} from './handcraft.js';
import {schoolProp} from './school.js';

const stride=1.28;
// Survey down the lane, away from the well. The brass collars are four
// short paces apart. Bake the stakes, ties and sag into one static mesh.
function stakes(){
  const {place,rod,finish}=workshop();
  for(let i=0;i<=7;i++){
    const z=-stride*i,brass=0xf8bd57;
    rod([0,-.18,z],[0,.76,z],.059,0x70311f,.038,8);
    rod([0,.56,z],[0,.67,z],.051,i===0||i===7?0xf44231:0x169fbc);
    rod([0,.71,z],[0,.75,z],.055,brass);
    place(new T.OctahedronGeometry(.075),brass,0,.8,z);
    if(i<7){
      rod([0,.61,z],[0,.52,z-stride/2],.015,0xf9db9a);
      rod([0,.52,z-stride/2],[0,.61,z-stride],.015,0xf9db9a);
      place(new T.OctahedronGeometry(.049),0x19aeda,0,.52,z-stride/2);
    }
  }
  return finish('Eight ward posts');
}

function paper(){
  const c=document.createElement('canvas');
  c.width=512;c.height=320;
  const ctx=c.getContext('2d'),map=new T.CanvasTexture(c);
  map.colorSpace=T.SRGBColorSpace;
  const mesh=new T.Mesh(new T.PlaneGeometry(.437,.273).rotateX(-Math.PI/2),new T.MeshBasicMaterial({map,toneMapped:false}));
  mesh.name='Arlen paper';
  let last,owner,mark,answer;
  mesh.write=(s,name)=>{
    if(last===s.beat&&owner===name&&mark===s.grade&&answer===s.answer)return;
    last=s.beat;owner=name;mark=s.grade;answer=s.answer;
    const letter=last==='invite',report=last==='report',handedIn=last==='marks';
    const red='#88362b',ink='#36201c',gold='#a66a38',blue='#29556a';
    ctx.fillStyle='#ebd1a1';ctx.fillRect(0,0,512,320);
    ctx.strokeStyle=gold;ctx.lineWidth=3;
    ctx.strokeRect(10,10,492,300);ctx.strokeRect(16,16,480,288);
    ctx.textAlign='center';
    function text(str,x,y,size,color=ink,width=400){
      ctx.fillStyle=color;ctx.font='bold '+size+'px Georgia,serif';ctx.fillText(str,x,y,width);
    }
    function dot(x,y,r,color){
      ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,r,0,2*Math.PI);ctx.fill();
    }
    text(letter?'A E T H E R I S':report?'ARLEN   ✦   FIRST PLACE':'ARLEN   ✦   WARD SURVEY',256,60,31,red);
    ctx.fillStyle=gold;ctx.fillRect(49,74,414,2);
    text(name,256,115,36,ink,336);
    if(letter){
      text('Scholarship examination',256,161,33);
      text('Spring  ✦  One place',256,205,30,blue);
      dot(256,257,38,red);dot(256,257,30,'#ac412a');text('✦',256,270,37,'#ffdb83');
    }else if(report){
      ['Maths','History','Wards'].forEach((label,i)=>{
        text(label,110+146*i,161,30,blue);
        text([s.math,98,99][i],110+146*i,210,45);
      });
      text('School mark   '+s.grade+' / 100',256,272,34,red);
    }else{
      ctx.fillStyle=blue;ctx.fillRect(60,174,392,4);
      for(let i=0;i<8;i++){
        const x=60+i*56;
        dot(x,176,10,i===7||!i?red:blue);
        if(i<7)text('4',x+28,163,23);
      }
      if(!handedIn&&answer==='seven'){
        dot(60,176,22,ink);dot(60,176,19,'#ebd1a1');
        for(const x of [53,67]){
          dot(x,171,3,ink);ctx.fillStyle=ink;ctx.fillRect(x-3,199,10,7);
        }
        ctx.fillRect(53,184,14,2);
      }
      if(answer==='seven'||answer==='rope'){
        text('32',88,247,31,red);ctx.fillRect(60,234,56,4);
      }
      text('7 × 4 = 28',256,248,42);
      if(!handedIn&&answer==='rope')text('I held the string.  Leo',256,287,25,blue);
      else text('Amelia',375,287,25,blue);
    }
    map.needsUpdate=true;
  };
  return mesh;
}

export function makeAutumn(parent,person,{Amelia,Leo,Lily},ground,TS){
  const group=new T.Group(),field=new T.Group(),desk=new T.Group();
  group.name='Autumn survey';parent.add(group);group.add(field,desk);
  const aim=new T.Vector3(),pole=new T.Vector3(),a=new T.Vector3(),b=new T.Vector3(),dir=new T.Vector3();
  const axis=new T.Vector3(0,1,0),left=gripFrame(.85,-.54,0,0,0,-1),right=gripFrame(-.85,-.54,0,0,0,-1);
  const open=gripFrame(1,-.16,0,0,1,0),over=gripFrame(-1,-.28,0,0,-1,0);
  let row,thread,bead,page;
  function ribbon(){
    const {rod,place,finish}=workshop();
    rod([0,-.5,0],[0,.5,0],.016,0xe65b39);
    for(let i=1;i<7;i++)place(new T.OctahedronGeometry(.028),0xffd96a,0,i/7-.5,0);
    return finish('Seven lengths');
  }
  function hand(ch,hero,u,h,v,w,curl){
    pole.set(hero?-.46:.46,-1,.84);
    holdAt(ch,hero?'R':'L',aim.set(u,h,v).add(group.position),hero?left:right,pole,w,curl);
  }
  group.play=(s,P,pl,dt)=>{
    const {x,z,beat,reach,draw,lift,leo}=s,y=ground(x*TS,z*TS);
    group.position.set(x,y,z);group.visible=true;
    field.visible=s.field;desk.visible=!s.field;
    const invite=beat==='invite',peer=leo?Leo:invite||beat==='report'?Lily:Amelia;
    const offset=s.field?.472:invite?.216:.412,front=s.field?.26:invite?.419:.034;
    const meet=invite?reach:s.field?1-.58*draw+.51*lift:lift;
    const me=person(P,pl,(x-offset)*TS,(z+front)*TS,1.57,dt,{
      always:true,still:true,snap:40,unarmedScene:true,weapon:'fist',pitch:.124-.083*meet,
      look:aim.set(x+.41*meet,y+.75+(leo||invite?.13:.33)*meet,z+front)});
    const friend=person(peer,peer.look,(x+offset)*TS,(z+front)*TS,-1.57,dt,{
      always:true,still:true,snap:40,height:peer.height,talk:s.talk,pitch:.116-.107*meet,
      look:aim.set(x-.4*meet,y+.72+.38*meet,z+front)});
    const follow=()=>{followArms(me.ch,dt,s.still);followArms(friend.ch,dt,s.still)};
    if(s.field){
      if(!row){
        row=stakes();thread=ribbon();
        bead=new T.Mesh(new T.OctahedronGeometry(.086),new T.MeshBasicMaterial({color:0xffda62}));
        bead.name='Counting knot';field.add(row,thread,bead);
      }
      const count=beat==='seven'||beat==='exact';
      bead.visible=count;
      if(count){
        // Linger at each gap as Leo counts. The direct route follows
        // Amelia's single pull all the way to the far post.
        const u=7*draw;
        const n=beat==='seven'?u+Math.sin(2*Math.PI*u)/(2*Math.PI):u;
        bead.position.set(0,.61-.18*Math.abs(n-Math.round(n)),-stride*n);
      }
      const pull=beat==='rope'||beat==='exact'?draw:beat==='long'?.71*(1-reach):0;
      hand(me.ch,true,-.125-.14*pull,.747+.043*reach,.353,1,.66);
      hand(friend.ch,false,.131+.126*pull,leo?.635+.052*reach:.802+.03*reach,.352,1,.66);
      follow();
      // Solve the ends from the palms, including Leo's shorter reach.
      palmWorld(me.ch.bones['DEF-handR'],a).sub(group.position);
      palmWorld(friend.ch.bones['DEF-handL'],b).sub(group.position);
      thread.position.lerpVectors(a,b,.5);
      thread.scale.y=dir.subVectors(b,a).length();
      thread.quaternion.setFromUnitVectors(axis,dir.normalize());
    }else{
      if(!page){
        const cover=schoolProp('slate');cover.position.y=.7;
        page=paper();desk.add(schoolProp('stand'),cover,page);
      }
      const v=invite?.01:-.024+.038*reach;
      page.position.set(0,.75,v);page.write(s,P.name||'Traveler');
      if(invite){
        const h=.628-.037*lift;
        holdAt(me.ch,'R',aim.set(x,y+h,z+front+.125),open,pole.set(-.5,-1,1),reach,.13);
        holdAt(friend.ch,'L',aim.set(x+.007,y+h+.047,z+front+.125),over,pole.set(.5,-1,1),draw,.29);
      }else{
        hand(me.ch,true,-.185,.782,v+.109,reach,.13);
        const point=beat==='register'&&s.answer==='exact'?draw:0;
        hand(friend.ch,false,.179-.018*draw,beat==='report'?.751:.789,v+.096-.08*point,reach,.17);
      }
      follow();
    }
    return me;
  };
  return group;
}
