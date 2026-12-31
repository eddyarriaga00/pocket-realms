import * as T from 'three';
import {stopRealm} from '../eclipse/charters.js';

// Regional cloth and a swept approach. All the shapes join the two existing
// batches. The design is visible beside the open doors and above a queue.
function houseColours(piece,realm){
  const iron=realm==='iron',tide=realm==='tide';
  const cloth=iron?'#8b3132':tide?'#fff1cd':'#254451';
  const trim=tide?'#214765':'#efc27a',hem=tide?'#c5a276':'#482728';
  for(const sign of [-1,1]){
    const x=sign*2.39;
    piece(x,2.56,1.69,.59,.053,.065,'#5a3326');
    piece(x,2.54,1.55,.068,.08,.32,'#4c2821');
    piece(x,1.93,1.7,.42,1.22,.043,cloth);
    for(const i of [-1,1]){
      piece(x+.18*i,1.93,1.73,.013,1.21,.014,trim);
      piece(x+i*.132,2.535,1.702,.046,.115,.07,hem);
    }
    for(const y of [1.39,1.46,2.42])piece(x,y,1.733,.38,.023,.016,trim);
    // Dain's bridge, Selwyn's two blue stitches and Orrel's lit window.
    if(iron){
      for(const dx of [-.086,.086])piece(x+dx,1.955,1.739,.041,.29,.02,trim);
      for(const y of [1.91,2.04])piece(x,y,1.752,.312,.032,.015,trim);
    }else if(tide){
      for(const dx of [-.062,.062])piece(x+dx,1.98,1.74,.05,.29,.02,trim,0,0,-.24);
    }else{
      piece(x,1.99,1.74,.188,.188,.024,trim,0,0,Math.PI/4);
      for(const dy of [-.148,.148])piece(x,1.99+dy,1.739,.126,.03,.015,trim);
    }
  }
}


