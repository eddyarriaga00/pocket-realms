// Player-built furniture and bedding. Each shape is baked once and shared by
// every copy, so a crafted piece is a single draw.
import {workshop} from './joinery.js';
import {BED} from '../bed-layout.js';

const oak='#a26b40',dark='#69412b',honey='#c8915a',linen='#ead8b2',wool='#8a3147',
  rose='#a8485a',moss='#5d7148',iron='#45424c',brass='#d2a45a',clay='#b8663e',paper='#f2e8cf';

// A peg driven through a joint, proud of the face.
const peg=(k,x,y,z,color=dark)=>k.board(color,.03,.03,.03,x,y,z,{r:.008});

function mug(k,x,y,z){
  k.turned('#5f7f86',[[0,0],[.043,0],[.052,.03],[.048,.1],[.054,.11],[.044,.11],[.04,.02],[0,.02]],x,y,z,{surf:0});
  for(const [dx,dy,w,h] of [[.066,.085,.034,.014],[.082,.06,.014,.052],[.066,.035,.034,.014]])
    k.board('#5f7f86',w,h,.018,x+dx,y+dy,z,{surf:0,r:.004});
}

function table(k){
  for(let j=-1;j<=1;j++)k.board(j?oak:honey,.82,.07,.226,0,.605,j*.233);
  for(const s of [-1,1])k.board(dark,.052,.078,.7,s*.424,.602,0);
  for(const x of [-.36,.36])for(const z of [-.26,.26])k.leg(oak,x,0,z,.57,.058);
  for(const z of [-.265,.265]){
    k.board(dark,.64,.085,.035,0,.525,z);
    // Corner brackets soften the joint under the top.
    for(const s of [-1,1])k.cut(oak,[[0,0],[s*.15,0],[s*.1,-.025],[s*.035,-.055],[0,-.13]],.026,-s*.33,.482,z);
  }
  for(const x of [-.36,.36]){
    k.board(dark,.035,.085,.46,x,.525,0);
    k.board(dark,.04,.045,.5,x,.11,0);
    for(const z of [-.26,.26])peg(k,x*1.1,.525,z,honey);
  }
  k.board(dark,.7,.04,.045,0,.11,0);
  // Rows fall just outside the boards, so the drape never cuts through them.
  const run=[[-.359,.53],[-.355,.646],[-.29,.646],[-.24,.646],[.24,.646],[.29,.646],[.355,.646],[.359,.53]];
  k.cloth(2,7,(u,v)=>{
    const [z,y]=run[Math.round(v*7)];
    return [-.06+.22*u,y,z];
  },(i,j)=>j===2||j===4?linen:moss);
  mug(k,.25,.64,.06);
  k.board(paper,.2,.014,.15,-.25,.649,-.08,{ry:.22,surf:0,r:.003});
  k.turned(clay,[[0,0],[.055,0],[.1,.05],[.092,.058],[.05,.022],[0,.022]],.25,.64,-.19,{surf:0});
  for(const [x,z] of [[.225,-.195],[.275,-.18]])k.cushion('#c9452f',.052,.052,.052,x,.695,z);
}

function chair(k){
  for(const x of [-.165,.165]){
    k.leg(oak,x,0,.16,.39,.042);
    // Back posts run from floor to finial in one length.
    k.board(dark,.05,.88,.05,x,.44,-.183);
    k.turned(honey,[[0,0],[.022,0],[.02,.012],[.036,.04],[.022,.065],[0,.072]],x,.875,-.183);
    k.board(dark,.03,.035,.33,x,.14,-.01);
  }
  k.board(dark,.33,.032,.03,0,.14,.16);
  for(const z of [-.183,.183])k.board(oak,.38,.06,.045,0,.375,z);
  for(const x of [-.19,.19])k.board(oak,.045,.06,.37,x,.375,0);
  // A woven rush seat inside its frame.
  k.cloth(8,8,(u,v)=>[-.175+.35*u,.414+.016*Math.sin(Math.PI*u)*Math.sin(Math.PI*v),-.155+.35*v],
    (i,j)=>(i+j)%2?'#d5ad62':'#b88c48');
  const crest=[[-.15,0],[.15,0],[.15,.085],[.09,.105],[.045,.14],[0,.15],[-.045,.14],[-.09,.105],[-.15,.085]];
  k.cut(honey,crest,.032,0,.71,-.183);
  k.board(oak,.3,.045,.028,0,.535,-.183);
  for(const x of [-.075,0,.075])k.leg(oak,x,.54,-.183,.18,x?.019:.025);
}

