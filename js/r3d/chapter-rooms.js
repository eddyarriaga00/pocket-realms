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
  function candle(x,y,z){
    rod(x,y+.024,z,.105,.048,brass);rod(x,y+.149,z,.056,.226,ivory);
    glow(x,y+.313,z,.064,.101,.054,0xffb63b,.16);
    glow(x,y+.294,z+.024,.039,.065,.043,0xfffbd7);
  }
  function bottle(x,y,z,c,h=.32){
    rod(x,y+h*.32,z,.11,h*.64,c);rod(x,y+h*.73,z,.063,h*.28,c);
    rod(x,y+h*.96,z,.057,h*.17,honey);rod(x,y+h*.33,z,.113,.067,ivory);
  }
  function bench(x,z,w,d,h){
    for(const sx of [-1,1])for(const sz of [-1,1]){
      const u=x+sx*(w/2-.14),v=z+sz*(d/2-.14);
      box(u,h/2,v,.13,h,.13,oak);box(u,.12,v,.16,.071,.16,brass);
    }
    box(x,h-.14,z,w-.15,.18,d-.15,edge);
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
  const rug=new T.Mesh(new T.PlaneGeometry(2.68,7.51).rotateX(-Math.PI/2),new T.MeshLambertMaterial({map:carpet}));
  rug.position.set(7,.018,5.55);rug.receiveShadow=true;g.add(rug);
  for(let i=0;i<34;i++)box(5.72+i*.078,.021,9.351,.038,.009,.098,ivory);

  // Tall timber gable behind the conversation camera's horizon.
  box(7,4.21,-.12,14,3.52,.2,0x392329);
  for(let i=0;i<7;i++){
    box(1+i*2,3.57,.025,1.91,2.04,.12,0x674235);
    for(const s of [-1,1])box(1+i*2+s*.47,3.21,.11,.105,1.66,.14,oak,s*.65);
  }
  for(let i=0;i<=7;i++){
    box(i*2,1.3,.09,.145,2.6,.19,oak);
    box(i*2,2.32,.136,.22,.21,.21,honey);
  }
  for(const y of [.18,.78,2.49]){
    box(7,y,.104,14,.14,.21,edge);
    for(const x of [.07,13.93])box(x,y,5,.15,.14,10,oak);
  }
  for(const side of [-1,1]){
    const x=7+side*3;
    box(x,1.55,.16,1.79,1.72,.1,edge);
    for(let j=-1;j<=1;j++){
      for(let k=0;k<3;k++)glow(x+j*.46,1.075+k*.47,.224,.411,.417,.036,
        cottage||school||clinic?[0xa2dfed,0x7ec7eb,0x638ac5][k]:[0xffca75,0xffad58,0xff8544][k]);
    }
    for(const a of [-1,1]){
      box(x+a*.803,1.54,.31,.22,1.51,.18,accent);
      box(x+a*.803,1.27,.32,.25,.078,.19,brass);
      box(x,1.54,.28,.056,1.03,.063,brass,a*.775);
    }
    box(x,.776,.31,1.9,.12,.47,honey);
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
      if(i%2===0)rod(u+i*.146,.858-Math.abs(i)*.026,9.392,.073,.112,wash?ivory:0xe15838);
    }
    shadow(u,9.39,.89,.86);
    for(let i=0;i<6;i++){
      box(7+s*1.515,.019,2.23+i*1.27,.111,.017,.111,brass,.785);
    }
  }
  for(const [id,x,z,w,d] of L.pieces){
    shadow(x,z,w*1.55,d*1.58);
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
      box(x,.485,z,w-.06,.115,d-.05,accent);
      for(const s of [-1,1])box(x+s*.52,.7,z-.32,.103,1.09,.105,oak);
      for(const y of [.76,1.03])box(x,y,z-.32,1.11,.18,.074,honey);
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
      for(const side of [-1,1]){
        box(x,.328,z+.84,1.78,.13,.15,edge,side*.117);
        candle(x+side*1.24,1.75,z+.64);
      }
      box(x,2.108,z+.595,.61,.61,.109,brass,.785);
      box(x,2.108,z+.667,.464,.464,.105,accent,.785);
      glow(x,2.108,z+.731,.075,.526,.03,0xffdf94);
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
          // Sprigs of wintergreen, red rowan berries and brass curtain rings.
          for(let i=0;i<10;i++){
            const u=x+s*(.28+i*.128),y=1.76-.071*Math.sin(i*.37);
            for(const k of [-1,1])
              box(u,y+k*.055,z+.904,.179,.061,.052,k<0?0x265443:0x679057,k*s*.59);
            if(i%3===0)rod(u,y,z+.95,.041,.079,0xc43332);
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
      box(x,.52,z,w-.11,.28,d-.1,ivory);
      box(x,.72,z-d*.31,w*.69,.18,.55,0xfff1d0);
      if(cottage)beds.push([x,z,w,d]);
      else{
        box(x,.671,z+d*.14,w-.034,.098,d*.68,accent);
        for(let j=0;j<5;j++)box(x,.729,z+d*(.36-j*.094),w-.052,.023,j===0?.085:.021,j?0x462942:brass);
      }
      for(const s of [-1,1]){
        box(x+s*(w/2-.082),.571,z-d/2+.12,.135,1.14,.135,oak);
        rod(x+s*(w/2-.082),1.15,z-d/2+.12,.093,.114,brass);
      }
      box(x,.773,z-d/2+.12,w-.21,.46,.11,oak);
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
      box(x,1.05,z-d*.42,w,2.1,.12,edge);
      for(const s of [-1,1])box(x+s*(w/2-.064),1.06,z,.129,2.12,d,oak);
      for(let j=0;j<5;j++){
        const y=.18+j*.478;
        box(x,y,z,w,.089,d,j===4?honey:oak);
        if(j===4)break;
        for(let i=0;i<Math.floor((w-.28)/.239);i++){
          const u=x-w/2+.245+i*.239,v=z+d/2-.21;
          const c=inks[(i+j*3)%5],h=.255+.109*(.5+.5*Math.sin(i*71+j));
          if(clinic||wash||j===1)bottle(u,y+.05,v,c,h);
          else{
            box(u,y+h/2+.052,v,.21,h,.319,c);
            box(u,y+.119,v+.16,.19,.029,.013,brass);
          }
        }
      }
    }else if(id==='orrery'){
      for(const [r,y,h,c] of [[.96,.12,.24,edge],[.79,.265,.087,brass],[.24,.73,.916,oak],[.73,1.2,.126,brass]])
        rod(x,y,z,r,h,c);
      const shapesRing=new T.TorusGeometry(.747,.023,6,40);
      const orbit=new T.Group();orbit.position.set(x,1.94,z);g.add(orbit);spin.push(orbit);
      for(let i=0;i<3;i++){
        const ring=new T.Mesh(shapesRing,new T.MeshBasicMaterial({color:i===1?0x9eeaff:brass}));
        ring.rotation.set(.59+i*.71,.44*i,.27);orbit.add(ring);
      }
      const sun=new T.Mesh(shapes.sphere(.238,18,12),new T.MeshBasicMaterial({color:0xffda71}));
      orbit.add(sun);glows.push([x,2.64,z,'#869de1']);
    }else if(id==='wash'){
      for(const s of [-1,1]){
        const u=x+s*.52;
        rod(u,.384,z,.514,.766,oak);rod(u,.74,z,.522,.072,brass);rod(u,.786,z,.445,.02,0x75b7bb);
        for(let j=0;j<3;j++)box(u,.8+j*.06,z+.277,.53,.066,.409,j===1?accent:ivory);
      }
    }else{
      const h=id==='altar'?1.04:.82;
      bench(x,z,w,d,h);
      candle(x-w*.35,h,z-d*.24);
      if(id==='brew'){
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
        if(cottage&&!L.alone)setSupper(x,h,z);
        else{
          for(const s of L.alone?[1]:[-1,1])for(const a of wash?[-1,0,1]:[0]){
            const u=x+a*.97,v=z+s*.49;
            rod(u,h+.05,v,.233,.095,ivory);rod(u,h+.103,v,.18,.022,0xcb662c);
            rod(u+.318,h+.116,v,.074,.225,brass);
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
          for(let j=0;j<5;j++)box(x+.252*s,h+.146,z-.21+j*.083,.321,.009,.016,edge);
        }
        rod(x+.79,h+.1,z,.097,.2,0x213052);
        box(x+.85,h+.365,z,.044,.418,.041,ivory,-.37);
        if(id==='altar')glows.push([x,1.5,z,'#a9caff']);
      }
    }
  }
  if(beds.length){
    for(const [x] of beds){
      box(x,1.98,.222,2.31,1.01,.056,edge);
      for(const s of [-1,1]){
        box(x+s*1.108,1.98,.269,.052,.966,.062,honey);
        box(x,1.98+s*.459,.269,2.258,.047,.062,honey);
        for(const t of [-1,1])box(x+s*1.106,1.98+t*.459,.308,.065,.065,.029,brass,.785);
      }
    }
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
      for(const [key,id] of [['thread','ScarletSpool'],['peel','CitrusRibbon']]){
        const source=g.getObjectByName(key+' source'),detail=scene.getObjectByName(id);
        if(!source){detail.visible=false;continue}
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
      const map=canvasTex(256,160,(c,w,h)=>{
        c.drawImage(plate,0,0,w,h);
        c.fillStyle='#53291499';c.fillRect(126,0,4,h);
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
  if(L.chapter==='keeperHome'&&!L.alone){
    escapeWindow(g,canvasTex);
    // Taper each fork to a point. The pale and dark ribbons share one
    // unlit mesh, so the seal can pulse without an extra scene light.
    const xyz=[],rgb=[];
    function fork(points){
      for(const edge of [true,false]){
        const y=edge?.041:.05;
        let last;
        for(let i=0;i<points.length;i++){
          const [x,z,width]=points[i],a=points[Math.max(0,i-1)],b=points[Math.min(points.length-1,i+1)];
          const theta=Math.atan2(b[1]-a[1],b[0]-a[0]);
          const dx=Math.sin(theta)*width*(edge?1.27:1),dz=-Math.cos(theta)*width*(edge?1.27:1);
          const pair=[[x-dx,y,z-dz],[x+dx,y,z+dz]];
          if(last){
            xyz.push(...last[0],...last[1],...pair[1],...last[0],...pair[1],...pair[0]);
            for(let k=0;k<6;k++)rgb.push(...(edge?[.89,.85,1]:[.005,.002,.019]));
          }
          last=pair;
        }
      }
    }
    fork([[5.72,2.89,0],[6.48,3.7,.04],[6.14,3.89,.048],[6.91,4.08,.13],[7.22,4.03,.084],[6.86,4.55,.144],[7.62,4.81,.082],[7.39,5.14,.045],[8.9,5.94,0]]);
    fork([[6.86,4.54,.069],[6.41,4.7,.045],[6.51,4.86,.02],[5.24,5.15,0]]);
    fork([[7.57,4.8,.048],[7.85,4.49,.029],[8.17,4.66,.013],[8.68,4.31,0]]);
    fork([[6.89,4.12,.043],[6.95,3.76,.017],[6.82,3.78,.018],[7.19,3.11,0]]);
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
    geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
    const crack=new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}));
    crack.name='Breach beneath the cottage';g.userData.crack=crack;g.add(crack);
  }
  const grain=canvasTex(128,128,(c,w,h)=>{
    c.fillStyle='#fffaf3';c.fillRect(0,0,w,h);
    for(let i=0;i<52;i++){
      const y=i*2.51;
      c.strokeStyle=i%3?'#4a1c1218':'#39182b32';c.beginPath();c.moveTo(0,y);
      c.bezierCurveTo(35,y+3,63,y+7*Math.sin(i*1.64),128,y);c.stroke();
    }
  });
  batch(wood,shapes.box(1,1,1),new T.MeshLambertMaterial({map:grain}));
  batch(round,shapes.cylinder(1,1,1,12),new T.MeshLambertMaterial());
  batch(lit,shapes.box(1,1,1),new T.MeshBasicMaterial());
  const falloff=canvasTex(64,64,c=>{
    const grad=c.createRadialGradient(32,32,0,32,32,32);
    grad.addColorStop(0,'#17091ac9');grad.addColorStop(.7,'#180d1e69');grad.addColorStop(1,'#180d1e00');
    c.fillStyle=grad;c.fillRect(0,0,64,64);
  });
  batch(shade,new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),
    new T.MeshBasicMaterial({map:falloff,transparent:true,depthWrite:false}));
}

