import {sunrise,sunset} from '../eclipse/calendar.js';
import {windowView} from './window-views.js';
import {worktables} from './worktables.js';
import {workshop,paintGrain,CLOTH} from './joinery.js';
import {breakingRoom} from './house-fall.js';
import {laundryProp,supperCloth,sharedDesk} from './handcraft.js';
import {ledge} from './sill-farewell.js';
import {sealWindow} from './seal-vigil.js';
import {makeSupper} from './shelter.js';
import {bindKeepsakes,winterTable} from './cottage-keepsakes.js';
import {replyGap} from '../eclipse/thread.js';
import {hallStation} from '../eclipse/first-class.js';
import {MeshoptDecoder} from '../vendor/addons/libs/meshopt_decoder.module.js';
import {palmWorld} from './grip.js';
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';

// Optional detail only. The bowls, quest items and table remain playable
// if the kit is offline. A request can outlive a short room visit.
function keeperKit(g,kit,x,y,z,fit){
  const url=new URL('../../models/eclipse/keeper-'+kit+'.glb',import.meta.url);
  new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).load(url.href,({scene})=>{
    scene.traverse(o=>{
      if(!o.isMesh)return;
      if(g.userData.disposed)o.geometry.dispose();
      o.material.dispose();
      // All four kits are vertex-painted. The room disposes shared resources
      // once, even for pieces parented to a moving hand or bowl.
      if(!g.userData.disposed)o.material=g.userData.keeperPaint??=new T.MeshLambertMaterial({vertexColors:true});
    });
    if(g.userData.disposed)return;
    if(kit==='supper')g.userData.dressTable?.(scene);
    fit?.(scene);
    scene.name='Keeper '+kit;
    scene.position.set(x,y,z);
    g.add(scene);
  },undefined,()=>{ /* existing place settings are the offline fallback */ });
}