function bench(k){
  for(const [z,color] of [[-.09,oak],[.09,honey]])k.board(color,.95,.072,.176,0,.402,z);
  // Trestle ends with an arched foot, their tenons showing through the seat.
  const end=[[-.165,0],[-.085,0],[-.055,.07],[0,.095],[.055,.07],[.085,0],[.165,0],[.125,.11],[.09,.2],[.14,.37],[-.14,.37],[-.09,.2],[-.125,.11]];
  for(const x of [-.36,.36]){
    k.cut(dark,end,.062,x,0,0,{ry:Math.PI/2});
    for(const z of [-.075,.075])k.board(dark,.055,.012,.035,x,.44,z,{r:.004});
    peg(k,x*1.13,.18,0,honey);
  }
  k.board(oak,.81,.065,.036,0,.18,0);
  k.cushion(wool,.25,.052,.34,.18,.46,0);
  for(const x of [.09,.27])k.board(brass,.018,.01,.31,x,.484,0,{surf:0,r:.003});
}

function shelf(k){
  const side=[[-.17,0],[.17,0],[.17,.09],[.12,.14],[.125,1.22],[.17,1.3],[.15,1.36],[-.17,1.36]];
  for(const x of [-.424,.424])k.cut(dark,side,.048,x,0,-.28,{ry:-Math.PI/2});
  for(let i=0;i<6;i++)k.board(i%2?dark:'#754830',.134,1.24,.026,-.335+i*.134,.72,-.432,{r:.006});
  for(const y of [.14,.55,.94])k.board(honey,.81,.045,.3,0,y,-.28);
  k.board(dark,.8,.1,.026,0,.068,-.16);
  k.board(oak,.93,.055,.34,0,1.37,-.28);
  k.board(honey,.96,.025,.37,0,1.405,-.28,{r:.008});
  k.cut(oak,[[-.34,0],[.34,0],[.22,-.05],[.08,-.035],[0,-.065],[-.08,-.035],[-.22,-.05]],.024,0,1.345,-.135);
  // Books lean on one another; crocks, linen and herbs fill the gaps.
  const bindings=['#8e3541','#416780','#55724a','#b07d3c','#6a4b73'];
  for(const [y,x0,n] of [[.562,-.34,5],[.962,.07,4]])for(let i=0;i<n;i++){
    const h=.22+.07*Math.abs(Math.sin(i*5.3+y*9)),x=x0+i*.066,lean=i===n-1?.22:0;
    k.board(bindings[(i+(y>.8?2:0))%5],.052,h,.19,x+(lean?.018:0),y+h/2,-.26,{rz:lean,surf:0,r:.008});
    for(const at of [.22,.78])k.board(brass,.056,.012,.006,x+(lean?.018:0)-Math.sin(lean)*h*(at-.5),y+h*at,-.163,{rz:lean,surf:0,r:.002});
  }
  const crock=(x,y,color,s)=>k.turned(color,[[0,0],[.055*s,0],[.085*s,.07*s],[.075*s,.15*s],[.045*s,.18*s],[.056*s,.2*s],[0,.2*s]],x,y,-.26,{surf:0,seg:10});
  crock(.2,.562,clay,1.15);crock(-.29,.962,'#50737a',1.1);crock(-.11,.962,clay,.75);
  k.cushion(linen,.22,.07,.2,.27,.197,-.25);
  k.cushion(moss,.2,.06,.19,.27,.258,-.25);
  k.turned(honey,[[0,0],[.06,0],[.13,.07],[.115,.078],[.055,.028],[0,.028]],-.22,.163,-.27);
  for(let i=0;i<5;i++)k.board(i%2?'#7c8350':'#96854f',.026,.19,.026,-.42+i*.025,1.15,-.1,{rz:(i-2)*.13,surf:0,r:.006});
  k.board(brass,.085,.022,.04,-.37,1.245,-.1,{surf:0,r:.004});
}

