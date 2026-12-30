// Three pockets of the forest, baked once in local space. One opaque batch
// per site plus movable props, no per-object lights or additional textures.
import * as T from 'three';
import {ford} from '../eclipse/ford.js';
import {workshop} from './meadow-stops.js';
import {woodSites,woodState,woodWorld,nellReply} from '../eclipse/woodland.js';
import {woodPaths,roadStumps} from '../eclipse/woodland-layout.js';
import {walkPoint} from '../eclipse/meadow-layout.js';
import {gravelClump,gravelHash,scatterGravel} from './gravel.js';

const pine=0xce9054,dark=0x432320,wood=0x865232,ash=0x483d43,brass=0xe4a751,
  rope=0xe6bd83,rust=0xd45740,teal=0x356863,cream=0xffe8c0,slate=0x354855;
const greens=[0x789641,0x658346,0x445d32,0x91a34e],stones=[0x85807f,0x63575a,0x59555b,0x62646a];

// Workshop batches use only position and height tint, with flat normals.
// Weld the repeated corners of the two source shapes once per forest.
export function corners(shape){
  const p=shape.attributes.position,seen=new Map(),vertices=[],index=[];
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i),key=x+','+y+','+z;
    if(!seen.has(key)){seen.set(key,vertices.length/3);vertices.push(x,y,z)}
    index.push(seen.get(key));
  }
  return new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(vertices,3)).setIndex(index);
}