// Room-local instancing keeps the cost of a whole bookcase independent
// of its book count. buildRoom owns and releases every batch and canvas.
export function furnishChapter(L,g,shapes,canvasTex,glows,spin){
  g.name=L.chapter;
  const oak=0x673626,edge=0x341d22,honey=0xac6941,brass=0xf6b75b,ivory=0xffe4b2;
  const cottage=L.chapter==='keeperHome',bronze=0xb5743c;
  const school=L.chapter==='starHall',clinic=L.chapter==='herbHall',wash=L.chapter==='washHome';
  const accent=L.acc,inks=[0x326978,0x944055,0xb77839,0x4e436f,0x365244];
  const wood=[],round=[],lit=[],shade=[],beds=[];
  const spareWood=[],spareRound=[];
  const spoonWood=[],spoonRound=[];
  // Shaped furniture for the whole room, baked into one mesh.
  const work=workshop();
  // Keep the coarse props in two independent batches until every replacement
  // is present. Never remove furniture from rooms sharing the same recipes.
  function fallbackRange(){
    const i=wood.length,j=round.length;
    return ()=>{
      if(!cottage)return;
      spareWood.push(...wood.splice(i));
      spareRound.push(...round.splice(j));
    };
  }
  const box=(x,y,z,w,h,d,c,a=0)=>wood.push([x,y,z,w,h,d,c,a]);
  const rod=(x,y,z,r,h,c)=>round.push([x,y,z,r,h,r,c]);
  const glow=(x,y,z,w,h,d,c,a=0)=>lit.push([x,y,z,w,h,d,c,a]);
  const shadow=(x,z,w,d)=>shade.push([x,.027,z,w,1,d,0xffffff]);
  function batch(items,geo,mat){
    if(!items.length)return;
    const mesh=new T.InstancedMesh(geo,mat,items.length);
    const temp=new T.Object3D(),color=new T.Color();
    items.forEach(([x,y,z,w,h,d,c,a=0,yaw=0],i)=>{
      temp.position.set(x,y,z);temp.scale.set(w,h,d);temp.rotation.set(0,yaw,a);
      temp.updateMatrix();mesh.setMatrixAt(i,temp.matrix);mesh.setColorAt(i,color.set(c));
    });
    mesh.receiveShadow=true;g.add(mesh);return mesh;
  }
  // Give each place setting its own pivot. A late download can replace
  // the clay without resetting a swap or leaving the garnish on the table.
  function setSupper(x,h,z){
    rod(x,h+.014,z,.455,.028,edge);
    const board=new T.Group();
    board.name='Ash turntable';board.position.set(x,h,z);g.add(board);
    const base=batch([[0,.057,0,.738,.064,.738,oak],[0,.066,0,.742,.017,.742,brass],
      [0,.126,0,.064,.077,.064,brass],
      ...[-1,1].flatMap(s=>[[s*.327,.169,s*.432,.079,.16,.079,honey],
        [s*.327,.25,s*.432,.068,.007,.068,edge],[-s*.327,.107,s*.432,.058,.027,.058,brass]])
    ],shapes.cylinder(1,1,1,32),new T.MeshLambertMaterial());
    board.add(base);
    const dishes=[];
    for(const side of [-1,1]){
      const holder=new T.Group(),mended=side<0;
      holder.name=mended?'Cracked bowl':'Good bowl';board.add(holder);
      holder.position.set(0,.089,side*.49);
      const clay=batch([
        [0,.041,0,.155,.082,.155,0x366375],
        [0,.107,0,.223,.067,.223,mended?0xb35e37:0x217a91],
        [0,.139,0,.227,.013,.227,ivory],
        [0,.146,0,.201,.006,.201,0xb4541e]
      ],shapes.cylinder(1,1,1,16),new T.MeshLambertMaterial());
      holder.add(clay);
      if(mended)clay.add(batch([
        [.215,.149,0,.036,.011,.018,edge],
        [.223,.11,0,.015,.074,.015,edge]
      ],shapes.box(1,1,1),new T.MeshLambertMaterial()));
      const peel=batch([0,1,2].map(i=>[(i-1)*.08,.159,.057*Math.cos(i*3),.061,.013,.032,0xffab22,0,i]),
        shapes.box(1,1,1),new T.MeshLambertMaterial());
      peel.name='peel';holder.add(peel);
      dishes.push({holder,clay,side,peel,asset:mended?'Mended':'Whole'});
    }
    g.userData.dressTable=scene=>{
      const top=scene.getObjectByName('ServingBoard');
      if(top){board.add(top);base.visible=false}
      for(const dish of dishes){
        const model=scene.getObjectByName(dish.asset);
        if(model){dish.holder.add(model);dish.clay.visible=false}
      }
    };
    let phase=L.house?.mem.goodBowl?1:0;
    g.userData.bowlTick=(dt,mem,gentle)=>{
      const target=mem.goodBowl?1:0;
      phase=gentle||!target?target:Math.min(1,phase+dt/.62);
      const u=phase*phase*(3-2*phase);
      board.rotation.y=Math.PI*u;
      for(const {holder,side,peel} of dishes){
        // Once the board stops, turn the mended lip away from the child.
        holder.rotation.y=-.64-(side<0?1.14*T.MathUtils.smoothstep(phase,.78,1):0);
        peel.visible=mem.peel===3;
      }
    };
    g.userData.bowlTick(0,L.house?.mem||{},true);
  }
  // The trivet sits on the east end of the supper bench, between the
  // pitcher and fruit. One rigid spoon pivots inside the broth.
  function cookpot(x,y,z){
    box(x-.04,y-.028,z,.62,.073,.62,oak);
    rod(x,y+.019,z,.233,.038,bronze);
    rod(x,y+.101,z,.216,.156,0x382a29);
    rod(x,y+.18,z,.233,.034,0x885732);
    rod(x,y+.199,z,.203,.009,0xa14816);
    for(const side of [-1,1]){
      box(x,y+.14,z+side*.237,.105,.035,.085,bronze);
      for(let i=0;i<3;i++){
        const a=i*2.4+side;
        box(x+.166*Math.cos(a),y+.205,z+.166*Math.sin(a),.045,.016,.032,
          side<0?0xf8b342:0x71843a,a);
      }
    }
    const spoon=batch([
      [0,.196,0,.027,.386,.028,0xbd773c],
      [0,.368,0,.038,.095,.038,0x784127],
      [0,.337,0,.04,.014,.04,brass],
      [0,.404,0,.04,.011,.04,brass],
      [0,0,0,.087,.038,.078,0x88421c],
      [0,.009,0,.066,.026,.06,0xda8127]
    ],shapes.cylinder(1,1,1,10),new T.MeshLambertMaterial());
    spoon.name='Rowan ladle';
    const bowl=new T.Vector3(x,y+.194,z),hand=new T.Vector3(),axis=new T.Vector3(0,1,0);
    const direction=new T.Vector3(),rest=new T.Vector3(.135,.24,.061);
    g.userData.broth=bowl;
    let mix=0,phase=0;
    spoon.position.copy(bowl);
    spoon.quaternion.setFromUnitVectors(axis,direction.copy(rest).normalize());
    g.userData.stirTick=(dt,ch,gentle)=>{
      const using=ch?.task==='ladle'&&ch.workBlend>.8;
      if(using){
        palmWorld(ch.bones['DEF-handR'],hand).sub(g.position);
        phase=gentle?0:ch.workTime*3;
      }
      const held=using&&hand.distanceToSquared(bowl)<.162&&hand.y>bowl.y+.05;
      mix=T.MathUtils.clamp(mix+(held?1:-1)*dt*7,0,1);
      spoon.position.copy(bowl);
      spoon.position.x+=mix*.074*Math.cos(phase);
      spoon.position.z+=mix*.074*Math.sin(phase);
      direction.subVectors(hand,spoon.position).lerp(rest,1-mix);
      spoon.quaternion.setFromUnitVectors(axis,direction.normalize());
      spoon.userData.held=mix===1;
    };
  }
  const candleStarts=[],tapers=[];
  function candle(x,y,z){
    candleStarts.push(lit.length);tapers.push({wax:round.length,fire:lit.length,y});
    rod(x,y+.024,z,.105,.048,brass);rod(x,y+.149,z,.056,.226,ivory);
    // Rolled brass lip, wick and cooled wax running down one side.
    rod(x,y+.047,z,.108,.014,bronze);
    rod(x,y+.267,z,.008,.036,edge);
    for(const [dx,dz,len] of [[.016,.052,.085],[-.021,.05,.049],[.052,-.014,.131]])
      rod(x+dx,y+.259-len*.5,z+dz,.012,len,0xffedce);
    glow(x,y+.313,z,.064,.101,.054,0xffb63b,.16);
    glow(x,y+.294,z+.024,.039,.065,.043,0xfffbd7);
  }
  function bottle(x,y,z,c,h=.32){
    rod(x,y+h*.32,z,.11,h*.64,c);rod(x,y+h*.73,z,.063,h*.28,c);
    rod(x,y+h*.96,z,.057,h*.17,honey);rod(x,y+h*.33,z,.113,.067,ivory);
  }
  const tops=[];
  function bench(x,z,w,d,h,id){
    const custom=cottage && (id==='supper'||id==='study'||id==='brew');
    // Stop at the underside. Leg caps coplanar with the writing surface
    // flashed through the grain as the camera moved in for an inspection.
    const leg=custom?h-.11:h;
    for(const sx of [-1,1])for(const sz of [-1,1]){
      const u=x+sx*(w/2-.14),v=z+sz*(d/2-.14);
      work.leg(oak,u,0,v,leg,.085);
      work.turned(brass,[[.064,0],[.072,.02],[.064,.04]],u,.1,v);
      // A curved bracket under each corner of the frame.
      if(h>.6)work.cut(honey,[[0,0],[-sx*.24,0],[-sx*.15,-.035],[-sx*.045,-.085],[0,-.19]],.04,u-sx*.04,h-.22,v);
    }
    if(h>.6){
      for(const s of [-1,1])work.board(edge,.055,.065,d-.28,x+s*(w/2-.14),.21,z);
      work.board(oak,w-.28,.055,.075,x,.21,z);
      for(const s of [-1,1])work.board(honey,.045,.045,.03,x+s*(w/2-.09),.21,z);
      if(id==='study'||id==='brew')for(let i=0,n=id==='brew'?4:2;i<n;i++){
        const u=x+(i-(n-1)/2)*(w-.5)/n,front=z+d/2-.06;
        work.board(honey,(w-.62)/n,.125,.035,u,h-.168,front);
        work.turned(brass,[[0,0],[.018,0],[.03,.028],[0,.042]],u,h-.168,front+.016,{rx:Math.PI/2});
      }
    }
    box(x,h-.14,z,w-.15,.18,d-.15,edge);
    if(custom){
      tops.push({id,x,z,w,d,h});
      return;
    }
    for(let j=-1;j<=1;j++)box(x,h-.055,z+j*d/3,w,.11,d/3-.013,j?honey:0x92563b);
  }
  // Woven runner. Border lozenges follow the long edges and the centre
  // motif echoes the diamond on the college doors.
  const carpet=canvasTex(256,768,(c,w,h)=>{
    c.fillStyle=accent;c.fillRect(0,0,w,h);
    function diamond(x,y,r,fill){
      c.beginPath();c.moveTo(x,y-r);c.lineTo(x+r,y);c.lineTo(x,y+r);c.lineTo(x-r,y);
      c.closePath();c.fillStyle=fill;c.fill();
    }
    if(cottage)return bridgeRunner(c,w,h,diamond);
    for(const a of [5,12,30,34]){
      c.lineWidth=a===12?5:2;c.strokeStyle=a===30?'#45233b':'#ffca73';
      c.strokeRect(a,a,w-a*2,h-a*2);
    }
    for(let i=0;i<3;i++){
      const y=142+i*242;
      diamond(128,y,89,'#302540');diamond(128,y,77,'#d09952');diamond(128,y,71,accent);
      diamond(128,y,48,'#302540');diamond(128,y,35,'#f5d094');diamond(128,y,27,accent);
      c.fillStyle='#fff1b3';c.fillRect(125,y-53,6,106);
    }
    for(let i=0;i<32;i++)for(const x of [22,234])diamond(x,28+23*i,6,'#f6d29b');
    for(let i=0;i<h;i+=3){c.fillStyle='rgba(18,8,30,.19)';c.fillRect(0,i,w,1)}
  });
  const rw=cottage?2.1:2.68,rl=cottage?6.1:7.51,rz=cottage?5.3:5.55;
  const rug=new T.Mesh(new T.PlaneGeometry(rw,rl).rotateX(-Math.PI/2),new T.MeshLambertMaterial({map:carpet}));
  rug.position.set(7,.018,rz);rug.receiveShadow=true;g.add(rug);
  for(let i=0,n=Math.round(rw/.078);i<n;i++)box(7-rw/2+.04+i*.078,.021,rz+rl/2+.04,.038,.009,.098,cottage?0x9c8a74:ivory);
  if(cottage)cottageShell(g,canvasTex);

  // Tall timber gable behind the conversation camera's horizon.
  box(7,4.21,-.12,14,3.52,.2,0x392329);
  for(let i=0;i<7;i++){
    box(1+i*2,3.57,.025,1.91,2.04,.12,0x674235);
    for(const s of [-1,1])box(1+i*2+s*.47,3.21,.11,.105,1.66,.14,oak,s*.65);
  }
  for(let i=0;i<=7;i++){
    if(i===2||i===5)continue;
    box(i*2,1.3,.09,.145,2.6,.19,oak);
    box(i*2,2.32,.136,.22,.21,.21,honey);
  }
  for(const y of [.18,.78,2.49]){
    box(7,y,.104,14,.14,.21,edge);
    for(const x of [.07,13.93])box(x,y,5,.15,.14,10,oak);
  }
  for(const side of [-1,1]){
    const x=7+side*3;
    if(!cottage){
      for(const y of [.85,2.27])box(x,y,.16,1.56,.11,.13,edge);
      for(const u of [-.71,0,.71])box(x+u,1.56,.16,.066,1.43,.12,edge);
      box(x,1.56,.16,1.46,.063,.12,edge);
    }
    for(const a of [-1,1]){
      box(x+a*.803,1.54,.31,.22,1.51,.18,accent);
      box(x+a*.803,1.27,.32,.25,.078,.19,brass);
      if(!cottage)box(x,1.54,.28,.056,1.03,.063,brass,a*.775);
    }
    if(cottage&&side>0)box(ledge.x,ledge.y,ledge.z,ledge.w,ledge.h,ledge.d,honey);
    else box(x,.776,.31,1.9,.12,.47,honey);
    for(let j=1;j<=4;j++)box(7+side*6.88,1.28,j*2,.23,2.56,.17,oak);
  }
  // Relieve the blank back wall above the work surfaces. Each trade has
  // its own landmark, visible from the door even on a narrow display.
  if(school||clinic){
    box(7,1.39,.239,2.86,2.17,.19,edge);
    for(let i=-3;i<=3;i++){
      box(7+i*.367,1.41,.362,.348,2.04,.082,i%2?accent:0x25374e);
      for(const y of [.56,2.29])box(7+i*.367,y,.433,.082,.082,.061,brass,.785);
    }
    if(clinic){
      glow(7,1.733,.45,.246,1,.05,0xffebbd);
      glow(7,1.733,.45,1,.246,.05,0xffebbd);
      for(const s of [-1,1])for(let i=0;i<3;i++){
        box(7+s*.888,1.43+i*.21,.427,.281,.099,.05,0x9cc68f,s*.45);
      }
    }else{
      box(7,1.74,.47,.725,.725,.06,brass,.785);
      box(7,1.74,.517,.558,.558,.058,edge,.785);
      glow(7,1.74,.574,.081,1.26,.062,0x98edff);
      for(let j=0;j<12;j++){
        const a=j*Math.PI/6;
        glow(7+.84*Math.sin(a),1.68+.495*Math.cos(a),.447,.046,.082,.031,0xffcb66,a);
      }
    }
  }
  for(const s of [-1,1]){
    const x=7+s*2.014;
    // Dress the gap between the hearth and the window.
    box(x,1.798,.296,1.034,.091,.437,honey);
    for(let i=0;i<3;i++){
      const u=x+(i-1)*.269;
      if(wash){
        for(let j=0;j<=i;j++)box(u,1.891+j*.084,.318,.245,.082,.292,j===1?accent:ivory);
      }else bottle(u,1.85,.3,inks[i],.245+.11*Math.sin(i*1.5));
    }
    for(const v of [-1,1]){
      box(x+v*.359,1.683,.189,.088,.222,.247,edge);
      if(!wash){
        box(x+v*.228,1.474,.341,.029,.574,.041,honey);
        for(let i=-2;i<=2;i++)box(x+v*.228+i*.059,1.177,.339,.066,.437,.087,
          i%2?0x647047:0x87904b,i*.195);
      }else{
        box(x+v*.201,1.342,.384,.342,.793,.047,ivory);
        for(let j=0;j<2;j++)box(x+v*.201,1.049+j*.071,.414,.342,.029,.025,accent);
      }
    }
    // Brass studs and rowan planters frame the exit.
    const u=7+s*1.78;
    rod(u,.24,9.39,.239,.48,oak);
    for(const y of [.08,.421])rod(u,y,9.39,.245,.046,brass);
    for(let i=-3;i<=3;i++){
      box(u+i*.088,.634,9.39+.078*Math.cos(i*2),.111,.537,.094,i%2?0x315945:0x68945a,i*.288);
      if(i%2===0)rod(u+i*.146,.858-Math.abs(i)*.026,9.392,.073,.112,wash?ivory:cottage?0x6e2e24:0xe15838);
    }
    shadow(u,9.39,.89,.86);
    for(let i=0;i<6;i++){
      box(7+s*1.515,.019,2.23+i*1.27,.111,.017,.111,brass,.785);
    }
  }
  for(const [id,x,z,w,d] of L.pieces){
    shadow(x,z,w*1.55,d*1.58);
    if(id==='portal'){
      const side=w<d,light=x>7?0xf5b799:side?0x96e2fa:0xd5adff;
      if(side){
        box(x,1.26,z,.18,2.52,d,0x100f1a);
        for(const s of [-1,1]){
          box(x,1.32,z+s*.62,.31,2.64,.12,edge);
          box(x,1.35,z+s*.49,.21,2.3,.024,light);
        }
        box(x,2.59,z,.38,.16,1.6,brass);
        box(x,1.53,z,.24,.31,.31,light);
      }else for(let j=0;j<4;j++)box(x,.042+j*.046,z+.12-j*.14,w,.08,.145,edge);
      box(x,.16,z,w,.035,d,light);
      glows.push([x,side?1.55:.33,z,'#c8aeff']);
      continue;
    }
    if(id==='settle'){
      bench(x,z,w,d,.435);
      const spring=batch([[0,0,0,.217,.041,.068,brass],[-.073,.037,0,.052,.071,.057,edge],
        [.072,.023,0,.039,.091,.051,honey],[0,.052,0,.167,.022,.032,ivory]],
        shapes.box(1,1,1),new T.MeshLambertMaterial());
      spring.name='Window catch';spring.frustumCulled=false;
      const left=new T.Vector3(),right=new T.Vector3();
      const span=new T.Vector3(),across=new T.Vector3(1,0,0);
      g.userData.repairTick=bones=>{
        spring.visible=!!bones;
        if(!bones)return;
        palmWorld(bones['DEF-handL'],left);
        palmWorld(bones['DEF-handR'],right);
        spring.position.lerpVectors(left,right,.5).sub(g.position);
        span.subVectors(left,right);
        spring.scale.x=T.MathUtils.clamp(span.length()/.217,.83,1.65);
        spring.quaternion.setFromUnitVectors(across,span.normalize());
      };
      work.cushion(accent,w-.06,.14,d-.05,x,.49,z);
      for(const s of [-1,1]){
        work.board(oak,.095,1.09,.095,x+s*.52,.7,z-.32,{r:.022});
        work.turned(honey,[[0,0],[.038,0],[.03,.02],[.058,.055],[0,.11]],x+s*.52,1.235,z-.32);
        work.leg(oak,x+s*.535,.4,z+.22,.28,.045);
        work.board(honey,.105,.055,.64,x+s*.535,.705,z-.035,{r:.022});
      }
      work.cut(honey,[[-.47,0],[.47,0],[.47,.13],[.3,.16],[.16,.23],[0,.25],[-.16,.23],[-.3,.16],[-.47,.13]],.06,x,.95,z-.32);
      work.board(honey,.96,.08,.06,x,.7,z-.32);
      for(let i=-3;i<=3;i++)work.leg(oak,x+i*.13,.73,z-.32,.23,i%2?.022:.032);
    }else if(id==='hearth'){
      box(x,1.22,z,2.73,2.44,.97,0x514053);
      box(x,.69,z+.54,1.94,1.27,.22,0x231522);
      for(const side of [-1,1])for(let i=0;i<5;i++)
        box(x+side*1.22,.154+i*.301,z+.45,.59,.28,.63,[0x928184,0x756576,0x86757c][i%3]);
      box(x,1.439,z+.47,2,.27,.59,0x978585);
      box(x,1.65,z+.435,3.25,.19,.86,oak);
      box(x,.079,z+.679,3.21,.15,.71,0x675964);
      // A continuous tapered flame with a hot core, instead of bars.
      const fire=new T.Mesh(new T.PlaneGeometry(1.87,1.12),new T.ShaderMaterial({
        uniforms:{phase:{value:0}},transparent:true,depthWrite:false,
        vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
        fragmentShader:`varying vec2 v;uniform float phase;
          void main(){
            float x=v.x*2.-1.,y=v.y;
            float u=x+.1*y*sin(8.*y+phase)+.041*sin(phase*1.7+x*12.);
            float h=.63+.22*sin(15.*u+phase*.61)+.12*cos(25.*u-phase*.77);
            float heat=h*(1.-u*u)-y;
            vec3 tint=mix(vec3(1.,.19,.035),vec3(1.,.79,.18),smoothstep(.0,.285,heat));
            tint=mix(tint,vec3(1.,.99,.76),smoothstep(.31,.58,heat));
            gl_FragColor=vec4(tint,smoothstep(-.049,.068,heat));
          }`
      }));
      fire.position.set(x,.794,z+.734);g.add(fire);
      g.userData.fire=fire.material.uniforms.phase;
      if(cottage)g.userData.flame=fire;
      for(const side of [-1,1]){
        box(x,.328,z+.84,1.78,.13,.15,edge,side*.117);
        candle(x+side*1.24,1.75,z+.64);
      }
      if(cottage){box(x,2.1,z+.6,.34,.34,.07,0x5a3a22,.785);box(x,2.1,z+.64,.2,.2,.05,0x2a1a16,.785);}
      else{
      box(x,2.108,z+.595,.61,.61,.109,brass,.785);
      box(x,2.108,z+.667,.464,.464,.105,accent,.785);
      glow(x,2.108,z+.731,.075,.526,.03,0xffdf94);
      }
      glows.push([x,.93,z+1.12,'#ff7a2c']);
      if(cottage){
        // Recessed stone voussoirs around the firebox, with a brass keystone.
        for(let i=-5;i<=5;i++){
          const a=i*.244;
          box(x+1.04*Math.sin(a),.58+.78*Math.cos(a),z+.83,.241,.31,.178,
            [0xb09983,0x907b72,0x77646a][Math.abs(i)%3],-a);
        }
        box(x,1.35,z+.94,.135,.135,.04,brass,.785);
        for(let n=-5;n<=5;n++){
          box(x+n*.144,.24+.037*Math.sin(n*7),z+.94,.137,.088,.12,edge,n*.75);
          glow(x+n*.144,.25+.037*Math.sin(n*7),z+1.005,.078,.027,.015,n%2?0xff983d:0xff4b1e,n*.75);
        }
        for(const s of [-1,1]){
          box(x+s*.71,.41,z+.991,.048,.43,.052,0x231c28);
          rod(x+s*.71,.644,z+.991,.056,.068,bronze);
          // Bundles of dried herbs hung head-down from the mantel to keep: sage, yarrow, bitter root.
          for(let i=0;i<4;i++){
            const u=x+s*(.42+i*.3),drop=.2+.05*Math.sin(i*2.3+s);
            box(u,1.56-drop*.5,z+.9,.012,drop,.012,0x8a7a62);
            for(let k=0;k<5;k++)box(u+.03*Math.sin(k*1.3),1.5-drop-.04*k,z+.9+.02*Math.cos(k),.07-.008*k,.09,.05,
              [0x4f5a3e,0x6a6448,0x5b4a36,0x46503a][(i+k)%4],.25*Math.sin(k+i));
          }
          for(let i=0;i<5;i++){
            const u=x+s*(2.28+i*.041);
            box(u,1.576,.417,.055,1.55,.08,i%2?0x4b2036:0x80364a,s*.035);
            box(u,1.31,.464,.059,.068,.034,brass);
          }
        }
        // A kettle hangs to one side so the flame remains visible.
        const finishKettle=fallbackRange();
        const u=x+.49,v=z+.929,iron=0x252031;
        for(const [r,h,c] of [[.148,.47,iron],[.195,.54,iron],[.223,.61,iron],[.216,.68,iron],[.194,.75,bronze],[.15,.812,iron]])
          rod(u,h,v,r,.075,c);
        rod(u,.872,v,.053,.06,brass);
        for(let j=-4;j<=4;j++){
          const a=j*.37;
          box(u+.204*Math.sin(a),.708+.315*Math.cos(a),v,.092,.025,.025,bronze,-a);
        }
        box(u,1.213,v,.026,.419,.027,iron);
        box(u-.24,.704,v,.093,.265,.092,iron,.72);
        finishKettle();
        cottageAir(g,canvasTex);
      }
      if(L.alone){
        const finishShoes=fallbackRange();
        // The two small boots beneath the mantel from the window memory.
        for(const side of [-1,1]){
          box(x+side*.125,.16,z+1.14,.211,.178,.339,oak);
          rod(x+side*.125,.271,z+1.076,.105,.285,edge);
          rod(x+side*.125,.378,z+1.076,.116,.05,honey);
        }
        finishShoes();
      }
    }else if(id==='quilt'){
      bench(x,z,w,d,.38);
      work.board(ivory,w-.11,.28,d-.1,x,.52,z,{r:.09,surf:CLOTH});
      work.cushion(0xfff1d0,w*.69,.18,.55,x,.72,z-d*.31);
      if(cottage)beds.push([x,z,w,d]);
      else{
        work.cloth(10,14,(u,v)=>{
          const t=2*u-1,drape=Math.max(0,(Math.abs(t)-.76)/.24);
          return [x+t*(w/2-.015),.722-.2*drape*drape+.012*Math.sin(v*19+t*6)*(1-drape),z-d*.2+v*d*.68];
        },(i,j)=>j===1||j===12?brass:i===1||i===8?ivory:(Math.floor(i/2)+Math.floor(j/2))%2?accent:0x462942);
        work.cushion(ivory,w-.02,.085,.2,x,.722,z-d*.2);
      }
      for(const s of [-1,1]){
        const u=x+s*(w/2-.082),v=z-d/2+.12;
        work.board(oak,.13,.82,.13,u,.41,v,{r:.028});
        work.turned(oak,[[0,0],[.066,0],[.045,.05],[.062,.16],[.048,.27],[.064,.32],[0,.33]],u,.82,v);
        work.turned(brass,[[0,0],[.075,.01],[.093,.05],[.06,.1],[0,.114]],u,1.093,v);
      }
      if(cottage)work.board(oak,w-.21,.46,.11,x,.773,z-d/2+.12);
      else{
        const half=w/2-.11;
        work.cut(oak,[[-half,0],[half,0],[half,.4],[half*.6,.46],[half*.3,.55],[0,.58],[-half*.3,.55],[-half*.6,.46],[-half,.4]],.1,x,.54,z-d/2+.12);
        work.board(honey,w-.12,.13,.075,x,.42,z+d/2-.07);
        for(const s of [-1,1])work.leg(oak,x+s*(w/2-.1),.36,z+d/2-.08,.36,.062);
      }
      if(cottage&&x>7){
        const finishBoots=fallbackRange();
        for(const s of [-1,1]){
          const u=x+.13*s;
          box(u,.081,z+d*.48,.213,.135,.35,edge);
          rod(u,.189,z+d*.46,.105,.24,oak);
          rod(u,.267,z+d*.46,.112,.035,bronze);
        }
        finishBoots();
      }
    }else if(id==='shelf'){
      for(let i=0,n=Math.ceil(w/.24);i<n;i++)
        work.board(i%2?edge:0x432329,w/n,2.1,.09,x-w/2+(i+.5)*w/n,1.05,z-d*.42,{r:.012});
      for(const s of [-1,1]){
        const u=x+s*(w/2-.064);
        work.board(oak,.128,2.12,d,u,1.06,z,{r:.022});
        work.board(honey,.15,.16,d+.03,u,.08,z);
        // Framed end panels keep a deep case from reading as a slab.
        const face=u+s*.07;
        for(const v of [z-d/2+.07,z,z+d/2-.07])work.board(honey,.022,1.86,.085,face,1.12,v,{r:.008});
        for(const y of [.24,1.22,2.03])work.board(honey,.024,.085,d-.1,face,y,z,{r:.008});
        work.leg(honey,u,.18,z+d/2+.012,1.9,.038);
      }
      work.board(oak,w+.14,.075,d+.1,x,2.14,z);
      work.board(honey,w+.2,.035,d+.14,x,2.19,z,{r:.012});
      work.cut(honey,[[-w*.36,0],[w*.36,0],[w*.22,.07],[w*.09,.09],[0,.15],[-w*.09,.09],[-w*.22,.07]],.05,x,2.2,z+d*.4);
      // A lidded crock and folded linen kept out of reach.
      work.turned(0x39636b,[[0,0],[.1,0],[.155,.11],[.135,.24],[.08,.29],[.1,.32],[0,.36]],x-w*.29,2.2,z-.1,{surf:CLOTH,seg:10});
      work.cushion(accent,.34,.09,.3,x+w*.28,2.25,z-.1);
      work.cushion(ivory,.31,.075,.27,x+w*.28,2.32,z-.1);
      for(let j=0;j<5;j++){
        const y=.18+j*.478;
        work.board(j===4?honey:oak,w-.1,.089,d,x,y,z);
        if(j===4)break;
        for(let i=0;i<Math.floor((w-.28)/.239);i++){
          const u=x-w/2+.245+i*.239,v=z+d/2-.21+.022*Math.sin(i*13+j*4);
          const c=inks[(i+j*3)%5],h=.255+.109*(.5+.5*Math.sin(i*71+j));
          if(clinic||wash||j===1)bottle(u,y+.05,v,c,h);
          else{
            box(u,y+h/2+.052,v,.21,h,.319,c);
            box(u,y+.119,v+.16,.19,.029,.013,brass);
            if(cottage){
              box(u,y+h+.005,v+.16,.19,.014,.014,bronze);
              // Raised bands, alternating leaf and star stamps, cloth bookmarks.
              const mid=y+h*.55+.04;
              if((i+j)%2){
                for(const side of [-1,1])box(u+side*.015,mid,v+.16,.019,.048,.015,brass,side*.58);
              }else{
                box(u,mid,v+.16,.044,.044,.015,brass,.785);
                box(u,mid,v+.169,.023,.023,.006,edge,.785);
              }
              if((i+2*j)%4===0){
                box(u+.051,y+h+.055,v+.065,.028,.008,.204,0xa63132);
                box(u+.051,y+h+.014,v+.169,.028,.083,.008,0xb02f38);
              }
              for(const side of [-1,1])box(u+side*.081,y+h/2+.053,v+.16,.012,h-.017,.011,edge);
            }
          }
        }
      }
    }else if(id==='orrery'){
      for(const [r,y,h,c] of [[.96,.12,.24,edge],[.79,.265,.087,brass],[.24,.73,.916,oak],[.73,1.2,.126,brass]])
        rod(x,y,z,r,h,c);
      // Inlaid compass rose. Reuse the room's wood and luminous batches.
      for(let i=0;i<64;i++){
        const a=i*Math.PI/32,cardinal=i%16===0;
        const u=Math.sin(a),v=Math.cos(a);
        wood.push([x+u*1.36,.039,z+v*1.36,.105,.015,.028,brass,0,a]);
        if(i%2===0)lit.push([x+u*1.17,.046,z+v*1.17,cardinal ? .068 : .024,.014,
          cardinal ? .28 : i%4===0 ? .14 : .067,cardinal?0xffd581:0x98becc,0,a]);
      }
      for(const side of [-1,1]){
        // Star charts either side of the oath inscription.
        for(let i=0;i<19;i++){
          const u=7+side*(1.84+(i*47%17)*.098),v=1.38+(i*29%19)*.092;
          const size=i%4===0 ? .084 : .036;
          glow(u,v,.298,size,size,.016,i%4?0xbad6f5:0xffdc88,.785);
        }
      }
      const shapesRing=new T.TorusGeometry(.747,.023,6,40);
      const orbit=new T.Group();orbit.position.set(x,1.94,z);g.add(orbit);spin.push(orbit);
      const dials=[];
      for(let i=0;i<3;i++){
        const ring=new T.Mesh(shapesRing,new T.MeshBasicMaterial({color:i===1?0x9eeaff:brass}));
        const pivot=new T.Group();
        orbit.add(pivot);pivot.add(ring);
        ring.rotation.set(.59+i*.71,.44*i,.27);
        const tip=new T.Mesh(shapes.sphere(.075,10,8),new T.MeshBasicMaterial({color:0xfff5ae}));
        tip.position.set(0,.747,0);ring.add(tip);tip.visible=false;
        dials.push({pivot,ring,tip});
      }
      const sun=new T.Mesh(shapes.sphere(.238,18,12),new T.MeshBasicMaterial({color:0xffda71}));
      // Five stations of the first class. Brass tracks split around the sun.
      // Only the inlaid stars at the current station catch the pink light.
      const stars=[],stations=[];
      function rose(kind,u,v){
        for(let j=0;j<8;j++){
          const a=j*Math.PI/4,r=j%2?.17:.215;
          const px=u+Math.sin(a)*r,pz=v+Math.cos(a)*r;
          wood.push([px,.039,pz,.096,.012,j%2?.17:.28,bronze,0,a]);
          stars.push([px,.05,pz,.047,.012,j%2?.115:.22,0xe4aa61,0,a]);
          stations.push(kind);
        }
      }
      for(const [kind,u,v,,depth] of L.pieces){
        if(kind==='shelf'||kind==='study'||kind==='altar')rose(kind,u,v+depth/2+.57);
      }
      rose('orrery',7,6.99);rose('exit',7,9.18);
      for(const side of [-1,1]){
        const aisle=7+side*2.15;
        for(const offset of [-.055,.055])box(aisle+offset,.037,5.35,.024,.012,6.98,bronze);
        for(const v of [2.275,5.41,8.95]){
          box(aisle+side*1.05,.04,v,2.12,.016,.027,bronze);
          wood.push([aisle,.045,v,.19,.017,.19,brass,0,.785]);
        }
      }
      const guide=batch(stars,new T.BoxGeometry(),new T.MeshBasicMaterial());
      guide.name='Keeper stars';
      const ink=new T.Color();
      let lastStation;
      orbit.userData.bearings=(h,dt,gentle)=>{
        const station=hallStation(h);
        if(station!==lastStation){
          lastStation=station;
          stations.forEach((kind,i)=>guide.setColorAt(i,ink.setHex(kind===station?0xff90da:0x957255)));
          guide.instanceColor.needsUpdate=true;
        }
        const pins=h.pins||0;
        sun.material.color.setHex(pins===3?0xd4ffff:0xffcd74);
        for(let i=0;i<3;i++){
          const {pivot,ring,tip}=dials[i];
          const active=i===pins,locked=i<pins;
          const quarter=locked?[1,3,2][i]:active?h.dial||0:0;
          const offset=-quarter*Math.PI/2-pivot.rotation.z;
          pivot.rotation.z+=Math.atan2(Math.sin(offset),Math.cos(offset))*(gentle?1:1-Math.exp(-11*dt));
          ring.rotation.set(.22+i*.18,.16*i,0);
          ring.scale.setScalar(1.12-.17*i);
          ring.material.color.setHex(locked?0x6af2d6:active?[0xee935d,0xd7efff,0xffd04c][i]:0x685d78);
          tip.visible=active||locked;
          tip.material.color.setHex(active&&h.miss?0xff5347:locked?0x6af2d6:0xfff5ae);
        }
      };
      orbit.add(sun);glows.push([x,2.64,z,'#869de1']);
    }else if(id==='wash'){
      if(L.firstMeal){
        const basket=laundryProp('basket');
        basket.scale.setScalar(1.89);
        basket.position.set(x+.52,1.137,z);
        g.add(basket);
        g.userData.linenBasket=basket;
      }
      for(const s of [-1,1]){
        const u=x+s*.52;
        rod(u,.384,z,.514,.766,oak);rod(u,.74,z,.522,.072,brass);rod(u,.786,z,.445,.02,0x75b7bb);
        if(!L.firstMeal||s<0)for(let j=0;j<3;j++)box(u,.8+j*.06,z+.277,.53,.066,.409,j===1?accent:ivory);
      }
    }else{
      const h=id==='altar'?1.04:.82;
      if(wash&&L.sendoff&&id==='supper'){
        // The reverse angle looks back at the normally open cutaway.
        box(7,2.32,10.12,14,4.64,.18,0x8f654a);
        for(const u of [2,4,6,8,10,12])box(u,1.3,9.99,.15,2.6,.16,oak);
        for(const h of [.77,2.21])box(7,h,9.95,14,.12,.15,edge);
        for(let j=-3;j<=3;j++)box(7+j*.25,1.08,9.91,.244,2.16,.08,j%2?honey:oak);
        for(const h of [.42,1.71])box(7,h,9.84,1.81,.116,.1,edge);
        box(7.61,1.12,9.79,.11,.11,.12,brass);
        const meal=makeSupper();
        meal.position.set(x,0,z);meal.rotation.y=Math.PI/2;
        meal.scale.set(1.42,1.23,1.45);
        g.add(meal);
        for(const side of [-1,1])for(let i=-1;i<=1;i++)
          bench(x+i*1.07,z+side*1.1,.51,.45,side<0&&i<1 ? .28 : .62);
        continue;
      }
      bench(x,z,w,d,h,id);
      if(L.firstMeal&&L.studySketch&&id==='supper'){
        bench(9.18,5.04,.5,.48,.46);
        if(L.lesson==='raise')bench(9.67,6.82,.39,.37,.37);
      }
      if(L.firstMeal&&L.studySketch&&id==='study'){
        // The desk front stays clear of the sketch and any rolls already earned.
        const geo=shapes.box(1,1,1);
        if(L.deskReturn){
          const taper=batch([[0,.021,0,.18,.042,.15,brass],[0,.14,0,.078,.21,.078,ivory],
            [0,.259,0,.016,.04,.016,edge]],geo,new T.MeshLambertMaterial());
          const flame=batch([[0,.305,0,.039,.075,.034,0xffb855,.13]],geo,new T.MeshBasicMaterial());
          taper.add(flame);
          g.userData.deskItem=taper;
          if(L.lesson==='drip'){
            // A loose loop of red cord, with brass ends. One instanced draw.
            const lace=[];
            for(let i=0;i<16;i++){
              const a=i*Math.PI/8;
              lace.push([.077*Math.cos(a),0,.077*Math.sin(a),.018,.022,.036,0xae4327,0,-a]);
            }
            for(const side of [-1,1]){
              lace.push([.105,0,.031*side,.104,.02,.018,0xae4327,0,-side*.34],
                [.158,0,.05*side,.027,.022,.02,brass,0,-side*.34]);
            }
            const loop=batch(lace,geo,new T.MeshLambertMaterial());
            loop.position.set(10.7,h+.037,7.235);loop.name='The bootlace';
            g.userData.deskLace=loop;
          }else if(L.lesson==='raise'){
            const foot=batch([[0,.12,0,.59,.19,.35,oak],[0,.23,0,.63,.04,.39,honey],
              [-.22,.11,-.18,.06,.21,.03,honey],[.22,.11,-.18,.06,.21,.03,honey]],geo,new T.MeshLambertMaterial());
            foot.position.set(10.24,0,7.11);g.userData.footrest=foot;
          }
        }else{
          candle(x-w*.35,h,z-d*.24);
          const books=[];
          for(const i of [0,1]){
            const c=i?0x376061:0x662a35,u=i*.033;
            books.push([u,.03+i*.063,0,.396,.041,.228,ivory],
              [u-.2,.032+i*.063,0,.023,.061,.245,c],
              [u,.059+i*.063,0,.425,.017,.245,c],
              [u+.096,.069+i*.063,0,.018,.006,.244,brass]);
          }
          g.userData.deskItem=batch(books,geo,new T.MeshLambertMaterial());
        }
        g.userData.deskItem.position.set(L.deskReturn?11:10.18,h,7.245);
      }else candle(x-w*.35,h,z-d*.24);
      if(L.campus&&x===7&&id==='brew'){
        box(x,h+.04,z,1.74,.08,1.14,edge);
        for(const s of [-1,1])for(const t of [-1,1]){
          const u=x+s*.49,v=z+t*.27;
          rod(u,h+.12,v,.22,.08,bronze);
          rod(u,h+.17,v,.185,.03,edge);
          glow(u,h+.19,v,.28,.02,.032,brass);
          glow(u,h+.19,v+t*.075,.032,.02,.15,brass);
        }
        for(const s of [-1,1])glow(x+s*.49,h+.09,z,.025,.02,.54,brass);
        glow(x,h+.09,z+.27,.98,.02,.025,brass);
      }else if(L.campus&&id==='supper'){
        for(const s of [-1,1]){
          const u=x+s*.41,c=s<0?bronze:0xc8c1cd;
          rod(u,h+.15,z,.19,.3,c);rod(u,h+.29,z,.218,.058,c);
          rod(u,h+.32,z,.181,.015,edge);
          rod(u,h+.022,z,.21,.037,brass);
        }
        box(x,h+.045,z+.41,.86,.08,.069,oak);
        rod(x-.44,h+.083,z+.41,.105,.147,honey);
      }else if(id==='brew'){
        if(cottage&&L.house?.people.some(a=>a.name==='Elias')&&!L.house.alarm){
          // The corked sample lives at the near corner. Lift the whole
          // assembly by its neck and return it before the route advances.
          const vial=batch([
            [0,-.056,0,.075,.134,.075,0x326a65],[0,-.094,0,.077,.018,.077,brass],
            [0,.027,0,.042,.078,.042,0x438b78],[0,.059,0,.052,.018,.052,brass],
            [0,.084,0,.035,.037,.035,honey]
          ],shapes.cylinder(1,1,1,10),new T.MeshLambertMaterial());
          vial.name='Bitter root sample';
          const shelf=new T.Vector3(x-w/2+.105,h+.123,z-.23);
          const grip=shelf.clone();
          vial.position.copy(shelf);
          let carry=0;
          g.userData.vialTick=(dt,ch,a)=>{
            const holding=a?.work==='inspectVial'&&a.wait>.28&&ch?.task==='inspectVial'&&ch.workBlend>.88&&!a.talking;
            if(holding)palmWorld(ch.bones['DEF-handL'],grip).sub(g.position);
            carry=T.MathUtils.clamp(carry+(holding?1:-1)*dt*6,0,1);
            vial.position.lerpVectors(shelf,grip,carry);
            vial.rotation.z=-.22*carry*(ch?.vialLift||0);
            vial.userData.held=carry===1;
          };
        }
        const finishBrew=fallbackRange();
        for(let j=0;j<6;j++)bottle(x-.51+j*.284,h,z-.148,inks[j%5],.28+(j%3)*.103);
        finishBrew();
        if(!cottage)rod(x,h+.08,z+.206,.195,.16,0xc6b39c);
      }else if(id==='supper'){
        if(cottage&&!L.alone&&!L.house?.recovery){
          keeperKit(g,'supper',x,h,z);
          cookpot(x+1.655,h+.016,z+.09);
        }
        if(L.morningTea){
          if(L.morningTea.cloth){
            // The cloth left beside his cup at the last supper.
            const linen=supperCloth();
            linen.position.set(x+.66,h+.009,z-.18);
            linen.rotation.y=1.57;
            linen.scale.set(2.3,1.25,2.3);
            g.add(linen);
          }
          // The kettle and both filled cups come from the childhood tea service.
          if(L.morningTea.places){
            for(const [cx,cz] of L.morningTea.places)rod(cx,h+.006,cz,.119,.012,0x714438);
          }else{
            for(const side of [-1,1])rod(x+.295+side*.035,h+.006,z+side*.175,.119,.012,0x714438);
          }
        }else if(cottage&&!L.alone)setSupper(x,h,z);
        else if(cottage&&!L.house?.recovery){
          winterTable(g,x,h,z);
          rod(x-.315,h+.026,z+.46,.062,.02,bronze);
          box(x-.5,h+.021,z+.46,.295,.021,.04,honey);
        }
        else{
          for(const s of L.alone?[1]:[-1,1])for(const a of wash?[-1,0,1]:[0]){
            const u=x+a*.97,v=z+s*.49;
            rod(u,h+.05,v,.233,.095,ivory);rod(u,h+.103,v,.18,.022,0xcb662c);
            rod(u+.318,h+.116,v,.074,.225,brass);
            const bent=a===0&&s===1;
            // The bent place moves on the meal page. Indoors it is the keepsake.
            if(L.firstMeal||wash&&!bent){
              const [parts,bowls]=bent||!L.firstMeal?[spoonWood,spoonRound]:[wood,round];
              bowls.push([u-.301,h+.022,v,.058,.026,.058,brass]);
              parts.push([u-.301,h+.024,v+s*.09,.032,.024,.14,honey],
                [u-.301+(bent?.026:0),h+.024,v+s*.224,.033,.024,.145,honey,0,bent?.38:0]);
            }
            if(cottage){
              rod(u-.284,h+.024,v,.062,.027,bronze);
              box(u-.438,h+.022,v,.246,.025,.034,honey);
            }
          }
          rod(x,h+.14,z,.199,.28,0x61322c);rod(x,h+.32,z,.105,.142,honey);
        }
      }else{
        for(const s of [-1,1]){
          box(x+.269*s,h+.053,z,.54,.079,.716,0x582139);
          box(x+.252*s,h+.114,z,.477,.051,.661,ivory);
          if(!L.studySketch||id!=='study')for(let j=0;j<5;j++)box(x+.252*s,h+.146,z-.21+j*.083,.321,.009,.016,edge);
        }
        if(L.studySketch&&id==='study'){
          const notes=sharedDesk(L.deskGift);
          notes.position.set(x,h,z);
          g.add(notes);
        }
        rod(x+.79,h+.1,z,.097,.2,0x213052);
        box(x+.85,h+.365,z,.044,.418,.041,ivory,-.37);
        if(id==='altar')glows.push([x,1.5,z,'#a9caff']);
      }
    }
  }
  if(tops.length)g.add(worktables(tops,canvasTex));
  if(beds.length){
    for(const [x] of beds){
      box(x,1.98,.222,2.31,1.01,.056,edge);
      for(const s of [-1,1]){
        box(x+s*1.108,1.98,.269,.052,.966,.062,honey);
        box(x,1.98+s*.459,.269,2.258,.047,.062,honey);
        for(const t of [-1,1])box(x+s*1.106,1.98+t*.459,.308,.065,.065,.029,brass,.785);
      }
    }
    bindKeepsakes(g,canvasTex);
    crossingPrints(g,canvasTex);
    keeperQuilts(g,canvasTex,beds);
    const proxies=[
      batch(spareWood,shapes.box(1,1,1),new T.MeshLambertMaterial()),
      batch(spareRound,shapes.cylinder(1,1,1,12),new T.MeshLambertMaterial())
    ];
    for(const mesh of proxies)mesh.name='Cottage fallback';
    keeperKit(g,'heirlooms',0,0,0,scene=>{
      const vial=g.getObjectByName('Bitter root sample');
      const sample=scene.getObjectByName('RootSample');
      const small=scene.getObjectByName('BridgeBoots');
      if(!sample||!small||!['MendedBoots','CopperKettle','Bitters','ScarletSpool','CitrusRibbon','HearthMasonry'].every(id=>scene.getObjectByName(id))){
        scene.visible=false;
        return;
      }
      small.visible=L.alone;
      // The vertex paint is shared by the whole room. Only weather these keepsakes.
      g.userData.relics=['MendedBoots','CopperKettle','ScarletSpool'].map(id=>{
        const m=scene.getObjectByName(id);
        if(!m.isMesh)return null;
        m.material=m.material.clone();
        return m;
      }).filter(Boolean);
      for(const [key,id] of [['thread','ScarletSpool'],['peel','CitrusRibbon']]){
        const source=g.getObjectByName(key+' source'),detail=scene.getObjectByName(id);
        // Once the house is empty the curled rind stays by the mortar.
        // It no longer represents an errand or goes into the child's hand.
        if(!source){detail.visible=key==='peel'&&L.alone&&!L.house?.recovery;continue}
        source.count=0;
        source.add(detail);
      }
      if(vial){
        // Preserve the transform even if the kit arrives mid-lift.
        vial.count=0;
        vial.add(sample);
      }else sample.visible=false;
      for(const mesh of proxies)mesh.visible=false;
    });
    keeperKit(g,'joinery',7,0,0);
    // The studies mesh already supplies the full berry mortar.
    const mortar=batch([[10.22,.9,5.176,.195,.16,.195,0xc6b39c]],
      shapes.cylinder(1,1,1,12),new T.MeshLambertMaterial());
    keeperKit(g,'studies',10.41,.82,7.76,()=>{mortar.visible=false});
    // The same woodcut is physically open on the writing desk. Downsample
    // before uploading. Plain handwritten lines remain if the plate fails.
    const plate=new Image();
    plate.onload=()=>{
      if(g.userData.disposed)return;
      const map=canvasTex(720,450,(c,w,h)=>{
        c.drawImage(plate,0,0,w,h);
        c.fillStyle='#53291499';c.fillRect(w/2-3,0,6,h);
      });
      const leaf=new T.Mesh(new T.PlaneGeometry(.92,.593),new T.MeshLambertMaterial({map}));
      leaf.rotation.x=-Math.PI/2;leaf.position.set(10.41,.977,7.76);
      leaf.name='Field notes • north window';g.add(leaf);
    };
    plate.src=new URL('../../icons/eclipse/north-window.svg',import.meta.url).href;
  }
  // The same room may be reused across visits. Keep the changes in
  // independent batches so a completed errand needs no room rebuild.
  const props=g.userData.keepsakes=[];
  function keepsake(key,items,source=false){
    const mesh=batch(items,shapes.box(1,1,1),new T.MeshLambertMaterial());
    mesh.name=source?key+' source':key;mesh.userData.source=source?key:null;mesh.visible=false;props.push(mesh);
  }
  if(L.house?.recovery){
    const cups=[];
    for(const x of [3.29,4.91]){
      cups.push([x,.94,4.64,.21,.22,.21,ivory],[x,1.053,4.64,.168,.012,.168,0x8a4021],
        [x+.132,.953,4.64,.077,.089,.055,brass]);
    }
    keepsake('tea',cups);
  }
  if(wash){
    keepsake('spoon',[
      [6.67,.87,5.48,.06,.04,.36,0xe3c49d],
      [6.63,.88,5.28,.13,.044,.14,0xfbe1b7],
      [6.69,.91,5.68,.066,.096,.092,brass]
    ]);
    const sheet=[[11.98,.76,1.56,1.93,.063,.56,ivory],[11.98,.8,1.76,1.94,.018,.036,0x256289]];
    for(let i=0;i<4;i++)sheet.push([11.42,.799,1.54,.31,.02,.048,brass,0,i*Math.PI/4]);
    keepsake('linen',sheet);
  }else if(L.chapter==='keeperHome'&&!L.alone){
    const spool=[];
    for(let j=0;j<7;j++){
      const end=j===0||j===6;
      const r=end?.164:.125;
      spool.push([9.51,.855+j*.044,7.85,r,.045,r,end?brass:0xd51c36,0,j*.22]);
    }
    spool.push([9.68,.838,7.95,.37,.018,.026,0xed2740,0,-.51]);
    keepsake('thread',spool,true);
    keepsake('peel',Array.from({length:7},(_,i)=>[10.98+.105*Math.cos(i),.862,5.21+.105*Math.sin(i),.108,.067,.073,0xff952c,0,-i]),true);
    const curl=new T.CatmullRomCurve3(Array.from({length:17},(_,i)=>
      new T.Vector3(.038*Math.sin(i*.57),.011*i,.036*(1-Math.cos(i*.57)))));
    const rind=new T.Mesh(new T.TubeGeometry(curl,24,.014,6),new T.MeshLambertMaterial({color:0xff9622}));
    rind.name='Orange curl';rind.visible=false;g.add(rind);
    g.userData.rindTick=hand=>{
      rind.visible=!!hand;
      if(hand){
        palmWorld(hand,rind.position).sub(g.position);
        hand.getWorldQuaternion(rind.quaternion);
      }
    };
  }
  if(cottage){
    // The yard has its own batches so it can follow the daylight.
    const ground=[],stems=[],far=[];
    const yard=(x,y,z,w,h,d,c,a=0)=>ground.push([x,y,z,w,h,d,c,a]);
    const trunk=(x,y,z,r,h,c)=>stems.push([x,y,z,r,h,r,c]);
    const sky=(x,y,z,w,h,d,c,a=0)=>far.push([x,y,z,w,h,d,c,a]);
    // Stage the birch yard behind the opening in the same room-local batches.
    yard(7,-.15,-3.6,19,.22,7,0x343d30);
    // Rain-lit trees beyond the two sashes. Keep them in the existing
    // batches so the view gains depth without another camera or texture.
    // Place the tree line behind the lamp, beyond the full escape path.
    const woods=windowView(7);
    woods.position.set(7,0,-4.28);woods.scale.z=.74;
    // These flats stand beyond the north windows, in the playable forest.
    // Keep them together so the exterior view can use the actual landscape.
    const backdrop=new T.Group();
    g.userData.birchBackdrop=backdrop;g.add(backdrop);
    woods.name='Birch yard';backdrop.add(woods);
    const nightAir=new T.Color(0x46557c),clearAir=new T.Color(0xfff1e6);
    // Sides and a lid below the ceiling shade close off angled sightlines.
    for(const x of [-2.5,16.5])sky(x,1.3,-3.65,.1,2.6,7,0x536487);
    sky(7,2.59,-3.65,19,.02,7,0x536487);
    for(let i=0;i<23;i++){
      const x=.66*i-.24,z=-6.8+(i%3)*.38;
      yard(x,2.85,z,.15+.1*(i%3),6,.1,0x495475,.058*Math.sin(i*5));
      yard(x+.19,1.2+i%4*.7,z,.07,1.42,.12,0x343c53,-.48);
    }
    for(let i=0;i<28;i++){
      const x=6.8+(i*1.371)%5.4;
      sky(x,.7+(i*1.71)%2.8,-2.7-(i%4)*.62,.012,.12+.05*(i%3),.012,0x78869b,.18);
    }
    yard(10,.01,-3.4,1.1,.12,6,0x625340);
    for(const [x,z,h] of [[3,-1.9,3.1],[4.7,-4,4],[2.2,-5.8,4.4],[8.7,-1.5,3],[11.2,-2.5,3.8],[8,-4,4],[11.8,-5,4.4],[9.3,-6,3.7]]){
      trunk(x,h/2,z,.12,h,0xb9b6a6);
      for(let j=1;j<5;j++)yard(x+.055,h*j/5,z+.1,.115,.045,.045,0x514b47);
      yard(x+.36,h*.72,z,.09,.95,.09,0x82796e,-.64);
    }
    yard(9.67,.85,-4,.1,1.7,.1,oak);
    sky(9.67,1.9,-4,.26,.45,.26,0xffc270);
    yard(9.67,2.17,-4,.41,.09,.41,edge);
    yard(9.67,1.66,-4,.37,.08,.37,edge);
    const bark=new T.MeshLambertMaterial(),air=new T.MeshBasicMaterial({toneMapped:false});
    for(const [items,geo,mat] of [[ground,shapes.box(1,1,1),bark],[stems,shapes.cylinder(1,1,1,12),bark],[far,shapes.box(1,1,1),air]]){
      const layer=batch(items,geo,mat);
      layer.name='Birch yard';backdrop.add(layer);
    }
    g.userData.yard=day=>{
      woods.material.color.copy(nightAir).lerp(clearAir,day);
      bark.color.setScalar(1+1.5*day);
      air.color.setRGB(1+1.9*day,1+1.8*day,1+1.3*day);
    };
    escapeWindow(g,canvasTex);
    if(!L.alone)g.userData.crack=floorBreach(g,canvasTex);
  }
  const grain=canvasTex(128,128,paintGrain);
  if(!work.empty){
    grain.wrapS=grain.wrapT=T.MirroredRepeatWrapping;
    const joinery=new T.Mesh(work.build(),new T.MeshLambertMaterial({map:grain,vertexColors:true}));
    joinery.name='Joinery';joinery.receiveShadow=true;g.add(joinery);
  }
  batch(wood,shapes.box(1,1,1),new T.MeshLambertMaterial({map:grain}));
  const turned=batch(round,shapes.cylinder(1,1,1,12),new T.MeshLambertMaterial());
  if(spoonWood.length){
    const spoons=new T.Group();
    spoons.add(batch(spoonWood,shapes.box(1,1,1),new T.MeshLambertMaterial({map:grain})),
      batch(spoonRound,shapes.cylinder(1,1,1,12),new T.MeshLambertMaterial()));
    spoons.name=L.firstMeal?'Bent spoon':'Supper spoons';
    spoons.visible=!!L.firstMeal;
    g.userData[L.firstMeal?'mealSpoon':'supperSpoons']=spoons;
    g.add(spoons);
  }
  const lamps=batch(lit,shapes.box(1,1,1),new T.MeshBasicMaterial());
  // Burn from the top down. Keep the bases planted, and lower wick, drips
  // and both flame layers together. Never reset the omen's dimmed colours.
  let spent=-1,wear=-1,kit;
  g.userData.houseTime=(clock,f)=>{
    const season=clock.lightSeason||clock.season,start=sunset(season),end=sunrise(season);
    const afterDusk=clock.t>=start,night=afterDusk||clock.t<end;
    const n=night?Math.floor(40*(clock.t+(afterDusk?0:1)-start)/(1+end-start)):clock.t<.25?40:0;
    if(n!==spent&&tapers.length){
      spent=n;
      const factor=1-n*.015,drop=.226*(1-factor);
      const m=turned.instanceMatrix.array,b=lamps.instanceMatrix.array;
      for(const {wax,fire,y} of tapers){
        for(const j of [1,3,4,5,6]){
          const i=wax+j,k=i*16;
          m[k+5]=round[i][4]*(j===3?1:factor);
          m[k+13]=j===3?round[i][1]-drop:y+.036+(round[i][1]-y-.036)*factor;
        }
        for(let i=fire;i<fire+2;i++)b[i*16+13]=lit[i][1]-drop;
      }
      turned.instanceMatrix.needsUpdate=lamps.instanceMatrix.needsUpdate=true;
    }
    if(!cottage)return;
    const w=f?.step>=3?Math.min(1,.08+(f.winter?.index||0)*.049+Math.max(0,(f.age||12)-12)*.14):0;
    if(kit===g.userData.relics&&w===wear)return;
    kit=g.userData.relics;wear=w;
    for(const m of kit||[])m.material.color.setRGB(1-w*.28,1-w*.35,1-w*.37);
    const bowl=g.userData.chippedBowl;
    if(bowl)bowl.material.color.setRGB(1-w*.18,1-w*.25,1-w*.31);
  };
  if(L.house?.lastSeal||L.house?.family&&L.house.alarm){
    // A single small batch per visit. Follow the posed palm in room
    // space, including on late model loads and reduced-motion holds.
    let gift;
    const other=new T.Vector3(),axis=new T.Vector3(1,0,0);
    g.userData.offerTick=(a,ch,gentle)=>{
      if(gift)gift.visible=false;
      if(!ch?.root.visible||a.work!=='handOver'||ch.task!=='handOver')return;
      const hand=ch.bones[a.gift==='pin'?'DEF-handL':'DEF-handR'];
      const left=ch.bones['DEF-handL'];
      if(!hand||!left)return;
      if(!gift){
        const parts={
          pin:[[0,.08,0,.034,.32,.036,brass],[0,.24,0,.084,.084,.08,ivory,.78]],
          wedge:[[0,.066,0,.125,.28,.08,honey],[0,.073,.046,.118,.22,.045,oak,.03],[0,.16,0,.13,.065,.14,honey]],
          scarf:[[0,.03,0,1,.116,.14,0x337674],[0,.101,0,.98,.038,.138,0x69a69e],
            [-.42,.03,0,.045,.142,.146,ivory],[.42,.03,0,.045,.142,.146,ivory],
            [0,.033,0,1.01,.018,.151,brass],[.48,-.065,0,.072,.203,.135,0x397c76],
            [.48,-.13,0,.075,.023,.143,ivory]],
          mitten:[[0,.09,0,.153,.21,.093,0xab273c],[0,.204,0,.109,.032,.082,0xc84350],
            [.092,.08,0,.063,.127,.074,0xab273c,-.49],[0,-.014,0,.168,.066,.108,ivory]]
        };
        gift=batch(parts[a.gift],shapes.box(1,1,1),new T.MeshLambertMaterial({emissive:0x321c11}));
        gift.name='Offering '+a.gift;
      }
      const smooth=T.MathUtils.smoothstep;
      gift.visible=true;
      gift.scale.setScalar(gentle?1:smooth(a.beat,0,.26)*(1-smooth(a.beat,2.23,2.56)));
      palmWorld(hand,gift.position).sub(g.position);
      if(a.gift==='scarf'){
        palmWorld(left,other).sub(g.position).sub(gift.position);
        gift.position.addScaledVector(other,.5);
        gift.scale.x*=other.length()+.12;
        gift.quaternion.setFromUnitVectors(axis,other.normalize());
      }else hand.getWorldQuaternion(gift.quaternion);
    };
    const spoon=batch([
      [0,0,0,.31,.025,.034,honey],[.17,0,0,.09,.04,.082,brass]
    ],shapes.box(1,1,1),new T.MeshLambertMaterial());
    spoon.name='Uphill spoon';
    const tint=new T.Color();
    let dimmed=0;
    g.userData.omenTick=(time,gentle)=>{
      while(dimmed<candleStarts.length&&time>1.1+dimmed*.64){
        const start=candleStarts[dimmed++];
        for(let j=start;j<start+2;j++)lamps.setColorAt(j,tint.set(lit[j][6]).multiplyScalar(.085));
        lamps.instanceColor.needsUpdate=true;
      }
      const water=g.userData.pail;
      if(water){
        const tremor=gentle||time<2?0:Math.sin(22*time)*Math.sin(time*4);
        water.position.y=.27+.012*tremor;
        water.rotation.z=.1*tremor;
        water.material.emissive.setScalar(.09+.06*tremor);
      }
      const lift=gentle?1:T.MathUtils.smoothstep(time,3,5.4);
      spoon.position.set(3.15+.45*lift,.856+.28*lift,5.42);
      spoon.rotation.z=.36*lift;
      spoon.rotation.x=lift*Math.PI*2;
    };
    g.userData.omenTick(0,false);
  }
  const falloff=canvasTex(64,64,c=>{
    const grad=c.createRadialGradient(32,32,0,32,32,32);
    grad.addColorStop(0,'#17091ac9');grad.addColorStop(.7,'#180d1e69');grad.addColorStop(1,'#180d1e00');
    c.fillStyle=grad;c.fillRect(0,0,64,64);
  });
  // Reuse the furnished alarm room for the cut back inside. The contact
  // shadows and loose beams stay hidden until the kneel actually starts.
  if(L.house?.lastSeal||L.house?.family&&L.house.alarm){
    g.userData.stageSeal=()=>{
      const contact=[];
      contact.push([6.79,.055,4.12,.94,1,.84,0xffffff]);
      for(const [x,z] of [[6.71,4.13],[6.93,4.02]])contact.push([x,.056,z,.37,1,.41,0xffffff]);
      const group=new T.Group();
      const shadow=batch(contact,new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),
        new T.MeshBasicMaterial({map:falloff,transparent:true,depthWrite:false}));
      group.add(shadow);g.add(group);
      const tick=breakingRoom(group);
      return (h,gentle)=>{
        group.visible=!!h.lastSeal;
        if(group.visible)tick(h.time,gentle);
      };
    };
  }
  batch(shade,new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),
    new T.MeshBasicMaterial({map:falloff,transparent:true,depthWrite:false}));
}

