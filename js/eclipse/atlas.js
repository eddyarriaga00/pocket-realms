import {bridleway} from './trails.js';
import {routeLen} from '../map.js';
// A north-up survey of the playable wards. Distances are in world tiles.
// The illustrated layer is shared by the journal-sized chart and the HUD.
import {landmarks,borough,inWard,objective,lastCart,onPractical} from './forest.js';
import {fieldStop,hallHint,fieldPaths,fieldLeg} from './first-class.js';
import {keepers,visitor} from './keepers.js';
import {roadChart,roadSites,roadLabel,valley} from './valley-chart.js';
import {inStream,crossingHint} from './ford.js';
import {collapsedHome} from './house-fall.js';

export const forestBounds=valley, wardBounds=[413,192.5,420,215];
const names={
 bridge:['Old bridge','Elias fitted a fresh plank here. Stop on the boards to hear the stream beneath your feet.'],
 mile:['Mile stone','Look for a worn marker just west of the logging road. The moss has swallowed the number.'],
 meadow:['South meadow','The road skirts the eastern edge of the long grass. Follow the ruts north to reach the bridge.'],
 cottage:['Elias’s cottage','The keeper leaves a lamp in the window for anyone fleeing the forest. The steps face south.'],
 still:['Copper still','The copper bowl holds heat long after the coals go dark. Here you can soften pitch and brew fever tea in winter.'],
 post:['Red post','The notches are a year apart. Elias tied a thread here on your twelfth birthday.'],
 loom:['Loom','The shuttle still runs between the old threads. Bring fibre here for winter weaving.'],
 beacon:['Wayside lamp','The keeper’s oath began at the last bridge. No traveller should have to find shelter in the dark.'],
 spring:['Blue spring','Even in winter, water wells up between the stones. Draw it here for the still.'],
 resin:['Pitch stump','The bark weeps sticky amber. Warm it over the still to seal a leaking roof.'],
 oath:['Red banners','Two standards mark the old road south. The stone between them bears the road keepers’ oath.'],
 chimes:['Chimes','The different lengths of glass ring at different pitches. Listen for the pattern in winter.'],
 college:['Aetheris','The examiners watch from the north doors. They weigh the district record alongside the practical examination.'],
 arlen:['Washhouse','The Arlens live above the washhouse. Two blue stitches mark a sheet for the infirmary.'],
 infirmary:['Infirmary','The fever ward is upstairs. The street door faces west, towards the well.'],
 font:['Ward well','The handle sticks halfway down. This is where the district draws drinking water.'],
 iven:['Sir Iven','A knight of the road waits east of the lamp. Speak to him about his watch.'],
 quill:['Quill','A night courier waits on the west side of the street with an undelivered letter.']
};
const entrances={cottage:[440.5,201.9],college:[416.5,193],arlen:[414.5,196.5],infirmary:[418.5,202.5],font:[415,205.5]};
// Each pin has its own photograph. The two red posts are in different districts.
export function landmarkNote(id,f){
 if(id==='post'&&!inWard(f)&&!f.seen?.measure&&!(f.dawn&&f.step===1))
   return ['Red post','Elias cuts a notch here each birthday. You stand with your heels against the wood.'];
 if(f.dawn&&f.step===1&&(id==='cottage'||id==='post')){
   const name=id==='post'?'Red post':'Elias’s cottage';
   if(f.seen?.measure)return [name,f.household?.thread||f.household?.response?
     'Return to the cottage. Elias needs help at the split boards.':
     'The red thread leads to the window. Choose Enter cottage at the door to reach Elias.'];
   if(f.supperWalk==='going')return [name,'Yesterday · Follow Elias to the cottage. Choose Recall supper at the door.'];
   return [name,'Tonight · Touch the highest notch on the red post between the lamp and the cottage.'];
 }
 if(id==='cottage'&&f.step>=2&&f.campaign&&f.edition===1&&f.mode!=='hardcore'){
   const name='Elias’s cottage',fallen=collapsedHome(f);
   if(f.step===2&&!fallen)return [name,'The cord runs from the north window to the birches. The lamp is just beyond them.'];
   // The scar is still visible on the first morning, but the door opens again.
   const open=!f.done&&!f.away&&f.line==null&&(!f.child||f.child.done);
   if(fallen){
     const porch='The floor gave way beneath the house. The porch still stands.';
     if(f.step===4)return [name,porch+(open?' Choose Inside to visit the cottage.':'')+(f.dawn?' Leave the tea by the birch lamp.':'')];
     return [name,porch+' Take shelter by the birches outside.'];
   }
   return [name,'Elias held the breach shut beneath the floor.'+
     (f.step===5&&open?' Choose Inside at the door to find your bed and keep memories in your notebook.':'')];
 }
 if(id==='cottage'&&f.dawn&&f.step>=2){
   if(f.step===2&&!f.seen?.farewell)return ['Elias’s cottage','The cord runs from the north window to the birches. The lamp is just beyond them.'];
   return ['Elias’s cottage','The floor gave way beneath the house. The porch still stands. Take shelter by the birches outside.'];
 }
 if(f.hall?.oath){
   const m=f.seen||{};
   if(id==='echo')return ['Chalk lane',m.echo?'The key fits the last mark. The stair is under the north arch.':'The line from the well crosses the lane here. Trace it with the edge of your key.'];
   if(id==='post')return ['Red post',m.soundPost?'Two notes from one strike. The second came from below the paving.':'Find Amelia’s blue knot. Fit the brass key into the groove below it.'];
   if(id==='font')return ['Ward well',m.wellTest==='slack'?'The rope went slack. The line held.':m.wellTest==='shade'?'You covered the sun. The line stayed white.':m.wellTest?'A white line led from the well to Chalk lane.':'Leo once held this handle. Compare the bucket and its shadow.'];
   if(id==='arlen')return ['Washhouse',f.hall.laundry?'Six bundles. Two blue stitches on each tally.':'Optional lead · Sort the linen at the south-west table. Elena keeps the tallies inside the fold.'];
   if(id==='infirmary')return ['Infirmary',f.hall.intake?'A seventh strip carries Daniel’s name backwards.':'Optional lead · Read the intake book at the north wall. Check who walked the children home.'];
 }
 if(id==='resin'&&f.edition===1&&f.step<2&&!f.seen?.measure)
   return ['Split larch',f.seen?.larch==='pitch'?'Elias mends the roof with amber from the old tree.':
     f.seen?.larch==='sketch'?'Your rubbing is in the notebook. Which part of the tree would you use to mend the roof?':
     f.seen?.larch?'Look for the split larch in your notebook.':
     'West of the red banners. Study the stump to draw it in your notebook.'];
 if(id==='bridge'&&f.rescue==='bridge')return ['Slate steps','The old slates are visible beneath the broken span. Cross on foot. Carts must go round by the ford.'];
 if(id==='bridge'&&f.rescue==='straps')return ['Old bridge','The river took the fever root. The cart road to the clinic is still open.'];
 if(id==='oath'&&(f.rescue==='bridge'||f.rescue==='straps'))return ['Red banners',f.rescue==='bridge'?
   'The middle of the bridge is gone. Daniel keeps looking back to make sure nobody tried to follow.' :
   'The bridge still stands. The water took the fever root before Elena could reach it.'];
 if(id==='college'&&f.hall){
   if(f.done)return ['Aetheris','Sen sent your first field report to Ilsa at the city register.'];
   const task=fieldStop(f);
   return ['Aetheris',task?.hint||hallHint(f.hall)[1]];
 }
 if(id==='college'&&f.seen?.walk)return ['Aetheris','Your scholarship covers tuition, lodging and books. Show the porter your letter at the north arch.'];
 if(id==='college'&&f.seen?.lastMeal)return ['Aetheris','Meet Amelia in the lane before you take the letter to the arch.'];
 if(id==='college'&&f.seen?.award)return ['Aetheris','Take the scholarship letter home to the washhouse. Lily wants to read it.'];
 if(id==='font'&&f.seen?.escort)return ['Ward well','Two lights made it back through the arch.'];
 if(id==='font'&&(f.sealed||f.step>19))return ['Ward well','The ward is closed. The last cart is safe inside.'];
 if(id==='arlen'&&f.seen?.fee)return ['Washhouse','Daniel stitched a pocket under the tongue of your left boot. Your exam coins fit where a stone used to catch.'];
 if(id==='font'&&f.step>=19)return ['Ward well','One light hangs above the well. The last cart must answer before the post can be sealed.'];
 if(id==='college'&&f.step===21)return ['Aetheris','The scholarship results are ready. Collect the sealed letter at the north doors.'];
 if(id==='post'&&inWard(f))return ['Practice yard','Count the posts on Amelia’s plan. The red post is also where the examiners test a controlled cut.'];
 if(id==='cottage'&&f.step>=2)return ['Elias’s cottage','Elias held the breach shut beneath the floor. The cottage is still your shelter.'];
 if(id==='beacon'&&f.seen?.farewell)return ['Wayside lamp',f.seen.farewell==='wick'?'Your measuring thread burns in the wick.':
   f.seen.farewell==='wrist'?'The loose end of the measuring thread is still around your wrist.':'You made it to the birches.'];
 if(id==='infirmary'&&(f.rescue==='bridge'||f.rescue==='straps'))return ['Infirmary',f.rescue==='bridge'?'The bridge was lost, but Elena got the fever root to her patients.':'The bridge survived. Elena left the harvest behind to save Daniel.'];
 return names[id];
}
let sheet,area,owner,pin,chapter;
function survey(city,broken,practical,road=false){
 if(sheet&&sheet.road===road&&city===area&&sheet.broken===broken&&sheet.practical===practical)return sheet;
 area=city;
 const mid=city?416.5:440.5,top=city?186.5:road?192:193.5,scale=road?6:15;
 const X=x=>180+(x-mid)*scale,Y=z=>(z-top)*scale;
 const canvas=document.createElement('canvas');canvas.width=720;canvas.height=900;
 const c=canvas.getContext('2d');c.scale(2,2);
 let seed=city?239:638;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const box=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
 const path=(col,w,...pts)=>{
   c.beginPath();for(let i=0;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);
   if(w){c.strokeStyle=col;c.lineWidth=w;c.stroke()}else{c.fillStyle=col;c.fill()}
 };
 function roof(x,y,w,h,tile){
   box(x-w/2-2,y-h/2+3,w+4,h+4,'#0b1721');box(x-w/2,y-h/2,w,h,'#e1ae72');
   box(x-w/2+1,y-h/2+1,w-2,h-2,tile);
   path('#13203999',0,x-w/2,y-h/2,x-w*.29,y,x+w*.29,y,x+w/2,y-h/2);
   path('#f7c184',1,x-w*.29,y,x+w*.29,y);
   for(let i=4;i<w-3;i+=8)box(x-w/2+i,y+h/2+1,3,2,'#ffd58b');
 }
 if(road)roadChart(c,X,Y,broken,rand,path,box,roof);
 else{
   box(0,0,360,450,city?'#273140':'#12383b');
   for(let i=0;i<900;i++){
     const x=rand()*360,y=rand()*450;
     if(city){
       if(i<144&&Math.abs(x-180)>104)roof(x,y,17+rand()*32,13+rand()*14,i%3?'#855048':'#476283');
     }else if(Math.abs(x-180)>62+12*Math.sin(y*.06)||y<47||y>413){
       const r=3+rand()*7;
       path('#09262d',0,x-r,y,x,y-2.7*r,x+r,y);
       path(i%4?'#246059':'#488175',0,x-r*.8,y-2,x,y-2.7*r,x,y-3);
     }
   }
   if(city){
     box(113,85,134,266,'#736253');
     for(let j=0;j<29;j++)for(let i=0;i<9;i++)box(116+i*14+(j%2)*4,94+j*9,13,8,rand()>.5?'#8a7661':'#806c59');
     for(const x of [84,276])for(let j=0;j<9;j++)roof(x,104+j*31,42,27,j%2?'#8c5147':'#415775');
   }else{
     const pathNorth=[180,80,180,144,176,205,184,252,180,310,179,405];
     for(const [w,col] of [[24,'#79674d'],[20,'#ae9367'],[15,'#9e855c']])path(col,w,...pathNorth);
     for(const [,x,z] of landmarks.slice(4))path('#a48c60',5,180,Y(z)+15,X(x),Y(z)+15,X(x),Y(z));
     for(const [w,col] of [[28,'#142731'],[22,'#24728a'],[1,'#73c0bd']])path(col,w,0,422,90,429,180,438,260,424,360,418);
     for(let i=0;i<7;i++)if(!broken||i<2||i>4)box(163,418+5*i,32,4,'#b48958');
   }
   if(city){
     path('#917455',21,180,348,180,450);
     for(const x of [143,217])for(let j=0;j<4;j++){
       const y=393+16*j;
       path('#346356',0,x-11,y,x,y-24,x+11,y);
     }
     for(const u of [119,241])roof(u,357,51,37,'#5e4662');
     box(143,352,74,12,'#997b68');
     for(let i=0;i<5;i++)box(146+i*15,348,8,6,'#c29b74');
   }
 }
 if(!city){
   const points=bridleway.flatMap(([x,z])=>[X(x),Y(z)]);
   c.save();c.lineJoin='round';c.lineCap='round';
   for(const [w,col] of [[1.55,'#51402e'],[1.22,'#a1865b'],[.65,'#c1a074']])path(col,w*scale,...points);
   c.restore();
 }
 const sites=city?borough:road?[...landmarks,...roadSites]:landmarks;
 for(const [id,x,z,w,d] of sites){
   const u=X(x),v=Y(z);
   if(road){
     if(id!=='cottage'&&id!=='bridge')dots(c,u,v,3.6,id==='spring'?'#79e4ee':'#efc77d');
   }else if(w>2){
     roof(u,v,w*scale*2,d*scale*2,id==='arlen'?'#9d5443':'#42627d');
     if(id==='college')for(const s of [-1,1])roof(u+s*78,v,31,40,'#345575');
   }else if(id==='font'||id==='spring'){
     c.beginPath();c.arc(u,v,12,0,7);c.fillStyle='#49a6bc';c.fill();c.lineWidth=3;c.strokeStyle='#c1a679';c.stroke();
   }else{
     box(u-6,v-6,12,12,'#101f25');box(u-4,v-4,8,8,id==='post'||id==='oath'?'#ef7756':'#e9bb70');
   }
 }
 if(practical){
   const x=X(lastCart.x),y=Y(lastCart.z);
   for(const sign of [-1,1]){
     box(x+sign*7-1,y-27,2,17,'#d99a60');
     box(x+sign*12-2,y-8,4,16,'#191923');
   }
   box(x-10,y-16,20,32,'#dfa468');
   box(x-8,y-14,16,13,'#983d48');
   box(x-8,y+1,16,13,'#337781');
   box(x-1,y-14,2,28,'#efcea0');
 }
 for(let i=0;i<6500;i++)box(rand()*360,rand()*450,rand()*2,1,i%2?'#fff3c011':'#020e1b24');
 const [l,t,r,b]=city?wardBounds:road?valley:[430,195,451,222];
 c.setLineDash([3,4]);c.strokeStyle='#8de7e484';c.lineWidth=1.2;
 c.strokeRect(X(l),Y(t),X(r)-X(l),Y(b)-Y(t));c.setLineDash([]);
 return sheet={canvas,X,Y,sites,broken,practical,road,scale};
}
function point(p){return [p.x/16,p.y/16]}
function active(f){
 if(pin?.id==='echo'&&fieldLeg(f)<2)pin=null;
 if(owner!==f||chapter!==f.step){pin=null;owner=f;chapter=f.step}
 if(pin?.id==='quill'||pin?.id==='iven')if(visitor(f)!==pin.id)pin=null;
 return pin;
}
function dots(c,x,y,r,col){
 c.beginPath();c.arc(x,y,r,0,7);c.fillStyle=col;c.fill();c.strokeStyle='#101a2c';c.lineWidth=r*.32;c.stroke();
}
function trace(c,s,f,dx=0,dy=0){
 const leg=fieldLeg(f);
 if(!leg)return;
 c.save();c.translate(-dx,-dy);
 c.beginPath();
 for(const [x,z] of fieldPaths[leg])c.lineTo(s.X(x),s.Y(z));
 c.lineJoin='round';c.lineWidth=9;c.strokeStyle='#1e162f';c.stroke();
 c.lineWidth=4;c.strokeStyle='#9cdfff';c.stroke();
 for(const [x,z] of fieldPaths[leg])dots(c,s.X(x),s.Y(z),3,'#fff1bf');
 c.restore();
}
// The minimap and the large survey use the same cached sheet. Include
// the south road before leaving the clearing when the goal is downriver.
function chart(p,target,chosen,mini=false){
 const f=p.stats.lostForest,city=inWard(f);
 // The circular view reaches almost nine tiles either side of the player.
 // Use the wider sheet near its edges so the trail does not vanish mid-bend.
 const across=Math.abs(p.x/16-440.5);
 const edge=mini&&across>(sheet?.road?2.4:3.3);
 const road=!city&&(edge||p.y>218*16||target?.y>221*16||chosen?.z>221||
   (sheet?.road&&p.y>216*16));
 return survey(city,f.rescue==='bridge',onPractical(f),road);
}
export function storyMini(c,w,p,target,mark,travel,route){
 const f=p.stats.lostForest,chosen=active(f),s=chart(p,target,chosen,true);
 const x=s.X(p.x/16),y=s.Y(p.y/16),k=w/260*15/s.scale;
 c.save();c.clearRect(0,0,w,w);c.beginPath();c.arc(w/2,w/2,w/2,0,7);c.clip();
 c.fillStyle=area?'#273140':'#12383b';c.fillRect(0,0,w,w);c.translate(w/2,w/2);c.scale(k,k);
 const size=w/k;
 c.drawImage(s.canvas,2*x-size,2*y-size,2*size,2*size,-size/2,-size/2,size,size);
 // Stop just past the rim. The larger map and world motes use these same points.
 if(route?.length>1&&!fieldLeg(f)){
   c.save();c.beginPath();c.moveTo(0,0);
   for(let i=1;i<route.length;i++){
     const point=route[i],u=s.X(point[0])-x,v=s.Y(point[1])-y;
     c.lineTo(u,v);
     if(u*u+v*v>size*size*.35)break;
   }
   const unit=s.scale/15;
   c.lineCap='round';c.lineJoin='round';
   c.lineWidth=8*unit;c.strokeStyle='#161021b0';c.stroke();
   c.setLineDash([6*unit,7*unit]);c.lineWidth=4*unit;c.strokeStyle='#ffacd9';c.stroke();
   c.restore();
 }
 trace(c,s,f,x,y);
 function beacon(u,v,color){
   const dx=s.X(u)-x,dy=s.Y(v)-y,q=Math.max(1,Math.hypot(dx,dy)/(108*s.scale/15));
   dots(c,dx/q,dy/q,16*s.scale/15,color);
 }
 if(target)beacon(target.x/16,target.y/16,'#ff6ad5');
 if(travel)beacon(travel.x,travel.z??travel.y,'#79fff6');
 if(chosen)beacon(chosen.x,chosen.z,'#79fff6');
 mark(c,0,0,2.35*s.scale/15);c.restore();
}
// Only the open chart needs routes. Sample unobstructed lines directly.
// For cluttered paths, grow one half-tile flood from the player as each
// pin is requested. Furniture targets stop at the closest reachable edge.
export function chartRoutes(bounds,start,blocked){
 const [l,t,r,b]=bounds,W=(r-l)*2+1,H=(b-t)*2+1;
 if(start[0]<l||start[0]>r||start[1]<t||start[1]>b)return ()=>[];
 const from=Math.round((start[1]-t)*2)*W+Math.round((start[0]-l)*2);
 const X=n=>l+(n%W)/2,Y=n=>t+Math.floor(n/W)/2;
 // A broken span still has a passable strip of stones for walkers.
 const solid=(x,z)=>(bounds===valley&&inStream(x,z,false))||blocked(x*16,z*16,4);
 let seen,queue,head=0,tail=0;
 function visit(i,n){
   if(seen[i]!==-1)return;
   if(solid(X(i),Y(i))){seen[i]=-2;return}
   seen[i]=n;queue[tail++]=i;
 }
 function clear([x,z]){
   const dx=x-start[0],dz=z-start[1],steps=Math.ceil(Math.hypot(dx,dz)*4);
   for(let i=1;i<=steps;i++)if(solid(start[0]+dx*i/steps,start[1]+dz*i/steps))return false;
   return true;
 }
 return end=>{
   const [x,z]=end;
   if(x>=l&&x<=r&&z>=t&&z<=b&&clear(end))return [start,end];
   if(!seen){
     seen=new Int16Array(W*H).fill(-1);queue=new Uint16Array(W*H);
     queue[tail++]=from;seen[from]=from;
   }
   let best=from,dist=Infinity;
   for(let i=0;i<tail;i++){
     const n=queue[i],d=(X(n)-x)**2+(Y(n)-z)**2;
     if(d<dist){best=n;dist=d;if(d<.16)break}
     if(i<head)continue;
     head++;
     if(n%W)visit(n-1,n);
     if(n%W<W-1)visit(n+1,n);
     if(n>=W)visit(n-W,n);
     if(n<W*(H-1))visit(n+W,n);
   }
   const line=[];
   for(let i=best;i!==from;i=seen[i])line.push([X(i),Y(i)]);
   line.push(start);return line.reverse();
 };
}
export function openSurvey(root,p,target,blocked,close,journal,plan,mark){
 const f=p.stats.lostForest,city=inWard(f),start=point(p);
 const goal=target?.type==='grave'?{title:'Recover your materials',hint:'Walk over the dropped bundle to retrieve it.'}:
    target?.returning?target:objective(f);
 let selected=active(f);
 const dest=point(target||goal),s=chart(p,target||goal,selected);
 const route=chartRoutes(city?wardBounds:forestBounds,start,blocked);
 const gx=s.X(dest[0]),gy=s.Y(dest[1]);
 const distant=(!city||goal.returning)&&(gx<0||gy<0||gx>360||gy>450);
 const hint=distant?'Choose '+(city?'Atlas':'Region')+' to see the destination beyond this chart.':
   goal.id==='rest'&&crossingHint(f,...start,p.riding)||goal.hint;

 root.innerHTML='<header><div><small></small><h2></h2></div><button type="button" aria-label="Close map">✕</button></header><div class="surveyField"><canvas width="720" height="900" aria-label="North is up. The dotted boundary marks the ward."></canvas><b aria-hidden="true">N<br>↑</b></div><aside><span>● You</span><span>◆ Goal</span><span>● Pin</span><span>┄ Ward</span></aside><section aria-live="polite"><img alt="" hidden><small></small><h3></h3><p></p></section><footer><button>Journal</button><button></button></footer>';
 const field=root.querySelector('.surveyField'),card=root.querySelector('section'),action=root.querySelector('footer button:last-child');
 const exit=root.querySelector('header button');
 card.querySelector('img').onerror=e=>{e.currentTarget.hidden=true};
 exit.onclick=close;root.querySelector('footer button').onclick=journal;
 root.querySelector('header small').textContent='ECLIPSE   /   '+(f.child&&!f.child.done&&f.child.ageNow?(f.child.el?'SEVEN YEARS EARLIER':'AGE '+f.child.ageNow):'AGE '+f.age);
 if(s.road){
   root.querySelector('aside span:last-child').textContent='┄ Survey';
   field.querySelector('canvas').setAttribute('aria-label','North is up. The dashed line marks the surveyed road.');
 }
 if(f.hall?.oath){
   root.querySelector('header small').textContent='AETHERIS · FIELD BOOK';
   root.querySelector('aside span:last-child').textContent='━ Trace';
 }
 root.querySelector('h2').textContent=f.hall?.oath?'The seventh shadow':city?'The Arlen Ward':'The Lost Forest';
 const c=field.querySelector('canvas').getContext('2d');c.scale(2,2);
 const places=s.sites.slice(),id=visitor(f);
 if(id)places.push([id,keepers[id].x,keepers[id].z]);
 if(fieldLeg(f)>=2)places.push(['echo',416.6,199.7]);
 const buttons=[];
 function paint(){
   c.drawImage(s.canvas,0,0,360,450);
   trace(c,s,f);
   if(f.hall?.oath){
     const m=f.seen||{};
     const leg=fieldLeg(f),stages=m.dispatch?[true,true,true,true]:[leg>=1,leg>=2,leg>=3,m.archive];
     c.fillStyle='#121122ee';c.fillRect(10,377,340,62);
     c.font='bold 13px Georgia';c.textAlign='center';
     ['POST','WELL','LANE','ARCH'].forEach((name,i)=>{
       const x=53+84*i;
       c.fillStyle=stages[i]?'#91f2e6':i===stages.findIndex(v=>!v)?'#ffda85':'#b5a8bd';
       if(stages[i])dots(c,x,395,5,'#91f2e6');else c.fillText(String(i+1),x,400);c.fillText(name,x,423);
     });
   }
   for(const [button,site,u,v] of buttons){
     button.setAttribute('aria-pressed',site.id===selected?.id);
     c.beginPath();c.moveTo(u,v);c.lineTo(s.X(site.x),s.Y(site.z));c.strokeStyle='#efd09eaa';c.lineWidth=1.3;c.stroke();
   }
   if(id)dots(c,s.X(keepers[id].x),s.Y(keepers[id].z),5,'#e0baff');
   const image=card.querySelector('img');
   if(selected){
     const src='textures/eclipse/atlas/'+(city&&selected.id==='post'?'yard':selected.id)+'.webp';
     if(image.getAttribute('src')!==src)image.src=src;
     image.hidden=false;
   }else image.hidden=true;
   const end=selected?[selected.x,selected.z]:dest,col=selected?'#82f8ed':'#ffd166';
   const planned=distant&&!selected?[]:plan?.(start,end);
   const line=planned||route(end);
   const distance=planned?.length>1?routeLen(planned):Math.hypot(end[0]-start[0],end[1]-start[1]);
   c.beginPath();for(const [x,z] of line)c.lineTo(s.X(x),s.Y(z));
   c.strokeStyle='#142334';c.lineWidth=6;c.stroke();c.setLineDash([4,3]);c.strokeStyle=col;c.lineWidth=3;c.stroke();c.setLineDash([]);
   c.save();c.translate(Math.max(15,Math.min(345,gx)),Math.max(15,Math.min(435,gy)));c.rotate(Math.PI/4);
   c.fillStyle='#f174c3';c.fillRect(-9,-9,18,18);c.strokeStyle='#10202c';c.lineWidth=2;c.strokeRect(-9,-9,18,18);c.restore();
   if(selected)dots(c,s.X(end[0]),s.Y(end[1]),9,col);
   if(mark)dots(c,Math.max(15,Math.min(345,s.X(mark.x))),Math.max(15,Math.min(435,s.Y(mark.y))),6,'#79fff6');
   dots(c,s.X(start[0]),s.Y(start[1]),7,'#ecffff');
   card.querySelector('small').textContent=(selected?'LANDMARK':'CURRENT OBJECTIVE')+'   /   '+Math.round(distance*1.6)+' m';
   card.querySelector('h3').textContent=selected?selected.title:goal.title;
   card.querySelector('p').textContent=selected?selected.text:hint;
   action.textContent=selected?(pin===selected?'Remove pin':'Pin on compass'):goal.returning?'Close':'Resume';
   action.onclick=()=>{
     if(!selected)return close();
     if(pin===selected){pin=null;selected=null;paint();return}
     pin=selected;close();
   };
 }
 for(const [key,x,z] of places){
   const [title,text]=landmarkNote(key,f);
   const [entryX,entryZ]=entrances[key]||[x,z];
   const site={id:key,x:entryX,z:entryZ,title,text};
   if(selected?.id===key)selected=pin=site;
   const b=document.createElement('button');
   const label=s.road&&roadLabel(key);
   const [u,v]=label||[key==='echo'?61:key==='college'||key==='cottage'?180:x<(city?416.5:440.5)||key==='oath'?61:299,
     key==='quill'&&f.hall?.oath?348:key==='echo'?218:key==='college'||key==='cottage'?31:city?s.Y(z):({oath:385,resin:331,loom:204,beacon:261,iven:236,post:181})[key]??s.Y(z)];
   const found=f.hall?.oath&&(key==='arlen'?f.hall.laundry:key==='infirmary'?f.hall.intake:null);
   b.textContent=(found?'• ':'')+title;b.style.left=u/3.6+'%';b.style.top=v/4.5+'%';
   b.onclick=()=>{selected=selected===site?null:site;paint()};
   buttons.push([b,site,u,v]);field.append(b);
 }
 paint();exit.focus({preventScroll:true});
}