export function forestWaysides(terrain,glow,frost){
  const k=workshop();
  const bud=corners(k.bud),rock=corners(k.rock);
  const {cube,log,straw,loop,twig,add,beam,finish,random,pick}=k;
  const board=(...a)=>add(cube,...a);
  const root=new T.Group();
  const fixtures=[];
  function site(id){
    const {x,z}=woodSites[id],g=new T.Group();
    g.name=id;g.position.set(x,terrain(x*16,z*16),z);root.add(g);
    return g;
  }
  const yard=site('yard'),bend=site('bend'),camp=site('camp');
  function binds(x,y,z,r){
    for(let i=-1;i<=1;i++)add(log,i?rope:pine,x,y+i*.037,z,r,.041,r);
  }
  function mark(x,y,z){
    for(let i=-1;i<=1;i++)board(cream,x+i*.074,y,z,.029,.127,.016,0,0,-.28);
  }
  function lantern(x,y,z,g){
    for(const h of [-.155,.155]){
      add(log,ash,x,y+h,z,.305,.05,.305);
      add(log,brass,x,y+h+.019,z,.32,.019,.32);
    }
    for(const s of [-1,1])for(const t of [-1,1])board(ash,x+s*.103,y,z+t*.103,.023,.31,.022);
    add(rock,ash,x,y+.205,z,.327,.169,.327);
    add(loop,brass,x,y+.308,z,.115,.146,.19);
    const light=new T.Mesh(new T.CylinderGeometry(.109,.106,.285,8),glass);
    light.position.set(x,y,z);
    const halo=new T.Sprite(glowMat);
    halo.scale.setScalar(1.94);halo.position.z=.133;light.add(halo);
    g.add(light);fixtures.push(light);
  }
  const glass=new T.MeshBasicMaterial({color:0xffdfa3});
  const glowMat=new T.SpriteMaterial({map:glow,color:0xff9737,opacity:.65,transparent:true,depthWrite:false,blending:T.AdditiveBlending});
  function pot(x,y,z,c,s){
    add(straw,c,x,y+.16*s,z,.36*s,.29*s,.36*s);
    add(rock,c,x,y+.29*s,z,.386*s,.233*s,.386*s);
    add(log,c,x,y+.395*s,z,.16*s,.122*s,.16*s);
    add(log,rope,x,y+.43*s,z,.213*s,.048*s,.213*s);
    add(log,pine,x,y+.475*s,z,.136*s,.065*s,.136*s);
    add(straw,rope,x,y+.19*s,z,.37*s,.042*s,.37*s);
  }
  function supplies(){
    for(let i=-1;i<=1;i++){
      const x=i*.46,s=i===0?1.1:.92;
      add(rock,i===1?0xc3a079:0xdcbb86,x,.259*s,0,.545,.67*s,.473,0,i*.16);
      add(log,rope,x,.531*s,0,.235,.127,.235);
      binds(x,.51*s,0,.18);
      board(teal,x,.255*s,.212,.304,.189,.043,0,0,i*.075);
      mark(x,.25*s,.239);
    }
    return finish('Three cuts • winter stores');
  }
  // Elias's west garden. A deep dry space under a mossy shake roof.
  for(const s of [-1,1]){
    beam(wood,s,-.23,-.45,s,1.97,-.45,.161);
    beam(dark,s,1.31,-.45,s,1.81,.37,.104,cube);
    binds(s,1.37,-.45,.178);
    board(wood,s,.42,.214,.134,.99,.124);
    add(rock,pick(stones),s,.04,.18,.39,.27,.35);
  }
  for(let i=0;i<8;i++)board(i%2?dark:wood,0,.136+i*.198,-.595,2.06,.189,.085);
  for(const y of [.215,.976]){
    board(wood,0,y,-.124,2.17,.113,.89);
    board(pine,0,y+.025,.324,2.22,.072,.048);
  }
  for(let j=0;j<4;j++)for(let i=-4;i<=4;i++){
    const z=-.73+j*.31,x=i*.283;
    board(pick([0x4f6a71,0x4d555f,slate]),x,2-.098*j,z,.279,.052,.476,.337,0,(random()-.5)*.042);
    if(random()<.48)add(rock,pick(greens),x,2.041-.098*j,z,.33,.081,.345,.325);
  }
  board(dark,0,1.665,.419,2.64,.112,.094);
  board(pine,0,1.68,.473,2.64,.025,.028);
  mark(0,.985,.357);
  for(let i=0;i<3;i++)pot(-.73+i*.288,1.032,-.14,[rust,teal,brass][i],.72);
  for(let i=0;i<5;i++){
    const x=.11+i*.122,h=.34+random()*.19;
    beam(rope,x,1.65,.089,x,1.68-h,.108,.012,twig);
    for(let j=0;j<5;j++)add(bud,pick(greens),x+.036*(j%2?1:-1),1.76-h+j*.034,.1,.125,.173,.125,0,0,j*.241);
    add(rock,i%2?rust:0xc7a1d2,x,1.67-h,.12,.132,.141,.123);
  }
  lantern(.897,1.296,.279,yard);
  // Chopping block, axe head, kindling and a short woven herb bed.
  add(log,wood,-1.57,.208,.245,.69,.588,.69);
  add(log,pine,-1.57,.5,.245,.64,.03,.64);
  board(ash,-1.53,.57,.25,.279,.191,.087,0,.07,-.14);
  beam(pine,-1.49,.613,.251,-1.144,1.14,.261,.052);
  for(let i=0;i<14;i++){
    const x=-2.53+random()*.6,z=-.67+i*.14;
    for(const s of [-1,1])add(bud,pick(greens),x+s*.08,.224,z,.178,.58,.22,0,i,.58*s);
    add(rock,i%3?0xdf7951:cream,x,.403,z,.142,.122,.14);
    if(i%3===0)beam(wood,-1.86,-.12,z,-1.86,.36,z,.064);
  }
  for(let i=0;i<5;i++)beam(i%2?pine:wood,-1.87,.067+i*.048,-.75,-1.87,.08+i*.048,1.24,.048);
  beam(wood,-2.72,-.24,-.52,-2.72,2.28,-.52,.12);
  beam(pine,-2.89,2.27,-.52,-2.42,2.27,-.52,.082);
  binds(-2.72,2.14,-.52,.147);
  const rack=finish('Keeper’s garden');yard.add(rack);
  const stored=supplies();stored.position.set(0,.273,-.078);yard.add(stored);
  board(0xeed6a0,.18,.66,.351,.46,.321,.029,0,0,-.096);
  for(let i=0;i<3;i++)board(dark,.18,.594+i*.067,.372,.324-i*.054,.014,.012,0,0,-.096);
  const thanks=finish('In chalk');yard.add(thanks);

  // A counterfeit gate, pitched across a side track. It never closes the road.
  for(const s of [-1,1]){
    const x=1.27*s;
    beam(wood,x,-.26,-.26,x+.042*s,1.719,-.26,.2);
    add(rock,pick(stones),x,.049,-.26,.52,.334,.55);
    binds(x+.024*s,1.293,-.26,.218);
    add(rock,ash,x+.04*s,1.72,-.26,.31,.22,.302);
    board(rust,x,1.479,-.158,.227,.282,.024);
    board(brass,x,1.51,-.129,.098,.098,.02,0,0,.786);
  }
  beam(wood,-1.27,1.44,-.235,-1.72,1.44,-.235,.1,cube);
  lantern(-1.657,1.048,-.235,bend);
  beam(wood,1.27,1.44,-.235,1.72,1.44,-.235,.1,cube);
  for(let j=0;j<4;j++)board(j===1?brass:rust,1.627,1.29-.106*j,-.205,.207,.119,.039,0,.13,-.061*j);
  for(let j=0;j<5;j++)board(j%2?wood:dark,1.51,.11+j*.094,-.544,.672,.086,.532,0,.18);
  const posts=finish('Toll • stolen colors');bend.add(posts);
  board(wood,1.241,0,0,2.73,.223,.127);
  board(pine,1.241,.09,.07,2.72,.023,.021);
  for(let i=0;i<6;i++)board(rust,i*.432+.14,0,.069,.18,.219,.025,0,0,.36);
  board(dark,1.26,.019,.091,.857,.431,.059,0,0,-.058);
  mark(1.064,.03,.128);
  for(const s of [-1,1])add(rock,0xdd5264,1.46+s*.081,.01,.13,.146,.156,.077);
  add(log,brass,0,0,.076,.141,.068,.141,1.57);
  const bar=finish('The false toll');bar.position.set(-1.258,.832,-.112);bend.add(bar);
  add(log,ash,1.492,.574,-.46,.284,.21,.284);
  add(loop,brass,1.492,.68,-.46,.28,.28,.244,1.57);
  for(const s of [-1,1])add(rock,0xe44157,1.492+s*.059,.71,-.46,.124,.129,.118);
  const tin=finish('Toll tin');bend.add(tin);

  // The cache. Sagging canvas slopes, scarlet repairs and brass eyelets.
  for(const s of [-1,1]){
    for(let j=0;j<5;j++){
      const a=j/5,b=(j+1)/5;
      const drop=t=>1.75-1.65*t-.135*Math.sin(Math.PI*t);
      const u=drop(a),v=drop(b);
      board(j===4?0x803930:j%2?0x3f6661:0x446e64,s*(a+b)*.662,(u+v)/2,-.648,Math.hypot(.265,u-v)+.012,.054,1.78,0,0,s*Math.atan2(v-u,.265));
      beam(rope,s*a*1.325,u,.262,s*b*1.325,v,.262,.034);
    }
    beam(dark,0,1.83,.227,s*1.284,-.12,.23,.076);
    beam(rope,0,1.76,.248,s*1.65,.044,.469,.025);
    beam(wood,s*1.66,-.11,.476,s*1.66,.241,.476,.072);
    add(rock,pick(stones),s*1.13,.048,-.371,.545,.22,.533);
  }
  board(dark,0,.476,-1.47,1.25,1.02,.057);
  beam(wood,0,1.762,-1.74,0,1.78,.46,.102);
  binds(0,1.714,.24,.142);
  board(0x763735,0,.041,-.37,2.015,.072,1.497);
  for(const x of [-.88,.88])board(rope,x,.082,-.37,.034,.015,1.48);
  lantern(0,1.322,.268,camp);
  board(wood,-.972,.371,.38,.53,.516,.065,-.44,.25,.145);
  board(slate,-.976,.381,.42,.45,.44,.042,-.44,.25,.145);
  for(let i=0;i<4;i++)board(cream,-.98,.275+i*.067,.501-i*.032,.317-i*.021,.014,.021,-.44,.25,.145);
  for(let j=0;j<8;j++){
    const a=j*.785;
    add(rock,pick(stones),1.56+.388*Math.cos(a),.081,.99+.388*Math.sin(a),.302,.24,.27);
  }
  for(let j=0;j<4;j++)add(log,dark,1.56,.11+j*.033,.99,.124,.642,.121,1.57,j*1.35);
  camp.add(finish('The thieves’ hideout'));
  const sacks=supplies();sacks.position.set(0,.095,.022);camp.add(sacks);
  for(let j=0;j<6;j++)add(bud,j%2?0xff9525:0xff5214,random()*.34-.17,random()*.12,random()*.28-.14,.205,.374+random()*.357,.206,0,j,j*.079);
  const embers=finish('Dying embers');embers.position.set(1.56,.302,.99);
  embers.material=new T.MeshBasicMaterial({vertexColors:true});
  const fireGlow=new T.Sprite(glowMat);fireGlow.scale.setScalar(1.9);embers.add(fireGlow);camp.add(embers);
  // Worn spurs lead off the main road. Deliberately keep the wheel ruts
  // bare and let flowers and little shelves of fungus gather in pockets.
  const height=(x,z)=>terrain(x*16,z*16);
  for(const [j,path] of woodPaths.entries()){
    for(let i=0;i<15;i++){
      const [x,z]=walkPoint(path,(i+.5)/15);
      if(i%2===0)scatterGravel(add,rock,bud,height,x,z,pick(stones),.46+random()*.27,.47,random()*1.6);
      for(const s of [-1,1]){
        const u=x+.23*random(),v=z+s*(.33+.189*random());
        const tone=pick(stones),turn=random(),near=gravelClump(u,v),luck=gravelHash(u,v),g=.4+.8*near+.8*luck*luck;
        const px=u+(gravelHash(v,u)-.5)*.34;
        if(luck<.15+near)add(bud,tone,px,height(px,v)-.014*luck,v,.131*g,.088*g,.16*g,0,turn*3);
        if(i%4===0){
          for(let l=0;l<5;l++)add(bud,pick(greens),u+(l-2)*.062,height(u,v)+.138,v,.105,.397,.17,0,random(),(2-l)*.5);
          for(let n=0;n<3;n++){
            const px=u+random()*.24-.12,py=height(u,v)+.22+random()*.224;
            beam(0x58703b,px,py-.34,v,px,py,v,.02,twig);
            add(bud,j===0?cream:0xd05a46,px,py,v,.115,.123,.104);
          }
        }
      }
    }
    // The three cuts and a strip of red cloth at each fork.
    const [x,z]=walkPoint(path,.31),y=height(x,z-.59);
    const sign=j===2?1:-1;
    beam(dark,x,y-.09,z-.59,x+.08,y+1.21,z-.59,.139);
    board(wood,x+.07,y+1.074,z-.59,.681,.245,.094,0,0,sign*.06);
    board(pine,x+.07,y+1.179,z-.585,.704,.047,.127,0,0,sign*.06);
    mark(x+.071,y+1.076,z-.53);
    for(const s of [-1,1])board(0xffca4e,x+.07+sign*.252,y+1.077+s*.043,z-.527,.143,.039,.014,0,0,-sign*s*.59);
    board(rust,x+.052,y+.84,z-.527,.192,.139,.037,0,0,.14);
    board(rust,x+.093,y+.667,z-.496,.1,.273,.029,0,0,.375);
  }
  // Old stumps, shelf fungus and moss echo each other on the forest road.
  for(const [x,z] of roadStumps){
    const y=height(x,z),h=.39+random()*.44;
    add(log,dark,x,y+h*.43,z,.547,h*1.16,.536);
    add(log,pine,x,y+h,z,.492,.038,.485);
    for(let i=0;i<6;i++){
      const a=i*1.047,u=x+.58*Math.cos(a),v=z+.58*Math.sin(a);
      beam(wood,x,y+.282,z,u,height(u,v)-.055,v,.146,twig);
      add(rock,pick(greens),u,y+.041,v,.433,.151,.366);
      if(i%2===0)for(let k=0;k<3;k++){
        const fx=u+random()*.44-.2,fz=v+.18*random(),fy=height(fx,fz);
        add(log,rope,fx,fy+.135,fz,.049,.245,.051);
        add(rock,k===2?0xce6435:0xf3ac64,fx,fy+.255,fz,.172,.096,.182);
      }
    }
    for(let i=0;i<4;i++)add(rock,0xca8c54,x+.14*Math.cos(i),y+h*.38+i*.068,z+.23,.226,.071,.156);
  }
  const roadside=finish('The old logging road');root.add(roadside);
  const arrival=new T.Group();
  // A finch takes off when the child approaches the garden and perches
  // on the ridge again. Reuse a single pair of wing meshes.
  add(rock,0x99442d,0,0,0,.188,.173,.308);
  add(rock,cream,0,-.014,.067,.167,.121,.192);
  add(rock,0x4c3635,0,.092,.104,.161,.157,.165);
  add(bud,brass,0,.089,.21,.059,.054,.12);
  for(const s of [-1,1])add(bud,ash,s*.031,.015,-.161,.08,.034,.249,.32);
  const finch=finish('Garden finch');
  add(bud,0x65444a,.136,0,-.04,.305,.053,.141,0,.31);
  const wing=finish('Flight'),other=wing.clone();other.scale.x=-1;
  finch.add(wing,other);arrival.add(finch);yard.add(arrival);
  const motes=new T.InstancedMesh(new T.OctahedronGeometry(.016),new T.MeshBasicMaterial({color:0xffdd9b}),12);
  const matrix=new T.Matrix4();
  motes.frustumCulled=false;root.add(motes);
  // The two end posts stay in place even when the middle planks give way.
  // Reuse the existing kit. No lamps, textures or scene searches per frame.
  const keepsakes=new T.Group();
  keepsakes.position.set(ford.x,terrain(ford.x*16,227.6*16),ford.z+1.45);
  root.add(keepsakes);
  for(const y of [.68,1.01])add(log,brass,1.22,y,.304,.228,.054,.228);
  board(ash,1.22,1.119,.23,.05,.06,.243);
  add(loop,brass,1.22,1.073,.313,.103,.135,.203);
  add(log,0xffca4e,1.22,.85,.304,.17,.29,.17);
  for(const dir of [-1,1])board(dark,1.22+.082*dir,.85,.361,.014,.29,.014);
  const lowLamp=finish('Nell’s lamp');
  const wool=0xffedcf;
  for(let i=0;i<3;i++){
    const y=.67+i*.125;
    board(wool,1.22,y,0,.361,.051,.356);
    add(rock,wool,1.22,y,.197,.106,.104,.076);
    for(const dir of [-1,1])beam(wool,1.22,y,.194,1.22+dir*.119,y-.094,.215,.035,cube);
  }
  const knots=finish('Nell’s knots');
  beam(rope,-1.22,1.157,.105,-1.22,.94,.228,.032);
  add(rock,pine,-1.22,.864,.231,.254,.308,.228);
  for(const x of [-1.27,-1.17])add(rock,dark,x,.901,.329,.034,.039,.034);
  board(rust,-1.22,.817,.331,.083,.016,.024);
  add(log,cream,-1.22,.73,.23,.167,.032,.153);
  const cork=finish('The watcher’s float');
  keepsakes.add(lowLamp,knots,cork);
  function notice(names){
    for(let page=0;page<=(names?1:0);page++){
      const x=-1.31+page*.279,z=-.075+page*.021;
      board(0xf9d598,x,1.17,z,.327,.426,.017);
      for(let i=0;i<(page?6:3);i++)board(dark,x,1.307-i*.052,z+.011,.209-.014*(i%3),.013,.009);
      add(log,ash,x,1.351,z+.012,.031,.023,.031,Math.PI/2);
      if(!page){
        add(log,rust,x,1.073,z+.024,.131,.016,.131,Math.PI/2);
        board(cream,x,1.073,z+.036,.049,.049,.009,0,0,.785);
      }
    }
    const paper=finish(names?'The public ledger':'The free-road seal');
    bend.add(paper);return paper;
  }
  const full=notice(true),seal=notice(false);
  board(0xffdfaa,-.9,1.353,.306,.369,.331,.014,0,0,.095);
  for(let i=0;i<3;i++)board(dark,-.9,1.42-i*.063,.319,.205-.032*i,.012,.009,0,0,.095);
  add(log,rust,-.9,1.502,.317,.046,.027,.046,1.571);
  beam(rope,-.9,1.52,.315,-.92,1.65,.41,.025);
  const reply=finish('Nell’s note');yard.add(reply);
  const sites=[yard,bend,camp];
  let previous,oldDay,lower,flight=0,near=false;
  function update(P,f,t,dt,gentle,day){
    const px=P.x/16,pz=P.y/16;
    root.visible=woodWorld(f)&&Math.abs(px-441)<32&&Math.abs(pz-220)<42;
    if(!root.visible)return;
    const trail=f.errands;
    reply.visible=!!nellReply(f,day);
    keepsakes.visible=!!trail;
    lowLamp.visible=trail?.mile==='lamp'||trail?.mile==='warm';
    knots.visible=trail?.mile==='knots'||trail?.mile==='wool';
    cork.visible=trail?.thread==='tied'||trail?.thread==='kept';
    full.visible=trail?.ledger==='exposed';
    seal.visible=trail?.ledger==='shielded';
    if(lower==null||previous!==(f.woods||null)||oldDay!==day){
      previous=f.woods||null;oldDay=day;
      const state=woodState(f);
      sacks.visible=state.cache==='hidden';
      stored.visible=state.rack==='stocked';
      thanks.visible=stored.visible&&day>f.woods?.day;
      tin.visible=state.paid&&!f.woods?.refunded;
      if(lower==null)lower=state.fled.bend?1:0;
    }
    const down=f.woods?.corvinFled===true;
    if(!down||gentle)lower=+down;
    else lower=Math.min(1,lower+dt*1.8);
    bar.position.y=.832-.667*lower*lower;bar.rotation.z=-.04*lower;
    embers.visible=f.woods?.dessaFled!==true;
    if(embers.visible)embers.scale.y=gentle?1:1+.113*Math.sin(t*9)+.057*Math.cos(t*13);
    let closest=0,distance=Infinity;
    for(let i=0;i<sites.length;i++){
      const site=sites[i],d=(px-site.position.x)**2+(pz-site.position.z)**2;
      site.visible=d<23**2;
      fixtures[i].visible=d<19**2;
      if(d<distance){distance=d;closest=i}
    }
    // All of the trail decorations are under a metre and a half tall.
    // Keep this whole batch off the starting meadow and distant banks.
    roadside.visible=distance<21**2;
    motes.visible=!gentle&&frost.value<.25&&distance<8**2;
    if(motes.visible){
      const p=fixtures[closest].position,b=sites[closest].position;
      for(let i=0;i<12;i++){
        const a=i*17+t*(.68+i*.06),r=.28+.04*i;
        matrix.makeTranslation(p.x+b.x+r*Math.cos(a),p.y+b.y+.32*Math.sin(a*2.17),p.z+b.z+r*Math.sin(a));
        motes.setMatrixAt(i,matrix);
      }
      motes.instanceMatrix.needsUpdate=true;
    }
    if(yard.visible){
      const d=(px-yard.position.x)**2+(pz-yard.position.z)**2;
      if(d<5)near=true;
      else if(d>20)near=false;
      flight=gentle?0:Math.min(1,Math.max(0,flight+dt*(near?.83:-.58)));
      const beat=Math.sin(Math.PI*flight);
      arrival.position.set(-.58-2.14*flight,1.857+flight*.54+beat*1.22,.36-.88*flight);
      finch.rotation.y=-.54-1.4*beat;
      wing.rotation.z=other.rotation.z=beat*Math.sin(t*38)*.97-.67*(1-beat);
      finch.position.y=gentle?0:.014*Math.sin(t*4);
    }
  }
  return {root,update,surfaces:rack.material};
}