// The floor of the cottage splits open: a black rift with a slow red
// ember far down in it, the boards along both lips snapped and lifted,
// pale splinters standing up, chips thrown across the rug, and dust
// rising out of the dark. Everything sits in room space above the rug.
function floorBreach(g,canvasTex){
  const grp=new T.Group();grp.name='Breach beneath the cottage';grp.visible=false;g.add(grp);
  let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
  const MAIN=[[5.72,2.89,.05],[6.48,3.7,.09],[6.14,3.89,.1],[6.91,4.08,.2],[7.22,4.03,.15],[6.86,4.55,.22],[7.62,4.81,.15],[7.39,5.14,.1],[8.9,5.94,.04]];
  const SIDE=[[[6.86,4.54,.08],[6.41,4.7,.06],[6.51,4.86,.035],[5.24,5.15,.01]],
    [[7.57,4.8,.06],[7.85,4.49,.04],[8.17,4.66,.02],[8.68,4.31,.008]],
    [[6.89,4.12,.06],[6.95,3.76,.03],[6.82,3.78,.025],[7.19,3.11,.008]]];
  /* a jagged strip along a path (the rift doubles back on itself, so
     a strip of quads, not one outline shape) */
  function poly(pts,k,jit,y,mat){
    const L=[],R=[],P=[];
    for(let i=0;i<pts.length;i++){
      const [x,z,w]=pts[i],a=pts[Math.max(0,i-1)],b=pts[Math.min(pts.length-1,i+1)];
      const th=Math.atan2(b[1]-a[1],b[0]-a[0]),nx=-Math.sin(th),nz=Math.cos(th);
      const wl=w*k*(1+jit*(rnd()-.5)),wr=w*k*(1+jit*(rnd()-.5));
      L.push([x+nx*wl,z+nz*wl]);R.push([x-nx*wr,z-nz*wr]);
      if(i<pts.length-1){
        const [x2,z2,w2]=pts[i+1],mx=(x+x2)/2,mz=(z+z2)/2,mw=(w+w2)/2*k;
        L.push([mx+nx*mw*(.55+.7*rnd()),mz+nz*mw*(.55+.7*rnd())]);R.push([mx-nx*mw*(.55+.7*rnd()),mz-nz*mw*(.55+.7*rnd())]);
      }
    }
    for(let i=0;i<L.length-1;i++){
      const a=L[i],b=L[i+1],c=R[i+1],d=R[i];
      P.push(a[0],y,a[1],b[0],y,b[1],c[0],y,c[1],a[0],y,a[1],c[0],y,c[1],d[0],y,d[1]);
    }
    const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(P,3));
    const m=new T.Mesh(geo,mat);grp.add(m);return m;
  }
  const voidMat=new T.MeshBasicMaterial({color:0x030204,side:T.DoubleSide});
  const emberMat=new T.MeshBasicMaterial({color:0x9a2228,transparent:true,opacity:.7,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide});
  const lipMat=new T.MeshBasicMaterial({color:0x24090c,side:T.DoubleSide}); /* the rug torn and singed along the split */
  /* scorched, torn edge first, then the hole, then the ember far down */
  poly(MAIN,2.1,.5,.044,lipMat);
  for(const sd of SIDE)poly(sd,1.6,.6,.045,lipMat);
  poly(MAIN,1.45,.45,.05,voidMat);
  for(const sd of SIDE)poly(sd,1.05,.5,.051,voidMat);
  poly(MAIN,.4,.9,.053,emberMat);
  /* a faint red breath on the boards round the rift */
  const haze=canvasTex(128,128,c=>{
    const r=c.createRadialGradient(64,64,0,64,64,64);
    r.addColorStop(0,'rgba(150,40,40,.55)');r.addColorStop(.45,'rgba(90,20,30,.22)');r.addColorStop(1,'rgba(40,0,10,0)');
    c.fillStyle=r;c.fillRect(0,0,128,128);
  });
  const hazeM=new T.Mesh(new T.PlaneGeometry(4.4,3.6).rotateX(-Math.PI/2),
    new T.MeshBasicMaterial({map:haze,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:.55}));
  hazeM.position.set(7.2,.056,4.45);hazeM.rotation.y=-.62;grp.add(hazeM);
  /* snapped boards along both lips, raised on the rift side */
  const wood=new T.MeshLambertMaterial({color:0xffffff});
  const pieces=[];
  for(let i=0;i<MAIN.length-1;i++){
    const [x1,z1,w1]=MAIN[i],[x2,z2,w2]=MAIN[i+1],dx=x2-x1,dz=z2-z1,len=Math.hypot(dx,dz),th=Math.atan2(dz,dx);
    const nx=-Math.sin(th),nz=Math.cos(th),w=(w1+w2)/2*1.5;
    if(w<.1)continue;
    for(const sd of [1,-1]){
      const n=Math.max(1,Math.round(len/.26));
      for(let k=0;k<n;k++){
        const u=(k+.5)/n,cx=x1+dx*u,cz=z1+dz*u,bw=.08+.04*rnd(),off=w+bw*.55;
        const px=cx+nx*off*sd,rug=Math.abs(px-7)<1.12; /* on the rug: torn wool flaps, not boards */
        if(rug){pieces.push({x:cx+nx*(w+.03)*sd,z:cz+nz*(w+.03)*sd,yaw:-th,len:len/n*(.7+.3*rnd()),bw:.05+.03*rnd(),tilt:-sd*(.3+.4*rnd()),y:.03,c:rnd(),rug});continue;}
        pieces.push({x:cx+nx*off*sd,z:cz+nz*off*sd,yaw:-th,len:len/n*(.8+.25*rnd()),bw,tilt:-sd*(.16+.26*rnd())*Math.min(1,w/.18),y:.05+.015*rnd(),c:rnd()});
      }
    }
  }
  const boards=new T.InstancedMesh(new T.BoxGeometry(1,1,1),wood,pieces.length);
  const o=new T.Object3D(),col=new T.Color();
  pieces.forEach((p,i)=>{
    o.position.set(p.x,p.y,p.z);o.rotation.set(0,p.yaw,0);o.rotateX(p.tilt);
    o.scale.set(p.len,p.rug?.008:.028,p.bw);o.updateMatrix();boards.setMatrixAt(i,o.matrix);
    boards.setColorAt(i,col.setHex(p.rug?(p.c<.5?0x4a1418:0x2c1416):p.c<.3?0x6a4128:p.c<.7?0x7e5032:0x8c5d3a));
  });
  boards.castShadow=true;grp.add(boards);
  /* splinters: pale fresh wood standing out of the lips */
  const NS=18,spl=new T.InstancedMesh(new T.BoxGeometry(1,1,1),wood,NS);
  for(let i=0;i<NS;i++){
    const a=MAIN[1+Math.floor(rnd()*(MAIN.length-3))],b=MAIN[Math.min(MAIN.length-1,MAIN.indexOf(a)+1)];
    const u=rnd(),cx=a[0]+(b[0]-a[0])*u,cz=a[1]+(b[1]-a[1])*u,th=Math.atan2(b[1]-a[1],b[0]-a[0]),sd=rnd()<.5?1:-1,w=(a[2]+b[2])/2*1.5;
    const L=.05+.12*rnd();
    o.position.set(cx-Math.sin(th)*w*sd,.06+L*.3,cz+Math.cos(th)*w*sd);
    o.rotation.set(0,-th+(rnd()-.5)*.8,0);o.rotateZ((rnd()-.5)*.9);o.rotateX(sd*(.5+.7*rnd()));
    o.scale.set(.01+.008*rnd(),L,.008+.006*rnd());o.updateMatrix();spl.setMatrixAt(i,o.matrix);
    spl.setColorAt(i,col.setHex(rnd()<.6?0xc39a70:0x9c7550));
  }
  grp.add(spl);
  /* chips flung across the floor and rug */
  const NC=40,chips=new T.InstancedMesh(new T.BoxGeometry(1,1,1),wood,NC);
  for(let i=0;i<NC;i++){
    const m=MAIN[1+Math.floor(rnd()*(MAIN.length-2))],r=.25+1.1*Math.pow(rnd(),1.6),a=rnd()*6.283;
    o.position.set(m[0]+Math.cos(a)*r,.03,m[1]+Math.sin(a)*r);o.rotation.set(rnd()*.4,rnd()*6.3,rnd()*.4);
    const s=.015+.03*rnd();o.scale.set(s*2.2,.01,s);o.updateMatrix();chips.setMatrixAt(i,o.matrix);
    chips.setColorAt(i,col.setHex(rnd()<.5?0xa8825c:0x6a4128));
  }
  grp.add(chips);
  /* dust and ash breathing up out of the dark */
  const ND=70,dp=new Float32Array(ND*3),seedD=[];
  for(let i=0;i<ND;i++){const m=MAIN[1+Math.floor(rnd()*(MAIN.length-2))];seedD.push([m[0]+(rnd()-.5)*.3,m[1]+(rnd()-.5)*.3,rnd(),.25+.5*rnd(),rnd()*6.3]);}
  const dg=new T.BufferGeometry();dg.setAttribute('position',new T.BufferAttribute(dp,3));
  const dot=canvasTex(32,32,c=>{const r=c.createRadialGradient(16,16,0,16,16,16);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=r;c.fillRect(0,0,32,32);});
  const dust=new T.Points(dg,new T.PointsMaterial({map:dot,size:.035,color:0x6e625c,transparent:true,opacity:.45,depthWrite:false}));
  dust.frustumCulled=false;grp.add(dust);
  grp.userData.tick=(t,gentle)=>{
    const k=gentle?.8:.62+.3*Math.sin(t*1.7)+.1*Math.sin(t*5.3);
    emberMat.opacity=.55*k+.15;hazeM.material.opacity=.35+.25*k;
    for(let i=0;i<ND;i++){const [x,z,ph,sp,w]=seedD[i],u=gentle?ph:(ph+t*sp*.35)%1;
      dp[i*3]=x+Math.sin(w+u*4)*.12*u;dp[i*3+1]=.06+u*.8;dp[i*3+2]=z+Math.cos(w+u*3)*.12*u;}
    dg.attributes.position.needsUpdate=true;
  };
  return grp;
}