// Elias holds the two banks of the split apart with separate hands.
// Keep every effect in room space so leaving the room releases it with
// the furniture. The old house can be revisited with no spell active.
function keeperWard(g,canvasTex){
  const ward=new T.Group();
  ward.name='Keeper seal';ward.visible=false;g.add(ward);
  const ink=canvasTex(384,384,c=>{
    c.translate(192,192);
    c.strokeStyle='#ffdc94';c.fillStyle='#fff4c8';
    c.shadowColor='#ff893a';c.shadowBlur=6;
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
  const count=14,mat=new T.MeshBasicMaterial({color:0xffdc93});
  const strands=new T.InstancedMesh(new T.CylinderGeometry(.008,.008,1,5),mat,count*2);
  const knots=new T.InstancedMesh(new T.TorusGeometry(.055,.008,5,20),new T.MeshBasicMaterial({color:0xd63041}),6);
  knots.name='Wrist bindings';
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
    const size=slot?.84:1.26;
    obj.scale.setScalar(size);
    for(let i=0;i<3;i++){
      obj.position.copy(origin).addScaledVector(v.copy(normal).applyQuaternion(obj.quaternion),size*(i*.02-.039));
      obj.updateMatrix();knots.setMatrixAt(slot*3+i,obj.matrix);
    }
  }
  const turn=new T.Quaternion().setFromUnitVectors(normal,axis);
  function strand(hand,side,t){
    palmWorld(hand,origin).sub(g.position);
    dest.set(6.94+side*.71,.072,4.32+side*.29);
    prev.copy(origin);
    obj.scale.set(1,1,1);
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
    seal.rotation.y=gentle?0:.07*Math.sin(t*1.6);
    seal.material.opacity=(bound?.94:.65)+.055*Math.sin(t*3.2);
    knots.visible=bound&&!!hero;
    if(knots.visible){
      bind(left,0);bind(hero,1);knots.instanceMatrix.needsUpdate=true;
    }
    strand(left,1,t);strand(right,-1,t);
    strands.instanceMatrix.needsUpdate=true;
    for(let i=0;i<shards.count;i++){
      const u=(i*.618+t*.37)%1,k=Math.sin(Math.PI*u)*(.019+.013*(i%3));
      const side=Math.sin(i*11),x=6.94+.32*side+.16*Math.sin(i);
      obj.position.set(x,.09+u*(bound?.34:.72),4.3+.57*side);
      obj.rotation.set(i+t*.4,i*3,t+i);
      obj.scale.set(k,k*1.91,k);obj.updateMatrix();shards.setMatrixAt(i,obj.matrix);
    }
    shards.instanceMatrix.needsUpdate=true;
  };
}

// A single articulated sash and a rope with fixed GPU storage. The same
// room can be visited before and after the alarm, including on resume.
function escapeWindow(g,canvasTex){
  const outside=canvasTex(256,256,c=>{
    const sky=c.createLinearGradient(0,0,0,256);
    sky.addColorStop(0,'#222650');sky.addColorStop(.64,'#8adefc');sky.addColorStop(1,'#213455');
    c.fillStyle=sky;c.fillRect(0,0,256,256);
    c.fillStyle='#fffce1';c.beginPath();c.arc(153,69,27,0,7);c.fill();
    for(let j=0;j<2;j++)for(let i=0;i<18;i++){
      const x=i*16,y=80+44*j+30*Math.sin(21*i+6*j);
      c.fillStyle=j?'#162443':'#42648b';
      for(let k=0;k<6;k++){
        c.beginPath();c.moveTo(x,y+k*27);c.lineTo(x-14-k*3,y+k*27+47);
        c.lineTo(x+14+k*3,y+k*27+47);c.fill();
      }
    }
    for(const x of [12,48,221,242]){
      c.save();c.translate(x,0);c.rotate(.065*Math.sin(x));
      c.fillStyle='#b3cde0';c.fillRect(0,0,12,256);
      c.fillStyle='#24324e';
      for(let i=0;i<20;i++)c.fillRect(i%2*6,i*13,4+3*Math.sin(i+x),3);
      c.restore();
    }
    c.fillStyle='#ffd679';c.fillRect(122,185,5,10);
  });
  // Distant firs behind the fixed panes, with a clear sightline to the
  // opening sash when the alarm sounds. Both windows share one texture.
  const glass=new T.MeshBasicMaterial({map:outside,transparent:true,opacity:.72});
  const panes=new T.InstancedMesh(new T.PlaneGeometry(.411,.417),glass,18);
  const matrix=new T.Matrix4();
  let index=0;
  for(const x of [4,10])for(let j=-1;j<=1;j++)for(let k=0;k<3;k++){
    matrix.makeTranslation(x+j*.46,1.075+k*.47,.245);
    panes.setMatrixAt(index++,matrix);
  }
  // Sample continuous scenery across the leading rather than repeating
  // the moon in every pane.
  glass.onBeforeCompile=shader=>{
    shader.vertexShader=shader.vertexShader.replace('#include <uv_vertex>',`
      #include <uv_vertex>
      vec2 pane=instanceMatrix[3].xy;
      vMapUv=(uv+vec2((pane.x-(pane.x<7.?4.:10.))/.46+1.,(pane.y-1.075)/.47))/3.;
      if(pane.x<7.)vMapUv.x=.46*(1.-vMapUv.x);
    `);
  };
  g.add(panes);
  const view=new T.Mesh(new T.PlaneGeometry(1.49,1.47),new T.MeshBasicMaterial({map:outside}));
  view.position.set(10,1.56,.354);view.name='Birches';g.add(view);
  const pane=new T.Mesh(new T.BoxGeometry(1.46,1.46,.045),
    new T.MeshBasicMaterial({color:0x85aed2,transparent:true,opacity:.69}));
  pane.geometry.translate(.73,0,0);pane.position.set(9.27,1.56,.38);g.add(pane);
  const bars=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshLambertMaterial({color:0x583427}),6);
  const o=new T.Object3D();
  [[.03,0,.06,1.46],[.73,0,.057,1.46],[1.43,0,.06,1.46],[.73,-.7,1.46,.06],[.73,.7,1.46,.06],[.73,0,1.46,.06]].forEach(([x,y,w,h],i)=>{
    o.position.set(x,y,.035);o.scale.set(w,h,.062);o.updateMatrix();bars.setMatrixAt(i,o.matrix);
  });
  pane.add(bars);
  const latch=new T.Mesh(new T.BoxGeometry(.21,.066,.064),new T.MeshBasicMaterial({color:0xffd589}));
  latch.position.set(1.35,0,.094);pane.add(latch);
  const cord=new T.InstancedMesh(new T.CylinderGeometry(.016,.016,1,6),new T.MeshBasicMaterial(),24);
  cord.frustumCulled=false;cord.name='Measuring thread';g.add(cord);
  const start=new T.Vector3(),end=new T.Vector3(),prev=new T.Vector3(),next=new T.Vector3(),dir=new T.Vector3(),up=new T.Vector3(0,1,0);
  const red=new T.Color(0xff4550),amber=new T.Color(0xffec95),tint=new T.Color();
  let ward;
  g.userData.escapeTick=(dt,h,hero,keeper,right,gentle)=>{
    if(h?.alarm&&!ward)ward=keeperWard(g,canvasTex);
    ward?.(h,hero,keeper,right,gentle);
    pane.visible=view.visible=!!(h?.alarm||h?.drill);
    const target=h?.escape==='open'?-1.37:0;
    pane.rotation.y+=(target-pane.rotation.y)*(gentle?1:1-Math.exp(-7*dt));
    latch.rotation.z=pane.rotation.y;
    cord.visible=!!((h?.drill||h?.alarm&&h.mem.thread===3)&&hero&&keeper);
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
    if(age>=0&&!gentle){
      const pull=t=>t>0&&t<.32?Math.sin(t*9.817):0;
      sag*=1-.92*(pull(age)+(h.drill===3?pull(age-.55)+pull(age-.96):0));
    }
    prev.copy(start);
    for(let i=1;i<=cord.count;i++){
      const t=i/cord.count;
      next.lerpVectors(start,end,t);next.y-=4*t*(1-t)*sag;
      dir.subVectors(next,prev);
      // Send light along the cord, then return two pulses from his hand.
      // Under reduced motion keep a pair of gold knots in fixed positions.
      let shine=0;
      if(age>=0){
        if(gentle)shine=i===6||h.drill===3&&i===9?1:0;
        else{
          const gap=Math.min(Math.abs(t-age/.43),h.drill===3?
            Math.min(Math.abs(1-t-(age-.55)/.4),Math.abs(1-t-(age-.96)/.4)):2);
          shine=Math.max(0,1-gap*5);
        }
      }
      cord.setColorAt(i-1,tint.copy(red).lerp(amber,shine));
      const width=1+shine*1.85;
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
  const wool='#592137',indigo='#212136',gold='#d39750',pale='#ffdfa2';
  c.fillStyle=wool;c.fillRect(0,0,w,h);
  const stitch=(points,col,width)=>{
    c.beginPath();
    for(const [x,y] of points)c.lineTo(x,y);
    c.strokeStyle=col;c.lineWidth=width;c.stroke();
  };
  const disc=(x,y,r,color)=>{
    c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=color;c.fill();
  };
  for(const [inset,color] of [[4,gold],[9,indigo],[29,gold],[34,'#993f3c']]){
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
      disc(128,y,23,pale);disc(128,y,18,'#bd532f');diamond(128,y,14,pale);
    }else if(i===1){
      // The crossing reflected in three currents.
      stitch([[78,y],[107,y-19],[149,y-19],[178,y]],pale,7);
      for(const x of [100,156])stitch([[x,y+9],[x,y-27]],gold,5);
      for(let j=0;j<3;j++){
        const d=y+12+j*10,l=34-j*8;
        stitch([[128-l,d],[121,d+3],[138,d-2],[128+l,d]],'#76b3ae',4);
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
          stitch([[x-r,t],[x,t-14],[x+r,t]],'#cd884b',3);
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
}

function cottageAir(g,canvasTex){
  const pool=canvasTex(256,256,c=>{
    const soft=c.createRadialGradient(128,128,0,128,128,128);
    soft.addColorStop(0,'#ffd59288');soft.addColorStop(1,'#ff743100');
    c.fillStyle=soft;c.fillRect(0,0,256,256);
    c.shadowColor='#9edcff';c.shadowBlur=9;
    c.fillStyle='#91caff32';
    for(let i=0;i<3;i++)for(let j=0;j<3;j++)c.fillRect(58+i*49,58+j*49,41,41);
  });
  for(const s of [-1,1]){
    const patch=new T.Mesh(new T.PlaneGeometry(2.7,4.8).rotateX(-Math.PI/2),
      new T.MeshBasicMaterial({map:pool,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:.42}));
    patch.position.set(7+s*2.35,.031,2.71);patch.rotation.y=-s*.42;g.add(patch);
  }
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
  g.userData.air=(t,still)=>{
    cast.material.opacity=still?.51:.51+.038*Math.sin(t*7.2)+.024*Math.sin(t*4.1);
    air.visible=!still;
    if(still)return;
    for(let i=0;i<air.count;i++){
      const steam=i<14,ember=i<32;
      const f=(t*(steam?.58:ember?.79:.11)+i*.618)%1;
      const r=Math.sin(f*Math.PI)*(steam?.065+.18*f:ember?.047:.034);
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