function chest(k){
  for(const x of [-.3,.3])for(const z of [-.19,.19])k.board(dark,.11,.075,.1,x,.035,z);
  k.board(dark,.68,.3,.44,0,.21,0);
  for(const z of [-.228,.228])for(let i=0;i<3;i++)k.board(i%2?honey:oak,.7,.1,.028,0,.112+i*.104,z);
  for(const x of [-.351,.351]){
    for(let i=0;i<3;i++)k.board(oak,.03,.1,.45,x,.112+i*.104,0);
    k.board(iron,.02,.026,.17,x*1.075,.27,0,{surf:0,r:.006});
    for(const z of [-.07,.07])k.board(iron,.02,.05,.026,x*1.06,.252,z,{surf:0,r:.006});
  }
  for(const x of [-.362,.362])for(const z of [-.232,.232])k.board(dark,.045,.34,.045,x,.23,z);
  // The domed lid is coopered from seven staves.
  const stave=(color,w,x,i,lift)=>{
    const a=(i-3)*.43,r=.222+lift;
    k.board(color,w,.036,lift?.108:.098,x,.378+r*.98*Math.cos(a),r*1.02*Math.sin(a),{rx:a*1.08,surf:lift?0:6,r:.01});
  };
  for(let i=0;i<7;i++){
    stave(i%2?honey:oak,.72,0,i,0);
    for(const x of [-.23,.23])stave(iron,.062,x,i,.02);
  }
  const cap=[[-.23,0],[.23,0],[.22,.1],[.14,.18],[0,.215],[-.14,.18],[-.22,.1]];
  for(const x of [-.33,.33])k.cut(dark,cap,.05,x,.38,0,{ry:Math.PI/2});
  k.board(dark,.76,.03,.5,0,.375,0,{r:.008});
  for(const x of [-.23,.23]){
    k.board(iron,.062,.34,.014,x,.21,.249,{surf:0,r:.004});
    for(const y of [.09,.21,.33])k.board(brass,.02,.02,.012,x,y,.26,{surf:0,r:.005});
  }
  k.board(brass,.11,.115,.022,0,.34,.255,{surf:0,r:.008});
  k.board(iron,.022,.046,.012,0,.33,.268,{surf:0,r:.003});
}

// Wool, woven borders and a plump pillow. Raised beds add a pegged frame
// with a shaped headboard. The bedroll lies straight on the ground.
function bedding(k,raised){
  const {roll,raised:frame}=BED,y=raised?.4:0;
  k.cushion(linen,.98,.17,2*roll.hl,0,y+.12,0);
  const nx=12,nz=16;
  const quilt=(u,v)=>{
    const s=2*u-1,drape=Math.max(0,(Math.abs(s)-.72)/.28);
    return [s*.508,y+.262-.165*drape*drape+.008*Math.sin(v*17+s*5)*(1-drape)+(v<.001||v>.999?-.05:0),-.36+v*1.315];
  };
  k.cloth(nx,nz,quilt,(i,j)=>i===1||i===nx-2||j===1||j===nz-3?brass:(Math.floor(i/2)+Math.floor(j/2))%2?wool:rose);
  k.cushion(linen,1.02,.095,.2,0,y+.252,-.36,{surf:0});
  k.board(moss,1.025,.014,.04,0,y+.298,-.31,{surf:0,r:.004});
  k.cushion('#f3e6c6',.74,.22,.38,0,y+.315,-.69);
  // Follow the pillow's edge subdivisions so the binding stays on the fabric.
  for(const side of [-1,1])k.cloth(1,6,(u,v)=>{
    const a=side*2/3,b=2*v-1;
    return [(a*.37+(u-.5)*.024)*(1-.07*b**4),
      y+.319+.11*(1-.56*Math.max(a**4,b**4)),-.69+b*.19*(1-.07*a**4)];
  },()=>wool);
  // The stitched diamond follows the folds of the quilt.
  for(const [half,color,lift] of [[.134,brass,.004],[.078,wool,.007]])k.cloth(4,4,(u,v)=>{
    const x=(u-v)*half,z=.22+(u+v-1)*half;
    return [x,quilt(x/1.016+.5,(z+.36)/1.315)[1]+lift,z];
  },()=>color);
  for(let i=0;i<13;i++)k.board(linen,.022,.012,.055,-.42+i*.07,y+.055,roll.hl-.035,{surf:0,r:.003});
  if(!raised)return;
  const x=frame.hw-.085,z=frame.hl-.085;
  for(const s of [-1,1]){
    k.board(oak,.07,.15,2*z,s*(x+.028),y-.02,0);
    for(const at of [-z,z])peg(k,s*(x+.068),y-.02,at*.965,honey);
  }
  for(let i=0;i<7;i++)k.board(dark,2*x,.035,.17,0,y-.04,-.78+i*.26,{r:.008});
  for(const [end,top] of [[-1,1.04],[1,.76]]){
    for(const s of [-1,1]){
      k.board(dark,.12,top-.09,.12,s*x,(top-.09)/2,end*z,{r:.024});
      k.turned(honey,[[0,0],[.062,0],[.042,.022],[.07,.062],[.045,.1],[0,.118]],s*x,top-.094,end*z);
    }
    k.board(oak,2*x,.13,.05,0,y-.03,end*z);
  }
  // Socket and guards join the glass to the turned post.
  k.turned(iron,[[.04,0],[.048,.045],[.093,.069],[.094,.091],[0,.091]],x,1.044,-z,{surf:0});
  for(const a of [1,3,5,7])
    k.board(dark,.018,.212,.018,x+Math.sin(a*Math.PI/4)*.09,1.23,-z+Math.cos(a*Math.PI/4)*.09,{r:.003});
  // Scalloped crest at the head, a lower rail and spindles at the foot.
  const crest=[[-.39,0],[.39,0],[.39,.24],[.3,.3],[.21,.29],[.12,.37],[0,.41],[-.12,.37],[-.21,.29],[-.3,.3],[-.39,.24]];
  k.cut(oak,crest,.052,0,y+.14,-z);
  k.cut(honey,[[-.07,0],[0,-.08],[.07,0],[0,.08]],.02,0,y+.38,-z+.033);
  k.board(honey,.8,.05,.06,0,y+.15,-z);
  k.board(honey,.8,.05,.06,0,y+.29,z);
  for(const at of [-.24,-.12,0,.12,.24])k.leg(oak,at,y,z,.28,.027);
}