// Elias holds the two banks of the split apart with separate hands.
// Keep every effect in room space so leaving the room releases it with
// the furniture. The old house can be revisited with no spell active.
function keeperWard(g,canvasTex){
  const ward=new T.Group();
  ward.name='Keeper seal';ward.visible=false;g.add(ward);
  const ink=canvasTex(384,384,c=>{
    c.translate(192,192);
    c.strokeStyle='#d7dbef';c.fillStyle='#eef0ff';
    c.shadowColor='#8a2a3c';c.shadowBlur=8;
    for(const r of [118,126,161,168]){
      c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.lineWidth=r===161?4:2;c.stroke();
    }
    for(let i=0;i<32;i++){
      c.save();c.rotate(i*Math.PI/16);
      if(i%4===0){
        c.beginPath();c.moveTo(0,-185);c.lineTo(10,-145);c.lineTo(0,-104);c.lineTo(-10,-145);c.closePath();c.fill();
      }else{
        c.beginPath();c.moveTo(-6,-140);c.lineTo(0,-152);c.lineTo(6,-140);
        if(i%2)c.lineTo(0,-134);
        c.lineWidth=3;c.stroke();
      }
      c.restore();
    }
    c.lineWidth=2;
    for(let i=0;i<2;i++){c.rotate(Math.PI/4);c.strokeRect(-83,-83,166,166)}
  });
  const seal=new T.Mesh(new T.PlaneGeometry(2.46,2.46).rotateX(-Math.PI/2),
    new T.MeshBasicMaterial({map:ink,transparent:true,depthWrite:false}));
  seal.position.set(6.94,.062,4.32);ward.add(seal);
  // Gold strands follow the actual gloved hands even as Elias turns to
  // speak. A bound wrist carries three turns of red measuring thread.
  const count=14,mat=new T.MeshBasicMaterial({color:0xd6ddff});
  const strands=new T.InstancedMesh(new T.CylinderGeometry(.008,.008,1,5),mat,count*2);
  const knots=new T.InstancedMesh(new T.TorusGeometry(.055,.008,5,20),new T.MeshBasicMaterial({color:0xd63041}),6);
  knots.name='Wrist bindings';
  const silk=new T.Color();
  for(let i=0;i<6;i++)knots.setColorAt(i,silk.setScalar([.76,1,.54][i%3]));
  const shards=new T.InstancedMesh(new T.OctahedronGeometry(1),new T.MeshBasicMaterial(),18);
  const obj=new T.Object3D(),tint=new T.Color();
  for(const batch of [strands,knots,shards]){
    batch.frustumCulled=false;batch.instanceMatrix.setUsage(T.DynamicDrawUsage);ward.add(batch);
  }
  for(let i=0;i<shards.count;i++)shards.setColorAt(i,tint.setHex(i%3?0x301e49:0xd1c4ff));
  const origin=new T.Vector3(),dest=new T.Vector3(),v=new T.Vector3(),prev=new T.Vector3();
  const axis=new T.Vector3(0,1,0),normal=new T.Vector3(0,0,1);
  function bind(hand,slot){
    hand.getWorldPosition(origin).sub(g.position);
    hand.getWorldQuaternion(obj.quaternion);
    obj.quaternion.multiply(turn);
    // Wrap the sleeve, even when the wrist turns in toward the chest.
    if(!slot&&hand.parent){
      hand.parent.getWorldPosition(v).sub(g.position);
      obj.quaternion.setFromUnitVectors(normal,v.sub(origin).normalize().negate());
    }
    const size=slot?.84:1.12;
    obj.scale.setScalar(size);
    v.copy(normal).applyQuaternion(obj.quaternion);
    for(let i=0;i<3;i++){
      obj.position.copy(origin).addScaledVector(v,size*(i*.021-.043));
      obj.updateMatrix();knots.setMatrixAt(slot*3+i,obj.matrix);
    }
  }
  const turn=new T.Quaternion().setFromUnitVectors(normal,axis);
  function strand(hand,side,t,radius){
    palmWorld(hand,origin).sub(g.position);
    dest.set(6.94+side*.71,.072,4.32+side*.29);
    prev.copy(origin);
    obj.scale.set(radius,1,radius);
    for(let i=1;i<=count;i++){
      const u=i/count,bend=Math.sin(u*Math.PI);
      v.lerpVectors(origin,dest,u);
      v.x+=side*bend*(.12+.025*Math.sin(t*3+u*7));
      v.y+=.09*bend;
      obj.position.lerpVectors(prev,v,.5);
      prev.subVectors(v,prev);
      obj.scale.y=prev.length()+.001;
      obj.quaternion.setFromUnitVectors(axis,prev.normalize());
      obj.updateMatrix();strands.setMatrixAt((side<0?0:count)+i-1,obj.matrix);
      prev.copy(v);
    }
  }
  return (h,hero,left,right,gentle)=>{
    ward.visible=!!(h?.alarm&&left&&right&&h.people[0]?.name==='Elias');
    if(!ward.visible)return;
    const t=gentle?0:h.time,bound=h.mem.thread===3;
    seal.visible=bound;seal.rotation.y=gentle?0:.07*Math.sin(t*1.6);
    seal.material.opacity=(bound?.24:.13)+.03*Math.sin(t*3.2);
    const finish=h.sealPose?.close||0;
    strands.visible=shards.visible=finish<1;
    mat.color.setHex(h.lastSeal?0xffcf77:0xd6ddff);
    seal.material.color.setHex(h.lastSeal?0xffcc71:0xffffff);
    if(h.lastSeal){
      seal.material.opacity=.45+.39*(h.sealPose?.breath||0)-.34*finish;
      seal.scale.setScalar(1-.28*finish);
    }
    else seal.scale.setScalar(1);
    knots.visible=bound&&!!hero;
    knots.count=h.lastSeal?3:6;
    if(knots.visible){
      bind(left,0);bind(hero,1);knots.instanceMatrix.needsUpdate=true;
    }
    if(finish===1)return;
    strand(left,1,t,1-finish);strand(right,-1,t,1-finish);
    strands.instanceMatrix.needsUpdate=true;
    for(let i=0;i<shards.count;i++){
      const u=(i*.618+t*.37)%1,k=Math.sin(Math.PI*u)*(.019+.013*(i%3));
      const side=Math.sin(i*11),x=6.94+.32*side+.16*Math.sin(i);
      obj.position.set(x,.09+u*(bound?.34:.72),4.3+.57*side);
      obj.rotation.set(i+t*.4,i*3,t+i);
      obj.scale.set(k,k*1.91,k).multiplyScalar(1-finish);obj.updateMatrix();shards.setMatrixAt(i,obj.matrix);
    }
    shards.instanceMatrix.needsUpdate=true;
  };
}