// Timber beacons with different silhouettes. Two instanced batches per site,
// with the same geometry shared across every stop, including the lit panes.
export function coastLights() {
  const cube = new T.BoxGeometry(1,1,1);
  const stone = new T.MeshLambertMaterial(), glass = new T.MeshBasicMaterial({toneMapped:false});
  const group = new T.Group();
  function rebuild(sites,height,shops,regional=false) {
    for(const mesh of group.children) mesh.dispose();
    group.clear();
    for(const q of [...sites,...shops]) {
      const opaque=[],lit=[], h=3.6+q.id%3*.8;
      const ink='#182441',brass='#c8423a',wood='#753c48',ivory='#ffedcc', tint=q.tint||q.color;
      const tmp = new T.Object3D();
      function piece(x,y,z,w,d,l,c,rx=0,ry=0,rz=0,glow=false){
        tmp.position.set(x,y,z);tmp.scale.set(w,d,l);tmp.rotation.set(rx,ry,rz);
        tmp.updateMatrix();(glow?lit:opaque).push([tmp.matrix.clone(),new T.Color(c)]);
      }
      if(q.shop){
        /* A roadside house of the period: stone footing, plaster between dark posts, paper screens lit from inside,
           a deep tiled roof in stepped courses, a short curtain over the door and a swept earth yard. */
        const auto=q.shop==='smith',dark='#33262b',plaster='#efe4d2',tile=auto?'#2a3144':'#2f2b3d',paper='#ffe2c8',earth='#7d6a58';
        piece(0,.12,0,5.3,.24,3.3,'#6f6a78');
        piece(0,1.5,0,4.9,2.6,2.92,plaster);
        for(const x of [-2.46,-1.02,1.02,2.46])for(const z of [-1.47,1.47])piece(x,1.5,z,.15,2.6,.12,dark);
        for(const z of [-1.47,1.47])for(const y of [.32,2.74])piece(0,y,z,4.96,.14,.1,dark);
        for(const x of [-2.47,2.47])for(const y of [.32,1.3,2.74])piece(x,y,0,.1,.13,2.98,dark);
        piece(0,1.22,1.5,1.9,1.9,.07,dark);
        /* the two sliding leaves live in doorways.js */
        for(let i=-2;i<=2;i++)piece(i*.37,2.02,1.62,.34,.52,.03,i%2?tint:auto?'#2c3a5c':'#7f2f3a');
        piece(0,2.3,1.62,1.95,.07,.07,dark);
        for(const side of [-1,1]){
          piece(side*1.74,1.5,1.53,1.2,1.25,.05,paper,0,0,0,true);
          for(let i=0;i<5;i++)piece(side*1.74-.6+.3*i,1.5,1.57,.04,1.25,.03,dark);
          for(const y of [1.08,1.5,1.92])piece(side*1.74,y,1.57,1.24,.04,.03,dark);
          piece(side*2.9,.4,2.0,.34,.5,.34,'#8f8c98');piece(side*2.9,.72,2.0,.46,.12,.46,'#6f6a78');
          piece(side*2.9,.9,2.0,.26,.24,.26,paper,0,0,0,true);piece(side*2.9,1.08,2.0,.5,.1,.5,'#6f6a78');
        }
        piece(0,.36,1.98,5.2,.1,.86,'#8a5a48');
        for(let i=-3;i<=3;i++)piece(i*.8,.17,2.3,.12,.34,.12,dark);
        /* the roof: a wide eave, then four narrowing courses and a ridge with raised ends */
        piece(0,2.93,.25,6.3,.12,4.7,tile);piece(0,2.86,.25,6.36,.05,4.76,dark);
        [[5.7,4.0,.2],[4.9,3.2,.24],[4.0,2.3,.24],[3.3,1.3,.2]].forEach(([w,d,t],i)=>piece(0,3.09+i*.23,.1,w,t,d,i%2?'#3a3650':tile));
        piece(0,4.0,.1,3.6,.14,.34,dark);
        for(const side of [-1,1]){piece(side*1.8,4.1,.1,.22,.3,.4,dark);
          for(const z of [-2.0,2.5])piece(side*3.05,3.02,z,.42,.12,.42,tile,0,0,side*.5);}
        piece(1.45,2.18,2.1,.05,.5,.05,dark);piece(1.45,1.8,2.1,.3,.44,.3,'#ffc9b0',0,0,0,true);
        piece(1.45,2.04,2.1,.34,.05,.34,dark);piece(1.45,1.56,2.1,.34,.05,.34,dark);
        if(auto){piece(-1.9,.62,2.55,.7,.56,.5,'#55525e');piece(-1.9,.98,2.55,.5,.16,.34,'#ff7a5a',0,0,0,true);piece(-1.05,.5,2.7,.3,.34,.3,'#2a2a33');piece(-1.05,.72,2.7,.5,.12,.22,'#3b3b46');}
        else{piece(-1.6,.62,2.1,1.5,.08,.5,'#8a5a48');piece(-2.2,.5,2.1,.08,.26,.4,dark);piece(-1.0,.5,2.1,.08,.26,.4,dark);piece(-1.6,.72,2.1,.4,.1,.4,tint);}
        // Occupations are legible from the road. Use the existing two
        // batches and keep every prop on the raised counter or rear wall.
        const iron='#413843',linen='#d8c49d',clay='#a25c40';
        if(q.id===5){
          for(const x of [-2.12,-1.54,-1.08]){
            piece(x,.86,2.12,.19,.36,.19,'#ffb560',0,0,0,true);
            for(const y of [.7,1.06])piece(x,y,2.12,.25,.06,.25,iron);
            for(const side of [-1,1])piece(x+.1*side,.87,2.22,.028,.34,.026,iron);
            piece(x,1.14,2.12,.09,.11,.05,brass);
          }
        }else if(q.id===2){
          for(let i=0;i<4;i++)piece(-1.6,.715+i*.095,2.12,1.26-i*.08,.085,.36,i%2?'#bf8550':'#936539',0,.08*i);
          for(const x of [-1.96,-1.25])piece(x,.89,2.12,.065,.41,.4,iron);
          // The same mountain prints drying over the counter inside.
          for(const x of [-.48,0,.48]){
            piece(x,2.405,1.58,.37,.48,.04,linen);
            piece(x+.072,2.49,1.61,.082,.082,.018,brass,0,0,.785);
            piece(x-.025,2.37,1.614,.144,.144,.018,ink,0,0,.785);
            piece(x+.08,2.348,1.626,.091,.091,.018,tile,0,0,.785);
          }
        }else if(q.id===4){
          // Scuffed boards on the side where travelers rest their boots.
          // Outer face at z 1.62, clear of the sliding door and its track.
          for(let i=0;i<3;i++)piece(1.74,.49+i*.15,1.54,1.29,.146,.16,i===1?'#764a38':'#684132');
          piece(1.74,.88,1.55,1.33,.045,.18,dark);
          for(const x of [1.16,2.32])for(const y of [.5,.79])piece(x,y,1.625,.026,.026,.016,iron);
          // A dormer makes the guest loft legible from the approach.
          piece(0,3.55,1.51,2.54,1.14,1.46,dark);
          piece(0,3.54,2.25,2.31,.82,.045,'#f8c26a',0,0,0,true);
          for(let i=-4;i<=4;i++)piece(i*.256,3.55,2.28,i%4?.038:.088,.87,.042,wood);
          for(const y of [3.11,3.46,3.96])piece(0,y,2.31,2.48,.06,.08,dark);
          for(let i=0;i<3;i++)piece(0,4.135+i*.13,1.48,3.12-i*.7,.144,2-i*.24,i%2?'#443e50':tile);
          for(let i=0;i<3;i++){
            const y=.76+.18*i;
            piece(-1.66,y,2.08,1.1,.17,.42,i%2?linen:'#8a3543');
            for(const x of [-1.98,-1.34])piece(x,y,2.08,.07,.18,.44,wood);
          }
        }else if(q.id===6||q.id===7){
          for(const x of [-2.04,-1.2]){
            piece(x,.78,2.14,.41,.18,.36,clay);
            piece(x,.89,2.14,.46,.065,.4,dark);
            piece(x,.93,2.14,.39,.035,.34,q.id===6?'#efa94e':'#7aaaba');
            if(q.id===6)piece(x+.09,1.09,2.14,.035,.42,.035,wood,0,0,-.42);
            else piece(x,1,2.14,.27,.09,.11,'#aabbbf',0,.48);
          }
        }else if(q.id===3){
          for(const x of [-2.2,-1.75,-1.3]){
            piece(x,1.66,1.65,.055,.66,.08,'#885535');
            piece(x,1.97,1.65,.32,.16,.16,iron);
          }
        }
        if(regional&&stopRealm(q.id))houseColours(piece,stopRealm(q.id));
        /* a swept yard with a line of stepping stones to the road */
        piece(0,.014,4.3,5.4,.05,4.6,earth);
        for(let i=0;i<5;i++)piece((i%2?.16:-.16),.05,2.8+i*.82,.66,.05,.56,'#96929e',0,i*.4);
      }else{
      // Stone steps, the planked deck, an open lattice and its copper collar.
      for(let j=0;j<3;j++) piece(0,.09+j*.18,0,3.2-.33*j,.18,3.2-.33*j,j===2?ink:'#64627e');
      for(let j=-4;j<=4;j++)piece(j*.25,.59,0,.237,.08,2.25,j%2?wood:'#9c5c4a');
      for(const a of [-1,1])for(const b of [-1,1]){
        piece(a*.68,h/2+.25,b*.68,.18,h-.4,.18,wood);
        piece(a*.68,.92,b*.68,.24,.55,.24,brass);
        piece(a*.68,h-.25,b*.68,.26,.16,.26,tint);
        piece(a*.68,h+.69,b*.68,.085,1.32,.085,ink);
      }
      for(const side of [-1,1]){
        const rise=h-1.45,angle=Math.atan2(1.3,rise);
        piece(0,h/2+.36,side*.68,.105,Math.hypot(1.3,rise),.095,ink,0,0,side*angle);
        piece(side*.68,h/2+.36,0,.095,Math.hypot(1.3,rise),.105,ink,side*angle);
        piece(side*1.18,1.28,0,.1,1.45,.1,ink);
        piece(side*1.18,1.68,0,.12,.5,.14,tint,0,0,0,true);
      }
      piece(0,h,0,2.05,.18,2.05,ink);
      piece(0,h+.13,0,1.85,.1,1.85,brass);
      piece(0,h+.7,0,1.22,1.02,1.22,tint,0,0,0,true);
      piece(0,h+.68,0,1.45,.06,1.45,ink);
      for(let j=0;j<5;j++){
        const w=2.4-j*.44;
        piece(0,h+1.34+j*.16,0,w,.17,w,j===0?brass:j%2?ink:wood,0,q.id%2*Math.PI/4);
      }
      piece(0,h+2.42,0,.06,.85,.06,brass);
      piece(0,h+2.92,0,.28,.28,.28,tint,.6,.3,.7,true);
      // The eight trail codes are also etched into the hanging flag.
      piece(-.93,h-.62,0,.44,1.05,.04,tint);
      for(let i=0;i<4;i++)if((q.id+1)&(1<<i))piece(-.93,h-.31-i*.2,0,.28,.075,.055,ivory);
      }
      for(const [pieces,mat] of [[opaque,stone],[lit,glass]]){
        const mesh=new T.InstancedMesh(cube,mat,pieces.length);
        pieces.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,c)});
        const x=q.shop?q.x/16:q.tx,z=q.shop?q.y/16:q.ty;
        mesh.position.set(x,height(x,z),z);
        mesh.receiveShadow=mat===stone;
        group.add(mesh);
      }
    }
  }
  return {group,rebuild};
}