function plant(k){
  k.turned(clay,[[0,0],[.12,0],[.18,.09],[.175,.19],[.145,.23],[.175,.255],[.15,.265],[0,.24]],0,0,0,{surf:0,seg:10});
  k.turned(linen,[[.176,0],[.183,.016],[.178,.032]],0,.15,0,{surf:0,seg:10});
  for(let i=0;i<11;i++){
    const a=i*2.4,r=.05+.01*(i%3),h=.2+.035*(i%4);
    k.cut(i%2?'#56834a':'#79a35a',[[0,0],[.06,h*.45],[0,h],[-.06,h*.45]],.008,
      r*Math.sin(a),.23,r*Math.cos(a),{ry:a,rx:.34+.08*(i%3),surf:0});
  }
  for(const [x,z,h] of [[0,0,.66],[.08,-.05,.56]]){
    k.board('#56834a',.014,h-.24,.014,x,(h+.24)/2,z,{surf:0,r:.003});
    k.cushion('#e88fa4',.085,.065,.085,x,h,z);
  }
}

function banner(k){
  const z=-.4;
  k.turned(iron,[[0,0],[.09,0],[.035,.05],[.022,.09],[.022,1.9],[0,1.9]],0,0,z,{surf:0});
  k.board(dark,.64,.045,.045,0,1.85,z+.018);
  for(const x of [-.33,.33])k.turned(brass,[[0,0],[.035,.03],[0,.06]],x,1.82,z+.018,{surf:0});
  k.cut('#a63a3c',[[-.25,0],[0,.14],[.25,0],[.25,.95],[-.25,.95]],.018,0,.88,z+.04,{surf:0});
  for(const x of [-.215,.215])k.board(brass,.025,.8,.008,x,1.41,z+.052,{surf:0,r:.002});
  for(const y of [1.73,1.14])k.board(brass,.455,.025,.008,0,y,z+.052,{surf:0,r:.002});
  k.cut(linen,[[-.11,0],[0,-.15],[.11,0],[0,.15]],.01,0,1.45,z+.055,{surf:0});
  k.cut(moss,[[-.06,-.04],[0,.085],[.06,-.04],[0,-.012]],.008,0,1.45,z+.064,{surf:0});
}

function pelt(k){
  const hide=[[0,.6],[.12,.53],[.36,.56],[.42,.45],[.28,.31],[.27,.02],[.45,-.34],[.37,-.47],[.19,-.37],[.06,-.5],[0,-.62],
    [-.06,-.5],[-.19,-.37],[-.37,-.47],[-.45,-.34],[-.27,.02],[-.28,.31],[-.42,.45],[-.36,.56],[-.12,.53]];
  k.cut('#8b8f98',hide,.025,0,.018,0,{rx:-Math.PI/2,surf:0});
  k.cut('#aaa9a8',hide.map(([x,y])=>[x*.55,y*.72]),.012,0,.034,0,{rx:-Math.PI/2,surf:0});
  k.cushion('#8b8f98',.25,.14,.24,0,.09,-.6);
  for(const x of [-.08,.08])k.cut('#777d89',[[-.045,0],[.045,0],[0,.09]],.035,x,.085,-.62,{surf:0});
}

const SHAPES={table,chair,bench,shelf,chest,plant,banner,pelt,
  bedroll:k=>bedding(k,false),hbed:k=>bedding(k,true)};
const cache=new Map();
export const CRAFTED=Object.keys(SHAPES);
export function furnishing(name){
  let g=cache.get(name);
  if(!g){const k=workshop();SHAPES[name](k);cache.set(name,g=k.build())}
  return g;
}