// A single articulated sash and a rope with fixed GPU storage. The same
// room can be visited before and after the alarm, including on resume.
function escapeWindow(g,canvasTex){
  const pane=new T.Mesh(new T.BoxGeometry(1.46,1.46,.045),
    new T.MeshBasicMaterial({color:0x85aed2,transparent:true,opacity:.24}));
  pane.geometry.translate(.73,0,0);pane.position.set(sealWindow[0]-.73,sealWindow[1],sealWindow[2]);g.add(pane);
  const bars=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshLambertMaterial({color:0x583427}),6);
  const o=new T.Object3D();
  [[.03,0,.06,1.46],[.73,0,.057,1.46],[1.43,0,.06,1.46],[.73,-.7,1.46,.06],[.73,.7,1.46,.06],[.73,0,1.46,.06]].forEach(([x,y,w,h],i)=>{
    o.position.set(x,y,.035);o.scale.set(w,h,.062);o.updateMatrix();bars.setMatrixAt(i,o.matrix);
  });
  pane.add(bars);
  g.userData.sashGlass=pane.material;
  const west=pane.clone();west.position.x=3.27;g.add(west);
  const latch=new T.Mesh(new T.BoxGeometry(.21,.066,.064),new T.MeshBasicMaterial({color:0xffd589}));
  latch.position.set(1.35,0,.094);pane.add(latch);
  const cord=new T.InstancedMesh(new T.CylinderGeometry(.016,.016,1,6),new T.MeshBasicMaterial(),24);
  cord.frustumCulled=false;cord.name='Measuring thread';g.add(cord);
  const start=new T.Vector3(),end=new T.Vector3(),prev=new T.Vector3(),next=new T.Vector3(),dir=new T.Vector3(),up=new T.Vector3(0,1,0);
  const red=new T.Color(0xff4550),amber=new T.Color(0xffec95),tint=new T.Color();
  let ward;
  g.userData.escapeTick=(dt,h,hero,keeper,right,gentle)=>{
    if(h)g.userData.omenTick?.(h.lastSeal?8:h.time,gentle);
    if(h?.alarm&&!ward)ward=keeperWard(g,canvasTex);
    ward?.(h,hero,keeper,right,gentle);
    pane.visible=true;
    // Open away from the player so the latch never sweeps through their head.
    const target=h?.escape==='open'||h?.lastSeal?1.56:0;
    pane.rotation.y+=(target-pane.rotation.y)*(gentle||h?.lastSeal||h?.climb?1:1-Math.exp(-9*dt));
    latch.rotation.z=pane.rotation.y;
    cord.visible=!h?.lastSeal&&!!((h?.drill||h?.alarm&&h.mem.thread===3)&&hero&&keeper);
    if(!cord.visible)return;
    if(h.drill){
      palmWorld(hero,start).sub(g.position);
      palmWorld(keeper,end).sub(g.position);
    }else{
      // The final binding passes around both wrists, leaving hands free.
      hero.getWorldPosition(start).sub(g.position);
      keeper.getWorldPosition(end).sub(g.position);
    }
    let sag=Math.min(.32,start.distanceTo(end)*.12,start.y*.65,end.y*.65);
    const age=h.drill&&h.pullAt!=null?h.time-h.pullAt:-1;
    const replyAge=age-(h.replyAt||0);
    if(age>=0&&!gentle){
      const pull=t=>t>0&&t<.32?Math.sin(t*9.817):0;
      sag*=1-.92*(pull(age)+(h.drill===3?pull(replyAge)+pull(replyAge-replyGap):0));
    }
    // Keep the knot on the bound wrist. Give the thread a little slack
    // around the right elbow and cape as the child turns through the sash.
    const sash=h.farewellTime!=null;
    prev.copy(start);
    for(let i=1;i<=cord.count;i++){
      const t=i/cord.count;
      next.lerpVectors(start,end,t);next.y-=4*t*(1-t)*sag;
      if(sash){
        const u=Math.min(1,i/6),slack=u*(2-u)*(1-t);
        next.x+=.81*slack;
        next.z+=.16*slack;
        next.y-=.24*slack;
      }
      dir.subVectors(next,prev);
      // Send light along the cord, then return two pulses from his hand.
      // Under reduced motion keep a pair of gold knots in fixed positions.
      let shine=0;
      if(age>=0){
        if(gentle)shine=i===6||h.drill===3&&replyAge>=0&&i===9?1:0;
        else{
          const gap=Math.min(Math.abs(t-age/.43),h.drill===3?
            Math.min(Math.abs(1-t-replyAge/.4),Math.abs(1-t-(replyAge-replyGap)/.4)):2);
          shine=Math.max(0,1-gap*5);
        }
      }
      cord.setColorAt(i-1,tint.copy(red).lerp(amber,shine));
      const width=sash?.68:1+shine*1.85;
      o.position.lerpVectors(prev,next,.5);o.scale.set(width,dir.length()+.002,width);
      o.quaternion.setFromUnitVectors(up,dir.normalize());o.updateMatrix();cord.setMatrixAt(i-1,o.matrix);
      prev.copy(next);
    }
    cord.instanceMatrix.needsUpdate=cord.instanceColor.needsUpdate=true;
  };
}

// Dust and steam share one reusable transparent batch. The window light
// falls across the boards under the characters and stays off the walls.
// One woven panel from the bridge to the keeper's sun. Reuse the existing
// rug texture and its mipmaps, including the narrow stitched selvedges.
function bridgeRunner(c,w,h,diamond){
  const wool='#3a1d20',indigo='#1b1820',gold='#8a6646',pale='#c4b29a'; /* old wool, darkened by smoke and boots */
  c.fillStyle=wool;c.fillRect(0,0,w,h);
  const stitch=(points,col,width)=>{
    c.beginPath();
    for(const [x,y] of points)c.lineTo(x,y);
    c.strokeStyle=col;c.lineWidth=width;c.stroke();
  };
  const disc=(x,y,r,color)=>{
    c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=color;c.fill();
  };
  for(const [inset,color] of [[4,gold],[9,indigo],[29,gold],[34,'#562827']]){
    c.fillStyle=color;c.fillRect(inset,inset,w-2*inset,h-2*inset);
  }
  for(let i=0;i<3;i++){
    const y=152+232*i;
    for(const [r,color] of [[95,indigo],[87,gold],[82,wool],[74,indigo]])diamond(128,y,r,color);
    if(i===0){
      for(let j=0;j<16;j++){
        const a=j*Math.PI/8;
        stitch([27,j%2?36:46].map(r=>[128+r*Math.sin(a),y+r*Math.cos(a)]),gold,5);
      }
      disc(128,y,23,pale);disc(128,y,18,'#6e3326');diamond(128,y,14,pale);
    }else if(i===1){
      // The crossing reflected in three currents.
      stitch([[78,y],[107,y-19],[149,y-19],[178,y]],pale,7);
      for(const x of [100,156])stitch([[x,y+9],[x,y-27]],gold,5);
      for(let j=0;j<3;j++){
        const d=y+12+j*10,l=34-j*8;
        stitch([[128-l,d],[121,d+3],[138,d-2],[128+l,d]],'#566f6b',4);
      }
    }else{
      disc(128,y,36,pale);disc(142,y-12,31,indigo);diamond(147,y-9,10,gold);
    }
    for(const side of [-1,1]){
      for(const dir of [-1,1]){
        const x=128+side*65,z=y+dir*64;
        for(let j=0;j<3;j++){
          const t=z+j*10,r=10+j*4;
          stitch([[x-r,t],[x,t-14],[x+r,t]],'#41303c',7);
          stitch([[x-r,t],[x,t-14],[x+r,t]],'#7d5a3e',3);
        }
      }
    }
  }
  for(let y=21;y<h-12;y+=21)for(const x of [19,w-19]){
    diamond(x,y,7,gold);diamond(x,y,3,wool);
  }
  for(let y=268;y<=500;y+=232)for(const x of [65,191]){
    diamond(x,y,20,indigo);diamond(x,y,14,gold);diamond(x,y,9,wool);
  }
  for(let i=0;i<h;i+=3){
    c.fillStyle=i%9?'#190e2236':'#ffd69722';c.fillRect(0,i,w,1);
  }
  c.fillStyle='#1c141f1f';
  for(let x=0;x<w;x+=4)c.fillRect(x,0,1,h);
  /* wear: a path trodden pale down the middle, dark at the edges, and a scorch near the hearth end */
  const tread=c.createLinearGradient(0,0,w,0);tread.addColorStop(0,'#0a050a66');tread.addColorStop(.3,'#00000000');tread.addColorStop(.5,'#d8c4a812');tread.addColorStop(.7,'#00000000');tread.addColorStop(1,'#0a050a66');
  c.fillStyle=tread;c.fillRect(0,0,w,h);
  for(let i=0;i<70;i++){const x=(Math.sin(i*12.9)*.5+.5)*w,y=(Math.sin(i*78.2)*.5+.5)*h;c.fillStyle=i%3?'#0c06081c':'#cbb59914';c.fillRect(x,y,4+8*(i%4),2)}
  const burn=c.createRadialGradient(w*.62,18,0,w*.62,18,46);burn.addColorStop(0,'#0b0607aa');burn.addColorStop(1,'#0b060700');c.fillStyle=burn;c.fillRect(0,0,w,90);
}
// The cottage is closed in: a plank ceiling under the gable, both gable ends and the wall above the door.
// Every surface faces into the room and is drawn from that side only, so a camera above or in front of
// the room still looks straight in, while a camera inside sees a roof over its head and no sky.
function cottageShell(g,canvasTex){
  const E=2.6,R=4.35,W=14,H=10;
  const n=(i,k)=>Math.sin(i*12.9898+k*78.233)*.5+.5;
  const ceil=canvasTex(512,256,(c,w,h)=>{
    c.fillStyle='#2a1b16';c.fillRect(0,0,w,h);
    for(let i=0;i<64;i++){const x=i*8;c.fillStyle=['#2f1f19','#2a1a15','#33221b'][i%3];c.fillRect(x,0,7,h);c.fillStyle='#140b09';c.fillRect(x+7,0,1,h);}
    for(let i=0;i<120;i++){c.fillStyle='#0d07061f';c.fillRect(n(i,1)*w,n(i,2)*h,1,10+20*n(i,3))}
    for(let r=0;r<=7;r++){const x=r/7*w;c.fillStyle='#140c0a';c.fillRect(x-9,0,18,h);c.fillStyle='#4a3022';c.fillRect(x-7,0,14,h);c.fillStyle='#5a3a28';c.fillRect(x-7,0,4,h);}
    const soot=c.createLinearGradient(0,0,0,h);soot.addColorStop(0,'#00000000');soot.addColorStop(1,'#0a0505b0');c.fillStyle=soot;c.fillRect(0,0,w,h);
    c.fillStyle='#3b261c';c.fillRect(0,h-14,w,14);c.fillStyle='#140c0a';c.fillRect(0,h-15,w,2);
  });
  const plaster=canvasTex(128,128,(c,w,h)=>{
    c.fillStyle='#8a735c';c.fillRect(0,0,w,h);
    for(let i=0;i<220;i++){c.fillStyle=i%2?'#5c4a3a30':'#8a745e22';c.fillRect(n(i,4)*w,n(i,5)*h,3+5*n(i,6),2+3*n(i,7))}
  });
  const add=(pts,uv,tex,col)=>{
    const geo=new T.BufferGeometry(),p=[],u=[];
    for(const [a,b,c] of [[0,1,2],[0,2,3]])for(const k of [a,b,c]){p.push(...pts[k]);u.push(...uv[k])}
    geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setAttribute('uv',new T.Float32BufferAttribute(u,2));geo.computeVertexNormals();
    const m=new T.Mesh(geo,new T.MeshLambertMaterial({map:tex,color:col||0xffffff}));m.receiveShadow=true;g.add(m);return m;
  };
  const sq=[[0,0],[1,0],[1,1],[0,1]];
  add([[0,E,0],[W,E,0],[W,R,H/2],[0,R,H/2]],sq,ceil);
  add([[0,R,H/2],[W,R,H/2],[W,E,H],[0,E,H]],[[0,1],[1,1],[1,0],[0,0]],ceil);
  const tri=(pts,tex)=>{const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pts.flat(),3));
    geo.setAttribute('uv',new T.Float32BufferAttribute([0,0,.5,1,1,0],2));geo.computeVertexNormals();const m=new T.Mesh(geo,new T.MeshLambertMaterial({map:tex}));g.add(m)};
  tri([[0,E,0],[0,R,H/2],[0,E,H]],plaster);tri([[W,E,0],[W,E,H],[W,R,H/2]],plaster);
  /* the wall above the cutaway front, facing in, around the hinged exterior door */
  const front=(x0,x1,y0,y1)=>add([[x0,y0,H],[x0,y1,H],[x1,y1,H],[x1,y0,H]],[[0,0],[0,1],[1,1],[1,0]],plaster);
  front(0,6.05,1,E);front(7.95,W,1,E);front(6.05,7.95,2.2,E);
  /* the low wall below that, from inside, in the same plaster, so nothing pale shows through the cutaway */
  for(const [x0,x1] of [[0,6.05],[7.95,W]])add([[x0,0,H-.005],[x0,1,H-.005],[x1,1,H-.005],[x1,0,H-.005]],[[0,0],[0,1],[1,1],[1,0]],plaster,0xb8a894);
  wallGoods(g);cottageClutter(g,canvasTex);
}

// What hangs on the side walls of a keeper's cottage: a sedge hat and a
// straw rain cape by the boy's bed, a coil of rope, a sickle and an unlit
// paper lantern on Elias's side. Pegs are driven into the posts.
function wallGoods(g){
  const lam=(c,e=0x080503)=>new T.MeshLambertMaterial({color:c,emissive:e});
  const strawTex=(rad)=>{const cv=document.createElement('canvas');cv.width=cv.height=128;const c=cv.getContext('2d');c.fillStyle='#7c6646';c.fillRect(0,0,128,128);
    for(let i=0;i<260;i++){const a=Math.random(),x=Math.random()*128;c.strokeStyle=a<.4?'#5a4630':a<.8?'#94795a':'#3e3020';c.lineWidth=1+Math.random();c.beginPath();
      if(rad){const th=Math.random()*6.283;c.moveTo(64,64);c.lineTo(64+Math.cos(th)*64,64+Math.sin(th)*64);}else{c.moveTo(x,0);c.lineTo(x+(Math.random()-.5)*8,128);}c.stroke();}
    const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;return t;};
  const straw=new T.MeshLambertMaterial({map:strawTex(true),emissive:0x080503,side:T.DoubleSide}),strawD=new T.MeshLambertMaterial({map:strawTex(false),emissive:0x080503,side:T.DoubleSide});
  const peg=lam(0x3e281a),rope=lam(0x8a7460),iron=lam(0x55555e),paper=lam(0xcdbda4,0x24180f),rib=lam(0x2a1c16);
  const add=(geo,m,x,y,z,rx=0,ry=0,rz=0)=>{const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.rotation.set(rx,ry,rz);o.castShadow=true;g.add(o);return o;};
  const pegAt=(x,y,z,dir)=>add(new T.CylinderGeometry(.018,.022,.14,6),peg,x+dir*.07,y,z,0,0,Math.PI/2);
  /* west wall, between the bed and the shelf */
  pegAt(0,1.86,4.3,1);
  add(new T.ConeGeometry(.34,.13,20,1,true),straw,.1,1.66,4.3,0,0,-Math.PI/2+.12);
  add(new T.TorusGeometry(.33,.012,4,24),strawD,.075,1.66,4.3,0,Math.PI/2,0);
  pegAt(0,1.9,5.08,1);
  for(let r=0;r<3;r++){ /* the cape: three tiers of straw, each flaring out over the next, ragged at the hem */
    const top=.1+r*.1,bot=.24+r*.1,h=.36;
    const m=add(new T.CylinderGeometry(top,bot,h,14,1,true,0,Math.PI),strawD,.02+r*.01,1.78-r*.22,5.08,0,0,0);
    m.scale.set(.32,1,1);
  }
  /* east wall */
  pegAt(W0,1.82,4.6,-1);
  for(let k=0;k<3;k++)add(new T.TorusGeometry(.17-k*.012,.024,6,22),rope,W0-.08-k*.015,1.6-k*.03,4.6,0,Math.PI/2,0);
  pegAt(W0,1.78,5.35,-1);
  add(new T.BoxGeometry(.03,.42,.045),peg,W0-.07,1.55,5.35,0,0,.05);
  add(new T.TorusGeometry(.13,.014,4,16,Math.PI*1.1),iron,W0-.07,1.34,5.43,0,Math.PI/2,Math.PI*.15);
  /* the lantern hangs on a cord from a hook, unlit */
  add(new T.CylinderGeometry(.004,.004,.32,4),rib,W0-.16,2.02,6.6);
  add(new T.BoxGeometry(.16,.02,.02),peg,W0-.08,2.18,6.6);
  add(new T.CylinderGeometry(.11,.11,.3,14),paper,W0-.16,1.71,6.6);
  for(const y of [1.57,1.85])add(new T.CylinderGeometry(.115,.115,.03,14),rib,W0-.16,y,6.6);
  for(let i=0;i<4;i++)add(new T.TorusGeometry(.112,.004,3,14),rib,W0-.16,1.63+i*.055,6.6,Math.PI/2,0,0);
}
const W0=14;

// The small things that make the cottage lived in: split wood stacked
// by the hearth, a kindling basket, straw sandals left at the door, a
// water bucket with its dipper, ash on the boards, and cobwebs where the
// firelight never reaches.
function cottageClutter(g,canvasTex){
  const lam=c=>new T.MeshLambertMaterial({color:c});
  const o=new T.Object3D(),col=new T.Color();
  let seed=11;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
  /* split logs, five-four-three, and their pale cut ends */
  const logs=[];
  for(let r=0;r<3;r++)for(let i=0;i<5-r;i++)logs.push([9.42+(i-(4-r)/2)*.135,.07+r*.115,1.55+(rnd()-.5)*.05]);
  const logM=new T.InstancedMesh(new T.CylinderGeometry(.062,.068,.5,7),lam(0xffffff),logs.length);
  const endM=new T.InstancedMesh(new T.CircleGeometry(.058,7),lam(0xffffff),logs.length*2);
  logs.forEach(([x,y,z],i)=>{
    o.position.set(x,y,z);o.rotation.set(Math.PI/2,rnd()*3,0);o.scale.set(1,.9+.2*rnd(),1);o.updateMatrix();logM.setMatrixAt(i,o.matrix);
    logM.setColorAt(i,col.setHex(rnd()<.5?0x4a3020:0x5c3c26));
    for(const s2 of [-1,1]){o.position.set(x,y,z+s2*.252);o.rotation.set(0,s2>0?0:Math.PI,rnd()*3);o.scale.set(1,1,1);o.updateMatrix();
      endM.setMatrixAt(i*2+(s2>0?1:0),o.matrix);endM.setColorAt(i*2+(s2>0?1:0),col.setHex(0x9c7a58));}
  });
  logM.castShadow=true;g.add(logM,endM);
  /* kindling basket on the other side */
  const bask=new T.Mesh(new T.CylinderGeometry(.2,.16,.24,14,1,true),new T.MeshLambertMaterial({color:0x6e5a3e,side:T.DoubleSide}));
  bask.position.set(4.62,.12,1.75);bask.castShadow=true;g.add(bask);
  const rim=new T.Mesh(new T.TorusGeometry(.2,.014,4,18),lam(0x4e3e2a));rim.rotation.x=Math.PI/2;rim.position.set(4.62,.24,1.75);g.add(rim);
  const NK=14,kind=new T.InstancedMesh(new T.BoxGeometry(1,1,1),lam(0xffffff),NK);
  for(let i=0;i<NK;i++){const a=rnd()*6.283,r=.1*rnd();o.position.set(4.62+Math.cos(a)*r,.26+.06*rnd(),1.75+Math.sin(a)*r);
    o.rotation.set((rnd()-.5)*.9,rnd()*3,(rnd()-.5)*.9);o.scale.set(.018,.32+.12*rnd(),.018);o.updateMatrix();kind.setMatrixAt(i,o.matrix);kind.setColorAt(i,col.setHex(rnd()<.5?0x7a6040:0x5a4230));}
  g.add(kind);
  /* straw sandals by the door, one pair neat, one kicked aside */
  const sole=new T.Shape();sole.absellipse(0,0,.055,.12,0,Math.PI*2);
  const sg=new T.ExtrudeGeometry(sole,{depth:.018,bevelEnabled:false}).rotateX(-Math.PI/2);
  const straw=lam(0x8a7452),cord=lam(0x3a1e18);
  for(const [x,z,ry] of [[6.22,9.2,.05],[6.36,9.22,-.04],[8.55,9.05,.7],[8.72,9.3,-.3]]){
    const m=new T.Mesh(sg,straw);m.position.set(x,.004,z);m.rotation.y=ry;m.castShadow=true;g.add(m);
    const t=new T.Mesh(new T.TorusGeometry(.04,.006,4,12,Math.PI),cord);t.position.set(x,.022,z-.04);t.rotation.set(0,ry,0);g.add(t);
  }
  /* bucket and dipper by the brew table */
  const stave=new T.Mesh(new T.CylinderGeometry(.19,.16,.32,16,1,true),new T.MeshLambertMaterial({color:0x5e4028,side:T.DoubleSide}));
  stave.position.set(12.1,.16,5.85);stave.castShadow=true;g.add(stave);
  for(const y of [.05,.27]){const h=new T.Mesh(new T.TorusGeometry(y<.1?.165:.185,.008,4,20),lam(0x2e2a2a));h.rotation.x=Math.PI/2;h.position.set(12.1,y,5.85);g.add(h);}
  const water=new T.Mesh(new T.CircleGeometry(.18,16).rotateX(-Math.PI/2),new T.MeshLambertMaterial({color:0x10141c,emissive:0x05070a}));water.position.set(12.1,.27,5.85);g.add(water);g.userData.pail=water;
  const dip=new T.Mesh(new T.CylinderGeometry(.008,.008,.42,5),lam(0x6a4a30));dip.position.set(12.0,.36,5.85);dip.rotation.z=.55;g.add(dip);
  const cup=new T.Mesh(new T.CylinderGeometry(.045,.04,.06,10),lam(0x5a3e28));cup.position.set(12.18,.27,5.85);g.add(cup);
  /* ash and spent embers on the boards in front of the hearth */
  const ash=canvasTex(128,64,(c,w,h)=>{c.clearRect(0,0,w,h);for(let i=0;i<220;i++){const x=w/2+(Math.random()-.5)*w*Math.random(),y=h*Math.random()*Math.random();
    c.fillStyle=Math.random()<.85?'rgba(40,34,32,.55)':'rgba(150,140,130,.5)';c.fillRect(x,y,1+Math.random()*2,1+Math.random()*2);}});
  const ashM=new T.Mesh(new T.PlaneGeometry(3,1.2).rotateX(-Math.PI/2),new T.MeshBasicMaterial({map:ash,transparent:true,depthWrite:false,opacity:.8}));
  ashM.position.set(7,.012,2.05);g.add(ashM);
  /* cobwebs in the dark upper corners */
  const web=canvasTex(128,128,(c,w,h)=>{c.clearRect(0,0,w,h);c.strokeStyle='rgba(210,205,200,.28)';c.lineWidth=1;
    for(let i=0;i<9;i++){const a=i/8*Math.PI/2;c.beginPath();c.moveTo(0,0);c.lineTo(Math.cos(a)*128,Math.sin(a)*128);c.stroke();}
    for(let r=14;r<128;r+=13+Math.random()*6){c.beginPath();for(let i=0;i<=8;i++){const a=i/8*Math.PI/2,rr=r*(.92+.08*Math.sin(i*2.3));i?c.lineTo(Math.cos(a)*rr,Math.sin(a)*rr):c.moveTo(Math.cos(a)*rr,Math.sin(a)*rr);}c.stroke();}});
  const webM=new T.MeshBasicMaterial({map:web,transparent:true,depthWrite:false,side:T.DoubleSide});
  for(const [x,rz] of [[.02,0],[13.98,1]]){
    const m=new T.Mesh(new T.PlaneGeometry(.7,.7),webM);
    m.geometry.translate(.35,-.35,0);
    m.position.set(x,2.58,.02);m.rotation.set(-Math.PI/4,rz?-Math.PI/2-Math.PI/4+Math.PI:Math.PI/4,0);
    if(rz)m.scale.x=-1;g.add(m);
  }
}


// The top half of the existing light map is the four-pane footprint.
// The lower half is a feathered shaft, drawn with the floor in one mesh.
function sashLight(g,canvasTex){
  const pool=canvasTex(256,256,c=>{
    c.save();
    c.beginPath();c.rect(0,0,256,128);c.clip();
    c.shadowBlur=8;c.shadowColor='#fff';c.fillStyle='#ffffffa0';
    for(const x of [28,134])for(const y of [12,67])c.fillRect(x,y,94,48);
    c.shadowBlur=0;c.globalCompositeOperation='destination-in';
    const reach=c.createLinearGradient(0,0,0,128);
    reach.addColorStop(0,'#fff0');reach.addColorStop(.17,'#fffe');
    reach.addColorStop(.8,'#fff8');reach.addColorStop(1,'#fff0');
    c.fillStyle=reach;c.fillRect(0,0,256,128);
    c.restore();
    c.save();c.beginPath();c.rect(0,128,256,128);c.clip();
    const rays=c.createLinearGradient(0,0,256,0);
    for(const [at,a] of [[0,0],[.12,.09],[.21,.19],[.38,.13],[.49,.05],[.54,.08],[.69,.2],[.82,.14],[1,0]])
      rays.addColorStop(at,'rgba(255,255,255,'+a+')');
    c.fillStyle=rays;c.fillRect(0,128,256,128);
    const fade=c.createLinearGradient(0,128,0,256);
    fade.addColorStop(0,'#fff0');fade.addColorStop(.08,'#ffff');
    fade.addColorStop(.58,'#fff6');fade.addColorStop(1,'#fff0');
    c.globalCompositeOperation='destination-in';c.fillStyle=fade;c.fillRect(0,128,256,128);c.restore();
  });
  const material=new T.MeshBasicMaterial({map:pool,transparent:true,depthWrite:false,
    side:T.DoubleSide,blending:T.AdditiveBlending});
  material.forceSinglePass=true;
  const geo=new T.BufferGeometry(),verts=[],uv=[],indices=[];
  function strip(y,z,w,end,width,top,bottom){
    const i=verts.length/3;
    verts.push(-w,y,z,w,y,z,-width,.031,end,width,.031,end);
    uv.push(0,top,1,top,0,bottom,1,bottom);
    indices.push(i,i+2,i+1,i+1,i+2,i+3);
  }
  strip(.031,.95,.96,4.25,1.06,.995,.505);
  strip(2.22,.12,.75,4.08,1.04,.495,.005);
  strip(1.52,.12,.75,2.85,.97,.495,.005);
  geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  geo.setIndex(indices);
  // Rake both projections in the same direction, anchored at the glass.
  geo.applyMatrix4(new T.Matrix4().makeShear(0,0,0,0,-.17,0));
  for(const x of [4,10]){
    const beam=new T.Mesh(geo,material);
    beam.name='North window light';
    beam.position.x=x;g.add(beam);
  }
  return material;
}

function cottageAir(g,canvasTex){
  const light=sashLight(g,canvasTex),noon=new T.Color(0xffe8c1);
  const soft=canvasTex(64,64,c=>{
    const a=c.createRadialGradient(32,32,0,32,32,32);
    a.addColorStop(0,'#fff');a.addColorStop(.32,'#ffffff7a');a.addColorStop(1,'#ffffff00');
    c.fillStyle=a;c.fillRect(0,0,64,64);
  });
  // Firelight falls across the floorboards. The darker stripes are cast
  // by the two vertical irons on the hearth, away from the central fire.
  const spill=canvasTex(128,128,(ctx,w,h)=>{
    const glow=ctx.createRadialGradient(64,4,0,64,4,71);
    glow.addColorStop(0,'#ffb045cd');glow.addColorStop(.47,'#e766215b');
    glow.addColorStop(1,'#c53c0b00');ctx.fillStyle=glow;ctx.fillRect(0,0,w,h);
    ctx.globalCompositeOperation='destination-out';
    ctx.strokeStyle='#0007';ctx.lineWidth=4;
    for(const s of [-1,1]){
      ctx.beginPath();ctx.moveTo(64+s*19,0);ctx.lineTo(64+s*53,88);ctx.stroke();
    }
  });
  const cast=new T.Mesh(new T.PlaneGeometry(4.8,4.6).rotateX(-Math.PI/2),
    new T.MeshBasicMaterial({map:spill,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));
  cast.position.set(7,.032,4.15);cast.name='Firelight through irons';g.add(cast);
  const air=new T.InstancedMesh(new T.PlaneGeometry(),new T.MeshBasicMaterial({
    map:soft,transparent:true,depthWrite:false,blending:T.AdditiveBlending}),52);
  air.name='Kettle steam and hearth sparks';air.frustumCulled=false;
  air.instanceMatrix.setUsage(T.DynamicDrawUsage);g.add(air);
  const stamp=new T.Object3D(),color=new T.Color();
  for(let i=0;i<air.count;i++)air.setColorAt(i,color.setHex(i<14?0x746563:i<32?0xff8d32:0xebd7a8));
  g.userData.air=(t,still,day=0,clear=1,dim=0)=>{
    g.userData.yard?.(day*clear);
    light.color.setHex(0x92bbff).lerp(noon,day);
    light.opacity=(.082+.19*day)*clear;
    const glass=g.userData.sashGlass;
    if(glass){
      glass.color.setHex(0x85aed2).lerp(noon,day*.72);
      glass.opacity=.12+.065*day;
    }
    // As the seal consumes the flame, its reflection and sparks die with it.
    cast.visible=dim<1;
    cast.material.opacity=(1-dim)*(still?.51:.51+.038*Math.sin(t*7.2)+.024*Math.sin(t*4.1));
    air.visible=!still;
    if(still)return;
    for(let i=0;i<air.count;i++){
      const steam=i<14,ember=i<32;
      const f=(t*(steam?.58:ember?.79:.11)+i*.618)%1;
      const r=Math.sin(f*Math.PI)*(steam?.065+.18*f:ember?.047*(1-dim):.034);
      const broth=g.userData.broth;
      if(steam&&broth&&i<5)stamp.position.set(broth.x+.052*Math.sin(i*3+f*4),
        broth.y+.025+f*.41,broth.z+.045*Math.cos(t*1.4+i));
      else if(steam)stamp.position.set(7.17+f*.09*Math.sin(t*2+f*6),.82+f*.72,1.91+.04*Math.sin(i));
      else if(ember)stamp.position.set(6.88+.53*Math.sin(i*32)+f*.09*Math.cos(t+i),.31+f*.91,1.94);
      else stamp.position.set(7+(i%2?1:-1)*(2.45+.72*Math.sin(i)+.2*Math.cos(t+i)),.36+f*1.9,1.9+Math.sin(i*8));
      stamp.scale.set(r,r*(steam?1.72:1.24),1);stamp.rotation.x=-.43;
      stamp.updateMatrix();air.setMatrixAt(i,stamp.matrix);
    }
    air.instanceMatrix.needsUpdate=true;
  };
}

// One texture and one mesh for both beds. The blue half remembers the
// blanket from the bridge. The russet half carries the keeper's sun.
function keeperQuilts(g,canvasTex,beds){
  const cloth=canvasTex(512,288,c=>{
    function star(x,y,r,points=8){
      c.beginPath();
      for(let i=0;i<points*2;i++){
        const a=i*Math.PI/points,l=i%2?r*.37:r;
        c.lineTo(x+Math.cos(a)*l,y+Math.sin(a)*l);
      }
      c.closePath();c.fill();
    }
    for(let side=0;side<2;side++){
      c.save();c.translate(side*256,0);
      c.fillStyle=side?'#772b3e':'#20435e';c.fillRect(0,0,256,288);
      const gold='#f4c47e';
      c.strokeStyle=gold;
      for(const r of [13,18,31]){
        c.lineWidth=r===18?3:1;c.strokeRect(r,r,256-2*r,288-2*r);
      }
      c.fillStyle=gold;
      for(let i=0;i<12;i++)for(const x of [25,231])star(x,34+i*20,5,4);
      for(let i=0;i<11;i++)for(const y of [25,263])star(38+18*i,y,4,4);
      for(let i=0;i<38;i++){
        c.fillStyle=i%2?'#fdcf84':'#f7e4ba';
        star(40+(i*71)%175,46+(i*29)%103,1.6+i%3,4);
      }
      c.fillStyle=gold;
      if(side){
        star(128,117,61);
        c.fillStyle='#622735';star(128,117,37);
        c.fillStyle='#ffdc9b';star(128,117,21,4);
      }else{
        c.beginPath();c.arc(128,109,42,0,Math.PI*2);c.fill();
        c.fillStyle='#20435e';c.beginPath();c.arc(143,98,37,0,Math.PI*2);c.fill();
        c.fillStyle=gold;star(144,104,18,4);
      }
      for(let row=0;row<2;row++){
        c.fillStyle=side?(row?'#351f37':'#ac5550'):(row?'#14253d':'#41718a');
        c.fillRect(32,201+row*24,192,48-row*24);
        for(let j=0;j<9;j++){
          const x=44+j*21,h=23+16*Math.sin(j*9.4+row+j*j);
          for(let i=0;i<3;i++){
            const y=204+row*25-i*9;
            c.beginPath();c.moveTo(x-12,y);c.lineTo(x,y-h);c.lineTo(x+12,y);c.fill();
          }
        }
      }
      c.fillStyle=gold;
      for(let i=0;i<5;i++)star(88+i*20,236,i===2?10:4,4);
      for(let y=0;y<288;y+=3){
        c.fillStyle='#150c2429';c.fillRect(0,y,256,1);
        c.fillStyle='#fffad110';c.fillRect(y,0,1,288);
      }
      c.restore();
    }
  });
  const positions=[],uv=[],indices=[];
  const nx=32,nz=24;
  for(const [x,z,w,d] of beds){
    const offset=positions.length/3;
    for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){
      const u=i/nx,v=j/nz,s=2*u-1,edge=Math.abs(s);
      const drape=T.MathUtils.smoothstep(edge,.75,1);
      const fold=Math.sin(v*21+x)+.5*Math.sin(v*40);
      const tuck=Math.exp(-((v-.056)**2)*350);
      const rise=.024*Math.cos(s*11+fold*.54)+.017*Math.sin(s*24+v*5+x);
      const width=Math.min(edge*1.315,1)*w*.5+.045*drape;
      positions.push(x+Math.sign(s)*(width+.023*drape*fold),
        .756+rise+.061*tuck-.32*drape+.02*fold*drape,z+d*(v*.685-.202)+.026*Math.sin(s*8));
      uv.push(((x>7?1:0)+.003+.994*u)/2,1-v);
      if(i<nx&&j<nz){
        const a=offset+j*(nx+1)+i,b=a+nx+1;
        indices.push(a,b,a+1,b,b+1,a+1);
      }
    }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  geo.setIndex(indices);geo.computeVertexNormals();
  const blankets=new T.Mesh(geo,new T.MeshLambertMaterial({map:cloth,side:T.DoubleSide}));
  blankets.name='Bridge moon and keeper sun';blankets.receiveShadow=true;
  g.add(blankets);
}

// Paired woodcuts above the beds. Two times of day on the same crossing.
function crossingPrints(g,canvasTex){
  const map=canvasTex(512,112,c=>{
    for(let k=0;k<2;k++){
      c.save();c.translate(256*k,0);
      c.beginPath();c.rect(0,0,256,112);c.clip();
      const tint=c.createLinearGradient(0,0,0,87);
      tint.addColorStop(0,k?'#802c3e':'#16254b');tint.addColorStop(1,k?'#ffbf65':'#9ac0cc');
      c.fillStyle=tint;c.fillRect(0,0,256,112);
      c.fillStyle='#ffe0a0';
      c.beginPath();c.arc(k?161:84,40,21,0,2*Math.PI);c.fill();
      for(let i=0;i<22;i++)c.fillRect((i*79)%251,8+(i*13)%37,2,2);
      for(let j=0;j<2;j++){
        c.fillStyle=k?(j?'#843d42':'#ba6552'):(j?'#303553':'#48587b');
        c.beginPath();c.moveTo(0,112);
        for(let i=0;i<=16;i++)c.lineTo(i*16,55+15*j+12*Math.sin(i*1.33+j*2)+8*Math.cos(i*2.7));
        c.lineTo(256,112);c.fill();
      }
      c.fillStyle=k?'#d79b64':'#748da4';c.fillRect(0,84,256,28);
      c.fillStyle='#ffdc8d';
      for(let i=0;i<6;i++)c.fillRect((k?161:84)+Math.sin(i*3.72)*8-10,86+i*4,22,2);
      c.fillStyle='#181e32';
      c.beginPath();c.moveTo(0,112);c.lineTo(0,71);c.lineTo(256,71);c.lineTo(256,112);
      c.lineTo(169,112);c.bezierCurveTo(166,69,90,69,87,112);c.closePath();c.fill();
      for(const s of [-1,1]){
        const x=128+s*57;
        c.fillRect(x-8,48,16,31);
        c.beginPath();c.moveTo(x-12,49);c.lineTo(x,28);c.lineTo(x+12,49);c.fill();
        c.fillStyle='#ffd37f';c.fillRect(x-2,54,4,8);c.fillStyle='#181e32';
        for(let i=0;i<5;i++){
          const u=128+s*(77+i*12);
          for(let j=0;j<4;j++){
            const y=78-10*j;
            c.beginPath();c.moveTo(u-13,y);c.lineTo(u,y-26-14*Math.sin(i*2.5));c.lineTo(u+13,y);c.fill();
          }
        }
      }
      c.fillStyle='#ffe3a0';c.fillRect(0,69,256,2);
      for(let j=0;j<112;j+=3){c.fillStyle='#27152929';c.fillRect(0,j,256,1)}
      c.strokeStyle='#ffcf84';c.lineWidth=2;c.strokeRect(5,5,246,102);
      c.restore();
    }
  });
  const geo=new T.BufferGeometry();
  const p=[],uv=[];
  for(let i=0;i<2;i++){
    const x=2.02+9.96*i;
    for(const y of [1.54,2.42])for(const s of [-1,1]){
      p.push(x+s*1.09,y,.256);
      uv.push(i*.5+(s<0?.004:.496),y>2?1:0);
    }
  }
  geo.setAttribute('position',new T.Float32BufferAttribute(p,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  geo.setIndex([0,1,2,1,3,2,4,5,6,5,7,6]);geo.computeVertexNormals();
  const prints=new T.Mesh(geo,new T.MeshLambertMaterial({map}));
  prints.name='Crossing • moonrise and dawn';g.add(prints);
}
