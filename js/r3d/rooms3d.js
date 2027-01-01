import {buildGallery,prints} from './sunwheel.js';
import {touchFixtures} from './touches.js';
import {windowView,windowPane} from './window-views.js';
import {oakBoards,coverlet} from './house-finishes.js';
import {furnishChapter} from './chapter-rooms.js';
import {addCandle,flameShape,candleBurn,candlePools,lodgingCandles} from './candles.js';
import {workshop,paintGrain,hearthRug,herbPot,CLOTH} from './joinery.js';
// Building interiors, from a layout in rooms.js: a room shell (floor, three tall walls and a low cut-away front wall with
// the door) and a kit of furniture pieces, all in room units (1 = a tile; x east, z south from the north-west corner, y up).
import * as T from 'three';
const W = 14, H = 10, SWH = 1.0;
const PAL = ['#ff6ad5', '#5fe0c8', '#8fd3ff', '#ff9a6b', '#c99aff', '#ff5a7a', '#ffffff', '#3a8fd8', '#ffb3c8', '#7ad08a', '#2a3150', '#b57aff'];
function canvasTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; }
const FLOORS = {
  marble: x => { x.fillStyle = '#e9ecf2'; x.fillRect(0, 0, 128, 128); x.fillStyle = '#dde1ea'; x.fillRect(0, 0, 64, 64); x.fillRect(64, 64, 64, 64); x.strokeStyle = 'rgba(160,170,190,.5)'; x.lineWidth = 1.5; for (let i = 0; i < 4; i++) { x.beginPath(); x.moveTo(Math.random() * 128, Math.random() * 128); x.bezierCurveTo(Math.random() * 128, Math.random() * 128, Math.random() * 128, Math.random() * 128, Math.random() * 128, Math.random() * 128); x.stroke(); } },
  carpet: x => { x.fillStyle = '#5a2a4e'; x.fillRect(0, 0, 128, 128); x.strokeStyle = '#7a3a6a'; x.lineWidth = 3; for (let i = 0; i < 4; i++) { x.beginPath(); x.arc(64, 64, 14 + i * 16, 0, 7); x.stroke(); } x.fillStyle = '#b57aff'; for (const [a, b] of [[0, 0], [128, 0], [0, 128], [128, 128]]) { x.beginPath(); x.arc(a, b, 10, 0, 7); x.fill(); } },
  concrete: x => { x.fillStyle = '#9aa1ad'; x.fillRect(0, 0, 128, 128); for (let i = 0; i < 400; i++) { x.fillStyle = Math.random() < 0.5 ? 'rgba(255,255,255,.06)' : 'rgba(0,0,0,.06)'; x.fillRect(Math.random() * 128, Math.random() * 128, 2, 2); } x.strokeStyle = 'rgba(60,66,80,.4)'; x.lineWidth = 2; x.strokeRect(0, 0, 128, 128); },
  wood: oakBoards,
  tile: x => {
    x.fillStyle='#b3c1cb';x.fillRect(0,0,128,128);
    for(let i=0;i<4;i++){
      const a=i%2*64,b=(i>>1)*64;
      x.fillStyle='#d6dee6';x.fillRect(a+1,b+1,62,62);
      x.fillStyle='#ffffff';x.fillRect(a+1,b+1,61,61);
      x.fillStyle=['#eef2f6','#eff4f7','#ebf1f5','#edf2f6'][i];x.fillRect(a+3,b+3,59,59);
      x.fillStyle='#ffffff66';x.fillRect(a+6,b+5,15,1);
    }
  },
  check: x => { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { x.fillStyle = (i + j) % 2 ? '#2a2f3c' : '#f4f1ea'; x.fillRect(i * 32, j * 32, 32, 32); } },
  dark: x => { x.fillStyle = '#141826'; x.fillRect(0, 0, 128, 128); x.fillStyle = 'rgba(255,106,213,.35)'; for (let i = 0; i < 18; i++) x.fillRect(Math.random() * 128, Math.random() * 128, 4, 4); x.fillStyle = 'rgba(95,224,200,.35)'; for (let i = 0; i < 18; i++) x.fillRect(Math.random() * 128, Math.random() * 128, 3, 3); },
  rubber: x => { x.fillStyle = '#2f343f'; x.fillRect(0, 0, 128, 128); for (let i = 0; i < 300; i++) { x.fillStyle = 'rgba(255,255,255,.07)'; x.fillRect(Math.random() * 128, Math.random() * 128, 2, 2); } x.strokeStyle = 'rgba(0,0,0,.4)'; x.lineWidth = 3; x.strokeRect(0, 0, 128, 128); },
};
const textTex = (txt, bg, fg, w = 512, h = 96) => canvasTex(w, h, (x) => { x.fillStyle = bg; x.fillRect(0, 0, w, h); x.fillStyle = fg; let s = h * 0.56; x.font = `900 ${s}px system-ui, sans-serif`; while (x.measureText(txt).width > w * 0.92 && s > 10) { s -= 2; x.font = `900 ${s}px system-ui, sans-serif`; } x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(txt, w / 2, h / 2 + 2); });
import { roomCeiling, makeClutter, isSharedMonitor, interiorShapes } from './clutter.js';
export function buildRoom(L, sharedMaterial, glowTex, title) {
  const WH=L.loft?4.48:2.6;
  const cottage=L.village||L.name==='Coast cottage'||L.kiln&&L.name==='Ashwood cottage';
  const shapes=interiorShapes(),borrowed=new Set();
  function tm(...args){
    const m=sharedMaterial(...args);
    borrowed.add(m);
    return m;
  }
  function dispose(){
    g.userData.disposed=true;
    const owned=new Set();
    g.traverse(o=>{
      // Three sprites share one quad. Instanced mesh buffers have a separate lifetime.
      if(o.geometry && !o.isSprite && !o.userData.sharedWindow)owned.add(o.geometry);
      if(o.isInstancedMesh)owned.add(o);
      if(!o.material)return;
      if(Array.isArray(o.material))o.material.forEach(collect);
      else collect(o.material);
    });
    function collect(m){
      if(borrowed.has(m) || owned.has(m))return;
      owned.add(m);
      if(m.map && m.map!==glowTex && !isSharedMonitor(m.map))owned.add(m.map);
    }
    for(const resource of owned)resource.dispose();
  }
  const g = new T.Group(), lam = c => new T.MeshLambertMaterial({ color: c }), basic = (c, o = {}) => new T.MeshBasicMaterial({ color: c, toneMapped: false, ...o }), acc = L.acc, glows = [], screens = [];
  const box = (w, h, d, x, y, z, m, cast = true, parent = g) => { const b = new T.Mesh(shapes.box(w, h, d), typeof m === 'string' ? tm(m) : m); b.position.set(x, y, z); b.castShadow = cast; b.receiveShadow = true; parent.add(b); return b; };
  const cyl = (r1, r2, h, x, y, z, m, seg = 14, parent = g) => { const c = new T.Mesh(shapes.cylinder(r1, r2, h, seg), typeof m === 'string' ? tm(m) : m); c.position.set(x, y, z); c.castShadow = true; c.receiveShadow = true; parent.add(c); return c; };
  const plane = (w, h, m, x, y, z, ry = 0) => { const p = new T.Mesh(new T.PlaneGeometry(w, h), m); p.position.set(x, y, z); p.rotation.y = ry; g.add(p); return p; };
  // Run the same floor finish under the cutaway so the low lens sees
  // boards beneath the mat, without extending the walkable room.
  // Elias's room stands in the forest: no sea-room apron or surrounding void.
  const placed=L.chapter==='keeperHome';
  const depth=placed?H:H+4;
  { const ft = canvasTex(L.floor==='wood'?256:128, L.floor==='wood'?256:128, FLOORS[L.floor] || FLOORS.tile); ft.wrapS = ft.wrapT = T.RepeatWrapping; ft.repeat.set(W / (L.floor === 'check' ? 1 : 2), depth / (L.floor === 'check' ? 1 : 2)); const s = lam('#5a6274');
    // Box faces are +X, -X, +Y, -Y, +Z, -Z. Only +Y has the floor finish.
    const slab=new T.BoxGeometry(W,.3,depth);
    slab.clearGroups();
    slab.addGroup(0,12,0);
    slab.addGroup(12,6,1);
    slab.addGroup(18,18,0);
    const f = new T.Mesh(slab, [s,new T.MeshLambertMaterial({map:ft,color:L.chapter?0xbba2a4:L.kiln?0xac9290:0xffffff})]); f.position.set(W / 2, -0.15, depth / 2); f.receiveShadow = true; g.add(f); }
  const wallM = lam(L.wall), capM = L.chapter ? lam('#1e130d') : basic('#14182a'), t = 0.2;
  const wall = (w, h, d, x, y, z) => { box(w, h, d, x, y, z, wallM, false); box(w + 0.02, 0.05, d + 0.02, x, y + h / 2 + 0.025, z, capM, false); };
  if(L.loft){
    for(const [x,w,y,h] of [[2.95,5.9,WH/2,WH],[11.05,5.9,WH/2,WH],[7,2.2,1.2,2.4],[7,2.2,4.12,.72]])
      box(w,h,t,x,y,-t/2,wallM,false);
  }else if(L.chapter){
    // Leave the north sash open all the way through the structural wall.
    for(const [left,right,bottom,top] of [[-t,3.27,0,WH],[3.27,4.73,0,.83],[3.27,4.73,2.29,WH],[4.73,9.27,0,WH],[10.73,W+t,0,WH],[9.27,10.73,0,.83],[9.27,10.73,2.29,WH]])
      box(right-left,top-bottom,t,(left+right)/2,(top+bottom)/2,-t/2,wallM,false);
  }else wall(W + t * 2, WH, t, W / 2, WH / 2, -t / 2);
  if(cottage){
    // The reading window goes right through the west wall.
    for(const [from,to,bottom,top] of [[0,7.05,0,WH],[7.05,9.21,0,.74],[7.05,9.21,2.2,WH],[9.21,H,0,WH]])
      box(t,top-bottom,to-from,-t/2,(top+bottom)/2,(from+to)/2,wallM,false);
    box(t+.02,.05,H+.02,-t/2,WH+.025,H/2,capM,false);
  }else wall(t, WH, H, -t / 2, WH / 2, H / 2);
  wall(t, WH, H, W + t / 2, WH / 2, H / 2);
  // A garden beyond the reading window, so there is no void behind the glass.
  const outdoors=[];
  const lookOut=(half,x,z,yaw)=>{const v=windowView(half);v.position.set(x,0,z);v.rotation.y=yaw;g.add(v);outdoors.push(v.userData.sky)};
  if(cottage){
    lookOut(1.9,-t,8.13,Math.PI/2);
    const pane=windowPane(2.16,1.46);pane.position.set(-.05,1.47,8.13);pane.rotation.y=Math.PI/2;g.add(pane);
  }
  if(L.chapter&&L.chapter!=='keeperHome'){
    lookOut(7,W/2,-t,0);
    for(const x of [4,10]){
      const pane=windowPane(1.46,1.46);
      pane.position.set(x,1.56,.12);
      g.add(pane);
    }
  }
  if(L.loft){
    const outside=windowView(2.5);
    outside.position.set(7,1.77,-t);
    g.add(outside);
    outdoors.push(outside.userData.sky);
    const pane=windowPane(2.2,1.36);
    pane.position.set(7,3.08,-.05);
    g.add(pane);
  }
  const sky=(night,rain)=>{for(const paint of outdoors)paint(night,rain)};
  if(L.chapter!=='keeperHome'){
    // The front wall only faces inward, like the cottage door.
    for(const x of [3,11])plane(6,SWH,wallM,x,SWH/2,H,Math.PI);
  }
  for (const [w, d, x, z] of [[W, 0.02, W / 2, 0.01], [0.02, H, 0.01, H / 2], [0.02, H, W - 0.01, H / 2]]) { box(w, 0.08, d, x, L.dark ? 2.2 : 0.04, z, L.chapter ? lam('#24160f') : basic(acc), false); if (L.dark) box(w, 0.05, d, x, 0.4, z, basic('#5fe0c8'), false); else if (!L.chapter && !(cottage && x===.01)) box(w, 0.06, d, x, 1.9, z, basic(acc), false); }
  box(2.1, 0.012, 1.0, 7, 0.006, H - 0.5, lam(L.kiln?'#613528':'#3a4152'), false);
  // The keeper's cottage has a real roof and gables. The cutaway guards
  // for isolated rooms would stick six tiles into Kasumi's trail.
  if(!placed)roomCeiling(g,W,H,WH,L.chapter ? '#362124' : '#343241',cottage?[7.05,9.21,.74,2.2]:null);
  const voidM = basic('#0b0d16', { fog: false }); if(!placed)for (const [w, d, x, z, y] of [[160, 70, W / 2, -35 - t, WH + 0.02], [70, H + t * 2, -35 - t, H / 2, WH + 0.02], [70, H + t * 2, W + 35 + t, H / 2, WH + 0.02]]) { const v = new T.Mesh(new T.PlaneGeometry(w, d).rotateX(-Math.PI / 2), voidM); v.position.set(x, y, z); g.add(v); }
  if(!placed){ const v = new T.Mesh(new T.PlaneGeometry(200, 200).rotateX(-Math.PI / 2), voidM); v.position.set(W / 2, -0.32, H / 2); g.add(v); }
  // small helpers for filling shelves
  const inst = []; const addI = (x, y, z, w, h, d, c) => inst.push([x, y, z, w, h, d, c]);
  // the pieces
  const spin = [], floorT = [], K = makeClutter(g, tm, glowTex, WH, shapes);
  // Village and kiln homes get shaped timber. The modern city keeps its own.
  const crafted=!!(cottage||L.kiln),work=workshop();
  const timber=L.kiln?'#8c5438':'#96593a',dark='#4f2e22',honey='#b9804a',linen='#efdcb6',metal='#c99a52';
  const legs=(x,z,w,d,h,r=.055)=>{for(const a of [-1,1])for(const b of [-1,1])work.leg(timber,x+a*(w/2-r-.04),0,z+b*(d/2-r-.04),h,r)};
  // A plank top with pegged breadboard ends, and a frame below.
  const plankTop=(x,z,w,d,y,t)=>{
    for(let j=-1;j<=1;j++)work.board(j?timber:honey,w-.1,t,d/3-.012,x,y,z+j*d/3);
    for(const a of [-1,1])work.board(dark,.06,t+.008,d,x+a*(w/2-.03),y,z);
    for(const b of [-1,1])work.board(dark,w-.2,.085,.035,x,y-t/2-.04,z+b*(d/2-.1));
  };
  const chair=(x,z,w,d,yaw,dye)=>work.at(x,z,yaw,()=>{
    const hw=w*.36,hd=d*.36;
    for(const a of [-1,1]){
      work.leg(timber,a*hw,0,-hd,.43,.034);
      work.board(dark,.048,.98,.048,a*hw,.49,hd);
      work.turned(honey,[[0,0],[.022,0],[.033,.035],[0,.07]],a*hw,.975,hd);
      work.board(dark,.028,.032,hd*2,a*hw,.16,0);
    }
    work.board(dark,hw*2,.032,.028,0,.16,-hd);
    work.board(timber,w*.82,.06,d*.82,0,.43,0);
    work.cushion(dye,w*.66,.07,d*.66,0,.48,-.01);
    work.cut(honey,[[-hw,0],[hw,0],[hw,.09],[hw*.4,.12],[0,.17],[-hw*.4,.12],[-hw,.09]],.03,0,.76,hd);
    for(const a of [-1,0,1])work.leg(timber,a*hw*.5,.46,hd,.31,.02);
  });
  if(L.chapter){
    furnishChapter(L,g,shapes,canvasTex,glows,spin);
    return {g,dispose,glows,screens,spin,floorT};
  }
  if(L.press||L.loft)prints(work,addI,L.loft);
  if(L.loft)buildGallery(work,addI,glows);
  // The lodge's shelter lamps, one for each window it could board.
  if(L.shelterLamps!=null)for(let i=0;i<3;i++){
    const x=1.3+i*1.7,on=i<L.shelterLamps;
    addI(x,2.42,3.55,.025,.34,.025,'#412521');
    addI(x,2.08,3.55,.26,.36,.26,on?'#ffca6a':'#3a3340');
    if(on)glows.push([x,2.08,3.72,'#ffae59']);
  }
  touchFixtures(L,g,work);
  if(L.kiln){
    // Shared instance buffer for the carved uprights, sill lamps, cross
    // beams and inlaid threshold. None of these change room collision.
    const dark='#472a24',wood='#774335',gold='#d39450';
    for(const side of [-1,1]){
      const x=W/2+side*(W/2-.11);
      for(let i=0;i<6;i++){
        const z=.18+i*1.88;
        addI(x,WH/2,z,.21,WH,.24,dark);
        for(const y of [.44,2.21])addI(x,y,z,.24,.06,.29,gold);
        if(i%2){
          addI(x-side*.13,1.68,z,.22,.42,.245,'#ffc164');
          for(const y of [1.45,1.92])addI(x-side*.13,y,z,.28,.065,.31,dark);
        }
      }
      for(const dx of [2.2,5.1])addI(W/2+side*dx,WH/2,.067,.18,WH,.13,dark);
      for(const y of [.34,.49,2.33])addI(x,y,H/2,.17,.075,H,wood);
      for(const z of [H-.93,H-.85,H-.17,H-.09])addI(7+side*.51,.016,z,1.02,.005,.025,gold);
    }
    for(const y of (L.loft?[.34,.48,2.3,4.22]:[.34,.48,2.42]))addI(W/2,y,.059,W,.12,.11,dark);
  }
  if(cottage){
    // The window sits above the reading chair on the long wall.
    for(const y of [.71,2.23])box(.083,.12,2.41,.063,y,8.13,'#683e2e');
    for(const z of [6.99,9.27])box(.083,1.63,.13,.063,1.464,z,'#683e2e');
    for(let j=-1;j<=1;j++)addI(.162,1.46,8.13+j*.51,.08,1.47,.054,'#57312c');
    addI(.157,1.53,8.13,.076,.061,2.14,'#57312c');
    addI(.194,.712,8.13,.363,.094,2.47,'#915534');
    for(const z of [7.042,9.218]){
      addI(.178,1.49,z,.192,1.75,.31,'#416c79');
      addI(.191,1.34,z,.21,.085,.324,'#d8a958');
    }
    glows.push([.73,1.43,8.16,'#ffb665']);
    for(const u of [2.61,4.46,7.74,10.36,13.47])addI(u,1.29,.058,.105,2.58,.112,'#734431');
    addI(7,2.445,.078,14,.167,.158,'#693c2a');
  }
  for (let [type, x, z, w, d, o] of L.pieces) {
    const col = o.col || acc, rot = o.rot ? Math.PI : 0;
    const sd = o.side === 'w' || o.side === 'e', lw = sd ? d : w, ld = sd ? w : d; // side-wall pieces: size given in the room's axes
    if(L.village&&type==='desk'){
      // Parchment, ink strokes, seal and a stack of bound daybooks. All use
      // the room's existing instance batch and sit above the .765 tabletop.
      addI(x,.774,z+.055,.52,.016,.64,'#ffe1ae');
      for(let i=0;i<5;i++)addI(x-.022,.785,z-.164+i*.072,.31+.068*(i%2),.005,.014,'#593726');
      addI(x+.15,.791,z+.27,.081,.019,.081,'#972f28');
      for(let i=0;i<3;i++){
        const y=.774+i*.093,u=x-.86+.04*(i%2);
        addI(u,y+.044,z-.08,.46,.085,.35,i===1?'#384456':'#623039');
        addI(u,y+.044,z-.068,.424,.053,.34,'#cea476');
      }
      addI(x+.68,.857,z-.08,.16,.18,.16,'#26303e');
      addI(x+.68,.963,z-.08,.127,.034,.127,'#b8874a');
      addI(x+.68,1.053,z-.08,.022,.28,.022,'#deb78a');
      for(let i=0;i<5;i++)addI(x+.68+.032*i,1.2+.05*i,z-.08,.08,.056,.02,'#edf3ed');
    }
    switch (type) {
      case 'tv': K.tv(x, z, { ...o, w: o.w || lw }); break;
      case 'pc': K.pc(x, z, { ...o, w: lw, d: ld }); break;
      case 'coldcase':
      case 'cupboard': {
        if(crafted&&type==='cupboard'){
          work.board(dark,w,1.18,.05,x,.59,z-d/2+.03);
          for(const a of [-1,1])work.board(timber,.08,1.18,d,x+a*(w/2-.04),.59,z);
          work.board(timber,w-.12,.5,d-.05,x,.32,z-.01);
          work.board(honey,w+.02,.06,d+.03,x,.58,z);
          work.board(honey,w+.08,.07,d+.07,x,1.17,z);
          for(const a of [-1,1]){
            work.board(honey,w*.43,.42,.03,x+a*w*.23,.32,z+d/2-.02);
            work.board(timber,w*.32,.3,.02,x+a*w*.23,.32,z+d/2+.003);
            work.turned(metal,[[0,0],[.016,0],[.03,.028],[0,.042]],x+a*w*.07,.34,z+d/2+.01,{rx:Math.PI/2});
          }
          // Open shelf of glazed crocks.
          for(let i=-2;i<=2;i++){
            const s=.8+.13*((i+5)%3);
            work.turned(i%2?'#4f767a':'#b86a44',[[0,0],[.07*s,0],[.12*s,.12*s],[.09*s,.26*s],[.06*s,.29*s],[.075*s,.32*s],[0,.32*s]],x+i*w*.17,.61,z,{surf:CLOTH});
          }
          break;
        }
        const cold=type==='coldcase', base=cold ? .79 : .58, height=cold?2.02:1.18;
        const frame=cold?'#b1d5e2':'#a86945';
        box(w,height,.07,x,height/2,z-d/2+.035,cold?'#285476':'#58362c');
        for(const side of [-1,1])box(.075,height,d,x+side*(w/2-.0375),height/2,z,frame);
        box(w-.12,base,d-.03,x,base/2,z,frame);
        box(w,.06,d,x,base,z,cold?'#d2fafa':'#ffc38c');
        box(w,.08,d,x,height-.04,z,frame);
        box(w-.17,.025,.025,x,height-.1,z+d*.4,basic(cold?'#8cffff':'#ffdf9b'),false);
        for(const side of [-1,1]){
          box(w*.45,base-.12,.04,x+w*side*.236,base/2,z+d*.5,cold?'#edf6ff':'#e5aa72');
          box(.14,.045,.05,x+w*side*.11,base*.72,z+d*.5+.04,'#3c4054');
        }
        if(cold){
          box(w-.1,.045,d-.02,x,1.39,z,'#d2fafa');
          box(w-.1,.48,d-.02,x,1.67,z,'#edf6ff');
          box(.25,.09,.025,x+.22,1.74,z+d/2,'#ff879f');
        }
        break;
      }
      case 'fridge': K.fridge(x, z, { ...o, w: lw, d: ld }); break;
      case 'icemaker': K.icemaker(x, z, { ...o, w: lw, d: ld }); break;
      case 'barshelf': {
        if(!L.kiln){K.barshelf(x,z,{...o,w:lw});break}
        // Keep the pantry and stools in the room's timber batch.
        const glaze=L.prism?'#557598':L.tide?'#498680':'#bf643b';
        addI(x,1.45,.108,w,1.57,.092,'#45271d');
        for(const s of [-1,1])addI(x+s*w*.488,1.45,.21,.08,1.58,.33,'#784331');
        for(let k=0;k<4;k++){
          const y=.715+k*.49;
          addI(x,y,.24,w,.065,.41,'#995937');
          addI(x,y,.445,w,.017,.023,'#d39450');
          if(k===3)break;
          for(let j=-3;j<=3;j++){
            const cx=x+j*w*.134,tall=(k+j+3)%3===0,h=tall?.251:.146;
            const jar=(k+j)%2===0?glaze:'#d49e74';
            addI(cx,y+.033+h/2,.25,.233,h,.204,jar);
            addI(cx,y+.045+h,.25,tall?.105:.25,.039,.18,'#e4bc83');
            if(tall)addI(cx,y+.097+h,.25,.12,.065,.122,'#874730');
            else addI(cx+.124,y+.11,.25,.056,.08,.04,jar);
          }
        }
        break;
      }
      case 'poster': K.poster(x, z, { ...o, w: o.w || lw }); break;
      case 'bulbs': K.bulbs(x, z, o); break;
      case 'cables': K.cables(x, z, o); break;
      case 'shoes': K.shoes(x, z, { ...o, w: lw }); break;
      case 'counter':
        if(L.kiln){
          addI(x,.325,z,w,.65,d,'#633b2c');
          addI(x,.685,z,w+.12,.07,d+.08,'#ab734d');
          for(const y of [.08,.59])addI(x,y,z+d/2,w,.055,.038,'#d39450');
          for(let i=0;i<=8;i++)addI(x-w/2+w*i/8,.33,z+d/2,.058,.48,.08,'#45271d');
          break;
        }
        if(crafted){
          // Framed panels under a thick, overhanging top at the same height.
          work.board(dark,w-.04,.9,d-.08,x,.47,z);
          work.board(honey,w+.08,.07,d+.12,x,.975,z);
          work.board(timber,w+.02,.1,d,x,.07,z);
          const n=Math.max(1,Math.round(w/.75));
          for(let i=0;i<=n;i++)work.board(timber,.09,.86,.05,x-w/2+.045+i*(w-.09)/n,.5,z+d/2-.03);
          for(let i=0;i<n;i++){
            const u=x-w/2+.045+(i+.5)*(w-.09)/n;
            work.board(timber,(w-.09)/n-.16,.56,.035,u,.51,z+d/2-.035);
            work.board(honey,.055,.055,.02,u,.51,z+d/2-.012,{rz:Math.PI/4});
          }
          work.board(timber,w,.08,.055,x,.89,z+d/2-.03);
          break;
        }
        box(w, 0.95, d, x, 0.475, z, col); box(w + 0.08, 0.06, d + 0.12, x, 0.98, z, tm('#e8e2d8')); box(w, 0.08, 0.02, x, 0.7, z + d / 2 + 0.01, basic(acc), false); { const r = box(0.3, 0.2, 0.25, x + w / 2 - 0.5, 1.11, z, '#2a2f3c'); const s = box(0.26, 0.14, 0.01, x + w / 2 - 0.5, 1.15, z + 0.13, basic(acc), false); } break;
      case 'board': box(w, 1.1, 0.06, x, 1.4, 0.05, '#a87a52', false); for (let i = 0; i < 7; i++) { const nw = 0.36 + (i % 3) * 0.08; const p = plane(nw, 0.44, o.wanted ? new T.MeshLambertMaterial({ map: textTex('WANTED', '#f4efe2', '#a8323a', 128, 160) }) : lam(['#ffffff', '#ffd6e0', '#cfe8ff', '#e0ffe8'][i % 4]), x - w / 2 + 0.35 + i * (w - 0.6) / 6, 1.4 + ((i % 2) ? 0.22 : -0.2), 0.085); p.rotation.z = (i % 3 - 1) * 0.06; } break;
      case 'screen': { box(w, 1.0, 0.08, x, 1.5, 0.05, '#16181f', false); const s = plane(w - 0.12, 0.88, new T.MeshBasicMaterial({ map: canvasTex(512, 160, (c) => { c.fillStyle = '#0c1226'; c.fillRect(0, 0, 512, 160); c.fillStyle = acc; c.font = '900 30px system-ui'; c.fillText(o.text || '', 20, 40); c.font = '700 22px system-ui'; ['1. KESTREL · S', '2. MIRA · A', '3. YOU · ?', '4. DUUN · B'].forEach((l, i) => { c.fillStyle = i === 2 ? '#ff6ad5' : '#e8eef8'; c.fillText(l, 24 + (i % 2) * 250, 90 + ((i / 2) | 0) * 40); }); }), toneMapped: false }), x, 1.5, 0.1); screens.push(s); } break;
      case 'logo': plane(w, 0.42, new T.MeshBasicMaterial({ map: textTex(o.text, L.kiln?'#392222':L.dark ? '#16182a' : '#ffffff', acc), toneMapped: false }), x, 2.15, 0.02); break;
      case 'menuboard': { box(w, 0.9, 0.05, x, 1.75, 0.04, '#1c2030', false); plane(w - 0.1, 0.8, new T.MeshBasicMaterial({ map: canvasTex(512, 128, (c) => { c.fillStyle = '#1c2030'; c.fillRect(0, 0, 512, 128); c.fillStyle = '#fff'; c.font = '900 34px system-ui'; c.textAlign = 'center'; c.fillText(title || o.text, 256, 40); c.font = '600 20px system-ui'; c.fillStyle = acc; c.fillText('· · · today’s menu · · ·', 256, 80); c.fillStyle = '#e8eef8'; c.fillText('$1  ·  $3  ·  $4  ·  $6  ·  $7', 256, 112); }), toneMapped: false }), x, 1.75, 0.075); } break;
      case 'sofa':
        if(crafted){
          // A cushioned timber settle. The seat stays at the same height.
          const L2=o.side?d:w,D=o.side?w:d;
          work.at(x,z,o.side?-Math.PI/2:o.rot?Math.PI:0,()=>{
            work.board(timber,L2-.1,.16,D-.06,0,.27,0);
            for(const a of [-1,1]){
              const u=a*(L2/2-.08);
              for(const b of [-1,1])work.leg(timber,u,0,b*(D/2-.08),.2,.055);
              work.board(dark,.1,.5,.1,u,.45,-D/2+.09);
              work.board(dark,.1,.98,.1,u,.49,D/2-.09);
              work.turned(honey,[[0,0],[.04,0],[.06,.05],[0,.11]],u,.97,D/2-.09);
              work.board(honey,.16,.06,D-.04,u,.68,0,{r:.025});
            }
            for(let i=0;i<2;i++)work.cushion(o.col?col:'#7d3b3d',L2/2-.14,.15,D-.2,(i-.5)*(L2/2-.11),.43,-.05);
            work.board(honey,L2-.2,.14,.06,0,.86,D/2-.09);
            work.board(timber,L2-.2,.07,.07,0,.52,D/2-.09);
            for(let i=0,n=Math.floor(L2/.24);i<n;i++)work.leg(timber,(i-(n-1)/2)*.22,.53,D/2-.09,.28,.028);
          });
          break;
        }
        { if (o.side) { const t2 = w; w = d; d = t2; } const s = new T.Group(); s.position.set(x, 0, z); s.rotation.y = o.side ? -Math.PI / 2 : rot; g.add(s); box(w, 0.42, d, 0, 0.21, 0, col, true, s); box(w, 0.5, 0.22, 0, 0.62, d / 2 - 0.11, col, true, s); for (const sx of [-1, 1]) box(0.2, 0.55, d, sx * (w / 2 - 0.1), 0.35, 0, col, true, s); for (let i = 0; i < 2; i++) box(w / 2 - 0.25, 0.08, d - 0.3, (i - 0.5) * (w / 2 - 0.15), 0.46, -0.05, tm('#ffffff'), false, s); } break;
      case 'table': { const h = o.low ? 0.42 : 0.74;
        if(crafted){
          if(o.round){
            work.turned(honey,[[0,0],[Math.min(w,d)/2-.03,0],[Math.min(w,d)/2,.02],[Math.min(w,d)/2-.012,.05],[0,.05]],x,h-.025,z,{seg:16});
            work.leg(timber,x,0,z,h-.025,.09);
            for(const ry of [0,Math.PI/2])work.board(dark,Math.min(w,d)*.62,.05,.07,x,.025,z,{ry});
          }else{
            plankTop(x,z,w,d,h,.05);
            legs(x,z,w-.08,d-.12,h-.025);
            work.board(dark,w-.3,.04,.05,x,.13,z);
            for(const a of [-1,1])work.board(dark,.045,.04,d-.34,x+a*(w/2-.14),.13,z);
          }
          if(o.chairs)for(let i=0;i<o.chairs;i++)chair(x,z+(i?1:-1)*(d/2+.35),.52,.52,i?0:Math.PI,honey);
        }else{ if (o.round) cyl(Math.min(w, d) / 2, Math.min(w, d) / 2, 0.05, x, h, z, '#d8c2a8', 20); else box(w, 0.05, d, x, h, z, '#d8c2a8'); cyl(0.05, 0.08, h, x, h / 2, z, '#3a4152', 8);
        if (o.chairs) for (let i = 0; i < o.chairs; i++) { const cz = z + (i ? 1 : -1) * (d / 2 + 0.35); box(0.42, 0.06, 0.42, x, 0.45, cz, tm('#a87a52')); box(0.42, 0.45, 0.05, x, 0.7, cz + (i ? 0.2 : -0.2), tm('#a87a52')); } }
        if (o.lamp) { cyl(0.03, 0.03, 0.35, x + w / 2 - 0.3, h + 0.18, z - 0.2, '#2a2f3c', 6); const l = new T.Mesh(new T.ConeGeometry(0.15, 0.14, 12, 1, true), new T.MeshLambertMaterial({ color: '#7ad08a', emissive: '#d6ffe0', emissiveIntensity: 0.6, side: T.DoubleSide })); l.position.set(x + w / 2 - 0.3, h + 0.38, z - 0.2); g.add(l); }
        if (!o.low) for (let i = 0; i < 2; i++) { const m = cyl(0.045, 0.04, 0.09, x - 0.2 + i * 0.4, h + 0.07, z, '#ffffff', 10); m.castShadow = false; } } break;
      case 'chair':
        if(crafted){chair(x,z,w,d,o.rot?Math.PI:0,o.col?col:'#7d3b3d');break}
        box(w * 0.8, 0.08, d * 0.8, x, 0.45, z, col); box(w * 0.8, 0.5, 0.08, x, 0.72, z + d * 0.38, col); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) box(0.04, 0.45, 0.04, x + a * w * 0.33, 0.22, z + b * d * 0.33, '#3a4152', false); break;
      case 'stool':
        if(crafted){
          const top=L.kiln?.568:.74;
          for(let i=0;i<3;i++){const a=i*2.094+.5;work.leg(timber,x+.14*Math.sin(a),0,z+.14*Math.cos(a),top-.06,.036)}
          work.turned(honey,[[0,0],[.2,0],[.222,.035],[.2,.07],[0,.07]],x,top-.08,z,{seg:14});
          work.cushion(L.prism?'#514069':L.tide?'#3c5d5f':'#83403a',.32,.055,.32,x,top,z);
          work.turned(dark,[[.155,0],[.165,.015],[.155,.03]],x,.19,z,{seg:12});
          break;
        }
        if(L.kiln){
          addI(x,.51,z,.43,.088,.43,'#975e41');
          addI(x,.568,z,.39,.04,.39,L.prism?'#433854':L.tide?'#375356':'#773932');
          for(const a of [-1,1]){
            addI(x+.153*a,.155,z,.042,.045,.334,'#bd8853');
            for(const s of [-1,1])addI(x+.153*a,.245,z+.153*s,.058,.49,.058,'#513020');
          }
          break;
        }
        cyl(0.2, 0.2, 0.06, x, 0.72, z, col === acc ? '#ff6ad5' : col); cyl(0.03, 0.03, 0.7, x, 0.35, z, '#9aa4b8', 8); break;
      case 'rug': { const r = new T.Mesh(new T.PlaneGeometry(w, d).rotateX(-Math.PI / 2), new T.MeshLambertMaterial({ map: canvasTex(128, 96, (c) => { if(crafted)return hearthRug(c,col,L.village); c.fillStyle = col; c.fillRect(0, 0, 128, 96); c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 5; c.strokeRect(8, 8, 112, 80); c.strokeStyle = 'rgba(0,0,0,.15)'; c.lineWidth = 2; c.strokeRect(16, 16, 96, 64); }) })); r.position.set(x, 0.01, z); r.receiveShadow = true; g.add(r); } break;
      case 'mat': { const r = box(w, 0.03, d, x, 0.015, z, col, false); } break;
      case 'plant': {
        if(crafted){
          work.at(x,z,x+z,()=>herbPot(work,L.village));
          break;
        }
        cyl(0.2, 0.15, 0.34, x, 0.17, z, '#f4f1ea'); for (let k = 0; k < 6; k++) { const l = new T.Mesh(shapes.sphere(0.2, 8, 6), tm(k % 2 ? '#5fae6a' : '#3f8f52')); l.position.set(x + Math.cos(k * 1.1) * 0.14, 0.5 + (k % 3) * 0.17, z + Math.sin(k * 1.1) * 0.14); l.scale.y = 1.35; l.castShadow = true; g.add(l); } } break;
      case 'pillar': box(w, WH, d, x, WH / 2, z, lam(L.wall)); box(w + 0.04, 0.1, d + 0.04, x, 1.9, z, basic(acc), false); break;
      case 'elevator': { box(w + 0.3, 2.1, 0.08, x, 1.05, 0.05, '#9aa4b8', false); for (const s of [-1, 1]) box(w / 2 - 0.04, 1.95, 0.04, x + s * w / 4, 0.98, 0.1, tm('#c9d2e4'), false); box(0.5, 0.18, 0.02, x, 2.25, 0.1, basic(acc), false); } break;
      case 'cart': { for (const s of [-1, 1]) cyl(0.025, 0.025, 1.3, x + s * w / 2, 0.75, z, '#c9a24a', 6); box(w, 0.05, d, x, 0.15, z, '#c9a24a'); for (let i = 0; i < 3; i++) box(0.55, 0.38 - i * 0.06, 0.3, x - 0.15 + i * 0.12, 0.38 + i * 0.36, z, tm(PAL[(i * 3 + 1) % PAL.length])); } break;
      case 'forge': { box(w, 1.0, d, x, 0.5, z, '#5a4a4a'); box(w * 0.6, 0.45, 0.05, x, 0.55, z + d / 2 + 0.01, basic('#ff7a3a'), false); const hood = new T.Mesh(new T.ConeGeometry(w * 0.6, 1.0, 4), tm('#3a3f4a')); hood.position.set(x, 1.8, z); hood.rotation.y = Math.PI / 4; g.add(hood); box(0.4, 0.9, 0.4, x, 2.5, z, '#3a3f4a', false); glows.push([x, 0.8, z + d / 2, '#ff7a3a']); } break;
      case 'bench':
        if(crafted){
          for(let j=-1;j<=1;j++)work.board(j?timber:honey,w,.1,d/3-.012,x,.87,z+j*d/3);
          legs(x,z,w-.1,d-.06,.83,.085);
          for(let j=-1;j<=1;j++)work.board(timber,w-.3,.045,d/3-.04,x,.24,z+j*d/3.6);
          for(const a of [-1,1])work.board(dark,.06,.13,d-.16,x+a*(w/2-.135),.76,z);
          work.board(dark,w-.26,.12,.045,x,.76,z+d/2-.1);
          // A wooden vice with its turned handle.
          work.board(honey,.34,.2,.09,x-w*.3,.81,z+d/2+.045);
          work.turned(metal,[[0,0],[.025,0],[.025,.1],[0,.11]],x-w*.3,.81,z+d/2+.08,{rx:Math.PI/2});
          work.board(dark,.24,.028,.028,x-w*.3,.81,z+d/2+.17,{rz:.5});
          for(let i=0;i<4;i++)work.board(['#8d8f96','#a9713f','#57545d',metal][i],.25,.08,.12,x-w/2+.5+i*(w-1)/3,.96,z);
          break;
        }
        box(w, 0.08, d, x, 0.88, z, '#a87a52'); for (const s of [-1, 1]) box(0.08, 0.86, d - 0.1, x + s * (w / 2 - 0.1), 0.43, z, '#3a4152'); for (let i = 0; i < 4; i++) box(0.25, 0.08, 0.12, x - w / 2 + 0.5 + i * 0.8, 0.96, z, tm(['#9aa4b8', '#ff8a5a', '#2a2f3c', '#c9d2e4'][i]), false); break;
      case 'toolwall': { box(w, 1.3, 0.05, x, 1.45, 0.04, '#d8c2a8', false); for (let i = 0; i < 9; i++) box(0.06 + (i % 3) * 0.05, 0.35 + (i % 2) * 0.2, 0.03, x - w / 2 + 0.3 + i * (w - 0.6) / 8, 1.45, 0.08, tm(i % 3 ? '#5a6274' : '#ff8a5a'), false); } break;
      case 'anvil': box(0.6, 0.12, 0.3, x, 0.75, z, '#2a2f3c'); box(0.3, 0.55, 0.22, x, 0.42, z, '#2a2f3c'); box(0.5, 0.15, 0.4, x, 0.08, z, '#2a2f3c'); break;
      case 'shelf': { const vert = d > w, L2 = vert ? d : w, D = vert ? w : d;
        if(!crafted)box(w, 2.0, d, x, 1.0, z, tm(o.fill === 'books'||L.kiln ? '#8a5e3a' : '#c9d2e4'));
        else work.at(x,z,vert?(x<7?Math.PI/2:-Math.PI/2):0,()=>{
          for(let i=0,n=Math.ceil(L2/.22);i<n;i++)work.board(i%2?dark:'#633a29',L2/n,2,.045,-L2/2+(i+.5)*L2/n,1,-D/2+.03,{r:.008});
          for(const a of [-1,1]){
            work.board(timber,.085,2.02,D,a*(L2/2-.03),1.01,0);
            work.board(honey,.11,.15,D+.02,a*(L2/2-.03),.075,0);
          }
          for(let r=0;r<4;r++)work.board(honey,L2-.08,.045,D-.04,0,.155+r*.46,0);
          work.board(timber,L2+.08,.065,D+.05,0,2.02,0);
          work.board(honey,L2+.12,.03,D+.08,0,2.065,0,{r:.01});
          work.cut(timber,[[-L2*.34,0],[L2*.34,0],[L2*.2,-.055],[0,-.075],[-L2*.2,-.055]],.03,0,1.99,D/2-.02);
        });
        for (let r = 0; r < 4; r++) { const y = 0.18 + r * 0.46; for (let k = 0.1; k < L2 - 0.1;) { const s = o.fill === 'books' ? 0.06 + Math.random() * 0.05 : o.fill === 'plush' ? 0.3 : 0.18 + Math.random() * 0.1, h = o.fill === 'books' ? 0.26 + Math.random() * 0.1 : o.fill === 'plush' ? 0.24 : 0.14 + Math.random() * 0.12;
          const c = o.fill === 'meds' ? ['#ffffff', '#ffd6e0', '#cfe8ff'][(k * 7 | 0) % 3] : o.fill === 'parts' || o.fill === 'files' ? ['#5a6274', '#9aa4b8', '#3a8fd8', '#c9d2e4'][(k * 7 | 0) % 4] : PAL[(r * 5 + (k * 13 | 0)) % PAL.length];
          const pos = -L2 / 2 + k + s / 2; if (vert) addI(x + (x < 7 ? D / 2 + 0.005 - 0.25 : -D / 2 - 0.005 + 0.25), y + h / 2, z + pos, 0.4, h, s, c); else addI(x + pos, y + h / 2, z + D / 2 - 0.2, s, h, 0.3, c); k += s + 0.02; } } } break;
      case 'bike': { for (const s of [-1, 1]) { const wh = new T.Mesh(new T.TorusGeometry(0.28, 0.07, 8, 16), tm('#16181f')); wh.position.set(x + s * 0.8, 0.35, z); g.add(wh); } box(1.2, 0.3, 0.25, x, 0.65, z, '#ff6ad5'); box(0.5, 0.12, 0.3, x - 0.3, 0.85, z, '#16181f'); box(0.1, 0.5, 0.5, x + 0.7, 0.9, z, '#9aa4b8'); box(w, 0.1, 0.6, x, 0.05, z, '#3a4152'); } break;
      case 'crate':
        if(crafted){
          const h=Math.min(w,.9);
          work.board(dark,w-.07,h-.07,d-.07,x,h/2,z);
          for(const a of [-1,1])for(const b of [-1,1])work.board(timber,.085,h,.085,x+a*(w/2-.045),h/2,z+b*(d/2-.045));
          for(const y of [.16,.5,.84]){
            for(const b of [-1,1])work.board(y===.5?honey:timber,w-.12,h*.25,.03,x,y*h,z+b*(d/2-.022));
            for(const a of [-1,1])work.board(y===.5?honey:timber,.03,h*.25,d-.12,x+a*(w/2-.022),y*h,z);
          }
          for(const i of [-1,0,1])work.board(honey,w-.02,.035,d/3-.02,x,h,z+i*d/3);
          break;
        }
        box(w, Math.min(w, 0.9), d, x, Math.min(w, 0.9) / 2, z, '#a87a52'); box(w + 0.02, 0.06, d + 0.02, x, Math.min(w, 0.9) * 0.6, z, '#7a5a3a', false); break;
      case 'chalkboard': { box(w + 0.2, 1.3, 0.06, x, 1.45, 0.04, '#8a5e3a', false); plane(w, 1.15, new T.MeshLambertMaterial({ map: canvasTex(512, 128, (c) => { c.fillStyle = '#2a4a3a'; c.fillRect(0, 0, 512, 128); c.strokeStyle = 'rgba(255,255,255,.75)'; c.fillStyle = 'rgba(255,255,255,.8)'; c.font = '600 22px system-ui'; c.fillText('Gate Theory 101 · today', 20, 34); c.fillText('E = mana × resonance²', 30, 74); c.lineWidth = 2; c.beginPath(); c.arc(420, 70, 34, 0, 7); c.stroke(); c.beginPath(); c.moveTo(386, 70); c.lineTo(454, 70); c.stroke(); c.fillText('HW: p. 42', 360, 118); }) }), x, 1.45, 0.08); box(w, 0.05, 0.12, x, 0.85, 0.1, '#8a5e3a', false); } break;
      case 'desk':
        if(crafted&&!o.pc){
          plankTop(x,z,w,d,.74,.05);
          legs(x,z,w-.08,d-.12,.715);
          for(const a of [-1,1]){
            work.board(honey,w*.3,.11,.03,x+a*w*.19,.645,z+d/2-.095);
            work.turned(metal,[[0,0],[.016,0],[.028,.026],[0,.04]],x+a*w*.19,.645,z+d/2-.082,{rx:Math.PI/2});
          }
          work.board(dark,w-.28,.04,.05,x,.16,z-d*.28);
          break;
        }
        box(w, 0.05, d, x, 0.74, z, col); for (const s of [-1, 1]) box(0.06, 0.72, d - 0.1, x + s * (w / 2 - 0.05), 0.36, z, '#3a4152', false); if (o.pc) { box(0.6, 0.38, 0.04, x, 1.0, z - 0.2, '#16181f'); const s = plane(0.54, 0.32, basic(acc), x, 1.0, z - 0.175); screens.push(s); addI(x, 0.775, z + 0.06, 0.44, 0.02, 0.14, '#1c2034'); addI(x + 0.33, 0.772, z + 0.07, 0.06, 0.02, 0.1, '#1c2034'); addI(x, 0.79, z - 0.17, 0.05, 0.08, 0.05, '#2a2f3c'); } break;
      case 'sdesk':
        if(crafted){
          plankTop(x,z,w*.82,d*.82,.677,.045);
          legs(x,z,w*.78,d*.74,.655,.04);
          chair(x,z+d*.8,.5,.46,0,'#3c5d5f');
          break;
        }
        box(w * 0.8, 0.04, d * 0.8, x, 0.68, z, '#d8c2a8'); box(w * 0.75, 0.62, 0.04, x, 0.34, z - d * 0.3, '#9aa4b8', false); box(0.42, 0.06, 0.42, x, 0.42, z + d * 0.75, '#3a8fd8'); box(0.42, 0.42, 0.05, x, 0.65, z + d * 0.95, '#3a8fd8', false); break;
      case 'locker': for (let i = 0; i < Math.floor(d / 0.6); i++) { box(w, 1.9, 0.56, x, 0.95, z - d / 2 + 0.3 + i * 0.6, col); box(0.02, 0.3, 0.06, x + w / 2 + 0.005, 1.1, z - d / 2 + 0.45 + i * 0.6, '#c9d2e4', false); } break;
      case 'globe': cyl(0.04, 0.2, 0.7, x, 0.35, z, '#8a5e3a', 8); { const s = new T.Mesh(shapes.sphere(0.28, 18, 12), tm('#3a8fd8')); s.position.set(x, 0.95, z); s.castShadow = true; g.add(s); } break;
      case 'hbed':
        if(cottage){
          work.board(dark,w-.06,.2,d-.06,x,.41,z);
          work.board(linen,w-.08,.21,d-.13,x,.621,z,{r:.08,surf:CLOTH});
          for(const a of [-1,1]){
            work.board(timber,.09,.19,d-.1,x+a*(w/2-.045),.43,z);
            work.cushion('#fff2db',w*.401,.19,.547,x+a*w*.213,.77,z-d*.326);
            for(const [end,top] of [[-1,1.12],[1,.9]]){
              const u=x+a*(w/2-.07),v=z+end*(d/2-.075);
              work.board(timber,.13,top,.13,u,top/2,v,{r:.028});
              work.turned(honey,[[0,0],[.066,0],[.045,.025],[.077,.07],[.048,.11],[0,.125]],u,top-.005,v);
            }
          }
          const half=w/2-.13;
          work.cut(timber,[[-half,0],[half,0],[half,.56],[half*.65,.64],[half*.35,.62],[half*.2,.73],[0,.77],[-half*.2,.73],[-half*.35,.62],[-half*.65,.64],[-half,.56]],.09,x,.42,z-d/2+.076);
          work.cut(honey,[[-.11,0],[0,-.12],[.11,0],[0,.12]],.03,x,.98,z-d/2+.13);
          work.board(timber,w-.2,.3,.08,x,.52,z+d/2-.075);
          work.board(honey,w-.16,.06,.11,x,.69,z+d/2-.075);
          for(const i of [-1,0,1])work.board(dark,w*.22,.16,.025,x+i*w*.27,.51,z+d/2-.03);
          box(w-.08,.136,d*.695,x,.774,z+d*.13,lam('#853654'));
          plane(w-.08,d*.695,new T.MeshLambertMaterial({map:canvasTex(192,160,coverlet)}),
            x,.848,z+d*.13).rotation.x=-Math.PI/2;
          break;
        }
        box(w, 0.5, d, x, 0.4, z, '#c9d2e4'); box(w - 0.1, 0.14, d - 0.1, x, 0.72, z, '#ffffff'); box(w - 0.2, 0.1, 0.4, x, 0.84, z - d / 2 + 0.3, '#f4f6fa', false); K.sheets(x, z + 0.05, w - 0.12, d - 0.1, 0.78, '#cfe8ff'); for (const s of [-1, 1]) box(0.04, 0.25, d * 0.5, x + s * w / 2, 0.9, z, '#9aa4b8', false); break;
      case 'curtain': box(w, 1.8, 0.04, x, 1.0, z, new T.MeshLambertMaterial({ color: '#bfe2f0', transparent: true, opacity: 0.8 }), false); break;
      case 'vending': box(w, 1.8, d, x, 0.9, z, '#ff6ad5'); { const f = box(w * 0.82, 1.1, 0.02, x - 0.05, 1.1, z + d / 2 + 0.01, basic('#eaf6ff'), false); for (let r = 0; r < 4; r++) for (let q = 0; q < 4; q++) addI(x - w * 0.32 + q * w * 0.17, 0.68 + r * 0.26, z + d / 2 - 0.05, 0.1, 0.18, 0.1, PAL[(r + q) % 5]); } break;
      case 'cell': { const x0 = x - w / 2, z1 = z + d / 2; for (let i = 0; i <= Math.round(w / 0.25); i++) cyl(0.025, 0.025, 2.2, x0 + i * 0.25, 1.1, z1, '#5a6274', 6); for (let i = 1; i <= Math.round(d / 0.25); i++) cyl(0.025, 0.025, 2.2, x0, 1.1, z1 - i * 0.25, '#5a6274', 6); box(w, 0.06, 0.06, x, 2.2, z1, '#5a6274'); box(w * 0.6, 0.35, 0.5, x + 0.3, 0.2, z - d / 2 + 0.4, '#9aa4b8'); } break;
      case 'tank': { cyl(w / 2, w / 2, 2.2, x, 1.1, z, '#7a8aa0', 24); for (const y of [0.5, 1.2, 1.9]) cyl(w / 2 + 0.03, w / 2 + 0.03, 0.08, x, y, z, '#5a6274', 24); cyl(0.12, 0.12, 0.6, x + w / 2, 0.5, z, '#3a8fd8', 8).rotation.z = Math.PI / 2; } break;
      case 'pipes': for (let i = 0; i < 3; i++) { const p = cyl(0.1, 0.1, w, x, 1.0 + i * 0.45, 0.2, ['#3a8fd8', '#5a6274', '#ff6ad5'][i], 10); p.rotation.z = Math.PI / 2; } break;
      case 'panel': box(w, 1.1, d, x, 0.55, z, '#3a4152'); { const s = box(w - 0.2, 0.4, 0.02, x, 1.15, z + d / 2, basic('#0c1426'), false); s.rotation.x = -0.3; screens.push(s); for (let i = 0; i < 6; i++) box(0.08, 0.04, 0.08, x - w / 2 + 0.3 + i * 0.36, 1.12, z, basic(i % 3 ? '#5fe0c8' : '#ff5a7a'), false); } break;
      case 'pump': box(w, 0.9, d, x, 0.45, z, '#1f5f8a'); cyl(0.35, 0.35, 0.8, x + 0.3, 1.0, z, '#5a6274', 16).rotation.z = Math.PI / 2; break;
      case 'case': box(w, 0.9, d, x, 0.45, z, '#f4f1ea'); { const gl = box(w - 0.06, 0.4, d - 0.06, x, 1.1, z, new T.MeshLambertMaterial({ color: '#eaf6ff', transparent: true, opacity: 0.3, depthWrite: false }), false); for (let i = 0; i < 6; i++) { const c = cyl(0.1, 0.1, 0.12, x - w / 2 + 0.3 + i * (w - 0.6) / 5, 0.98, z, i % 2 ? '#ff9ab8' : '#fff2e6', 12); c.castShadow = false; } } break;
      case 'espresso': box(w, 0.6, d, x, 1.3, z, '#9aa4b8'); box(w * 0.8, 0.1, 0.1, x, 1.1, z + d / 2, '#2a2f3c', false); break;
      case 'rack': { if (o.dumbbells) { box(w, 0.7, d, x, 0.35, z, '#2a2f3c'); for (let i = 0; i < 6; i++) cyl(0.1, 0.1, 0.4, x, 0.8, z - d / 2 + 0.3 + i * (d - 0.6) / 5, '#5a6274', 10).rotation.x = Math.PI / 2; break; }
        for (const s of [-1, 1]) cyl(0.025, 0.025, 1.5, x + s * w / 2, 0.75, z, '#9aa4b8', 6); const bar = cyl(0.02, 0.02, w, x, 1.45, z, '#9aa4b8', 6); bar.rotation.z = Math.PI / 2;
        for (let i = 0; i < Math.floor(w / 0.22); i++) { const sh = box(0.06, 0.75, 0.5, x - w / 2 + 0.2 + i * 0.22, 1.02, z, tm(PAL[(i * 5 + (x | 0)) % PAL.length])); sh.rotation.y = 0.15; } } break;
      case 'mirror': { const vert = x < 0.5; const m = new T.Mesh(new T.PlaneGeometry(vert ? d : w, 1.9), new T.MeshLambertMaterial({ color: '#cfeaff', emissive: '#9fc8e8', emissiveIntensity: 0.35 })); m.position.set(vert ? 0.03 : x, 1.15, vert ? z : 0.03); if (vert) m.rotation.y = Math.PI / 2; g.add(m); } break;
      case 'mannequin': cyl(0.05, 0.05, 0.9, x, 0.5, z, '#9aa4b8', 6); { const b2 = new T.Mesh(new T.ConeGeometry(0.32, 0.8, 14), tm(col)); b2.position.set(x, 0.95, z); b2.castShadow = true; g.add(b2); const hd = new T.Mesh(shapes.sphere(0.13, 12, 8), tm('#f4f1ea')); hd.position.set(x, 1.6, z); g.add(hd); box(0.4, 0.04, 0.4, x, 0.02, z, '#2a2f3c'); } break;
      case 'cabinet': { const c = new T.Group(); c.position.set(x, 0, z); c.rotation.y = rot; g.add(c); box(w, 1.8, d, 0, 0.9, 0, '#1c2034', true, c); box(w + 0.02, 0.3, d * 0.6, 0, 1.95, 0.1, basic(PAL[(x * 3 | 0) % 5]), false, c); const s = box(w - 0.2, 0.6, 0.02, 0, 1.3, d / 2 + 0.01, basic(['#5fe0c8', '#ff6ad5', '#8fd3ff', '#b57aff'][(x | 0) % 4]), false, c); screens.push(s); box(w, 0.1, 0.4, 0, 0.95, d / 2 + 0.15, '#2a2f3c', false, c); for (const sx of [-0.2, 0.15]) cyl(0.04, 0.04, 0.12, sx, 1.05, d / 2 + 0.2, '#ff5a7a', 8, c); glows.push([x, 1.3, z + (rot ? -0.8 : 0.8), '#ff6ad5']); } break;
      case 'claw': box(w, 0.8, d, x, 0.4, z, '#ff6ad5'); box(w, 1.0, d, x, 1.3, z, new T.MeshLambertMaterial({ color: '#eaf6ff', transparent: true, opacity: 0.25, depthWrite: false }), false); box(w + 0.04, 0.2, d + 0.04, x, 1.9, z, basic('#5fe0c8'), false); for (let i = 0; i < 8; i++) { const p = new T.Mesh(shapes.sphere(0.13, 10, 8), tm(PAL[(i * 3) % PAL.length])); p.position.set(x - 0.35 + (i % 4) * 0.23, 0.92, z - 0.25 + ((i / 4) | 0) * 0.4); g.add(p); } cyl(0.01, 0.01, 0.5, x, 1.55, z, '#9aa4b8', 4); break;
      case 'treadmill': box(w, 0.15, d, x, 0.1, z, '#2a2f3c'); box(w - 0.2, 0.02, d - 0.4, x, 0.18, z + 0.1, '#16181f', false); for (const s of [-1, 1]) box(0.06, 1.1, 0.06, x + s * (w / 2 - 0.05), 0.65, z - d / 2 + 0.2, '#9aa4b8', false); { const c = box(w, 0.3, 0.2, x, 1.2, z - d / 2 + 0.2, '#2a2f3c'); const s = box(w * 0.5, 0.15, 0.01, x, 1.25, z - d / 2 + 0.31, basic(acc), false); screens.push(s); } break;
      case 'weights': box(0.4, 0.4, w * 0.5, x, 0.2, z, '#2a2f3c'); box(0.45, 0.08, w * 0.55, x, 0.44, z, '#ff6ad5'); for (const s of [-1, 1]) box(0.06, 1.1, 0.06, x + s * 0.6, 0.55, z - 0.5, '#9aa4b8', false); { const bar = cyl(0.025, 0.025, 1.8, x, 1.05, z - 0.5, '#c9d2e4', 6); bar.rotation.z = Math.PI / 2; for (const s of [-1, 1]) { const pl = cyl(0.25, 0.25, 0.08, x + s * 0.8, 1.05, z - 0.5, '#16181f', 16); pl.rotation.z = Math.PI / 2; } } break;
      case 'bag': cyl(0.22, 0.22, 1.0, x, 1.0, z, '#a8323a', 14); cyl(0.02, 0.02, 0.6, x, 1.8, z, '#9aa4b8', 4); box(0.06, 2.4, 0.06, x - 0.5, 1.2, z, '#3a4152', false); box(0.6, 0.06, 0.06, x - 0.25, 2.2, z, '#3a4152', false); break;
      case 'kitchen': box(w, 0.95, d, x, 0.475, z, '#c9d2e4'); for (let i = 0; i < 4; i++) { cyl(0.22, 0.2, 0.32, x - w / 2 + 1.2 + i * 2.4, 1.12, z, '#9aa4b8', 14); const st = new T.Sprite(new T.SpriteMaterial({ map: glowTex, color: '#ffffff', transparent: true, opacity: 0.25, depthWrite: false })); st.scale.set(0.6, 0.9, 1); st.position.set(x - w / 2 + 1.2 + i * 2.4, 1.7, z); g.add(st); } break;
      case 'noren': for (let i = 0; i < 4; i++) box(w / 4 - 0.04, 0.55, 0.02, x - w / 2 + w / 8 + i * w / 4, 1.95, z, tm('#2a3150'), false); break;
      case 'dfloor': {
        const nx=Math.round(w),nz=Math.round(d);
        const tiles=new T.InstancedMesh(shapes.box(w/nx-.05,.04,d/nz-.05),basic('#ffffff'),nx*nz);
        const matrix=new T.Matrix4(),color=new T.Color();
        tiles.name='Dance floor';
        for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
          matrix.makeTranslation(x-w/2+(i+.5)*w/nx,.02,z-d/2+(j+.5)*d/nz);
          tiles.setMatrixAt(i*nz+j,matrix);
        }
        let lastBeat=-1;
        floorT.push(beat=>{
          if(beat===lastBeat)return;
          lastBeat=beat;
          for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
            color.setHSL(.47+((i*.13+j*.21+beat*.17)%1)*.47,.85,(i+j+beat)%3===0 ? .62 : .32);
            tiles.setColorAt(i*nz+j,color);
          }
          tiles.instanceColor.needsUpdate=true;
        });
        g.add(tiles);
        box(w + 0.12, 0.03, d + 0.12, x, 0.012, z, basic('#16182a'), false); } break;
      case 'discoball': { const ball = new T.Mesh(new T.IcosahedronGeometry(0.32, 1), new T.MeshStandardMaterial({ color: '#e8eef8', metalness: 0.9, roughness: 0.15, flatShading: true, emissive: '#5a5a7a' })); ball.position.set(x, 2.25, z); g.add(ball); spin.push(ball); cyl(0.01, 0.01, 0.4, x, 2.6, z, '#9aa4b8', 4); } break;
      case 'dj': { box(w, 1.0, d, x, 0.5, z, '#1c2034'); box(w + 0.06, 0.05, d + 0.08, x, 1.02, z, tm('#2a2f3c')); const fr = box(w * 0.9, 0.5, 0.02, x, 0.55, z + d / 2 + 0.01, basic('#b57aff'), false); screens.push(fr);
        for (const s2 of [-1, 1]) { const tt = cyl(0.22, 0.22, 0.04, x + s2 * 0.75, 1.07, z, '#16181f', 18); const lab = cyl(0.07, 0.07, 0.045, x + s2 * 0.75, 1.08, z, '#ff6ad5', 12); spin.push(tt); } box(0.5, 0.05, 0.3, x, 1.07, z, '#3a4152', false); glows.push([x, 1.4, z + 0.8, '#b57aff']); } break;
      case 'speaker': box(w, 1.6, d, x, 0.8, z, '#16181f'); for (const [y2, r2] of [[1.2, 0.3], [0.55, 0.18]]) { const cone = cyl(r2, r2, 0.04, x, y2, z + d / 2 + 0.01, '#2a2f3c', 16); cone.rotation.x = Math.PI / 2; const rim = cyl(r2 * 0.4, r2 * 0.4, 0.05, x, y2, z + d / 2 + 0.02, '#5a5f6e', 12); rim.rotation.x = Math.PI / 2; } break;
      case 'lantern': { const l = new T.Mesh(shapes.sphere(0.22, 12, 10), new T.MeshLambertMaterial({ color: '#ff5a7a', emissive: '#ff5a7a', emissiveIntensity: 0.6 })); l.scale.y = 1.3; l.position.set(x, 1.9, 0.35); g.add(l); glows.push([x, 1.9, 0.6, '#ff8a9a']); } break;
    }
  }
  // what people leave lying about: on every table, counter and desk, chosen to suit the room
  const set = L.clutter || ['cup', 'phone', 'plate'];
  for (const [type, x, z, w, d, o] of L.pieces) { if (o.bare) continue;
    if (type === 'table') K.surface(x, z, w * (o.round ? 0.68 : 1), d * (o.round ? 0.68 : 1), (o.low ? 0.42 : 0.74) + 0.025, set, o.low ? 2 : undefined);
    else if (type === 'counter') { if (w > d) K.surface(x - 0.45, z, w - 1.1, d * 0.75, L.kiln?.725:1.01, L.counter || set); else K.surface(x, z - 0.4, w * 0.75, d - 1.1, L.kiln?.725:1.01, L.counter || set); }
    else if (type === 'desk') K.surface(x + (o.pc ? 0.45 : 0), z + 0.08, w * (o.pc ? 0.4 : 0.85), d * 0.65, 0.765, L.desk || ['cup', 'phone', 'book', 'laptop'], o.pc ? 1 : 3);
    else if (type === 'sdesk') K.surface(x, z, w * 0.72, d * 0.65, 0.70, L.kiln ? ['book','cup'] : ['book', 'phone', 'can', 'book'], 2);
    else if (type === 'bench') K.surface(x, z, w * 0.9, d * 0.75, 0.92, L.kiln ? ['bottle','cup'] : ['bottle', 'can', 'cup'], 3); }
  K.finish();
  if(!work.empty){
    const grain=canvasTex(128,128,paintGrain);grain.wrapS=grain.wrapT=T.MirroredRepeatWrapping;
    const joinery=new T.Mesh(work.build(),new T.MeshLambertMaterial({map:grain,vertexColors:true}));
    joinery.name='Joinery';joinery.castShadow=joinery.receiveShadow=true;g.add(joinery);
  }
  if(L.kiln){
    const round=[],lit=[],tapers=[],groups=lodgingCandles(L);
    for(const set of groups)for(const [dx,dz,h,r] of set.candles)
      tapers.push(addCandle(round,lit,set.x+dx,set.y,set.z+dz,h,r,true));
    const batch=(items,geo,mat)=>{
      const mesh=new T.InstancedMesh(geo,mat,items.length),o=new T.Object3D(),c=new T.Color();
      items.forEach(([x,y,z,w,h,d,col,a=0],i)=>{
        o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.z=a;o.updateMatrix();
        mesh.setMatrixAt(i,o.matrix);mesh.setColorAt(i,c.set(col));
      });
      g.add(mesh);return mesh;
    };
    if(groups.length){
      const wax=batch(round,shapes.cylinder(1,1,1,12),new T.MeshLambertMaterial());
      const fire=batch(lit,flameShape(),new T.MeshBasicMaterial());
      wax.name='Candle wax';fire.name='Candle flames';
      g.userData.candles={wax,fire,tapers};
      g.userData.houseTime=candleBurn(tapers,round,wax,lit,fire);
      candlePools(g,canvasTex,groups);
    }
  }
  if (inst.length) { const im = new T.InstancedMesh(shapes.box(1, 1, 1), new T.MeshLambertMaterial(), inst.length), m4 = new T.Matrix4(), c = new T.Color(); inst.forEach(([x, y, z, w, h, d, col], i) => { m4.makeScale(w, h, d); m4.setPosition(x, y, z); im.setMatrixAt(i, m4); im.setColorAt(i, c.set(col)); }); im.castShadow = true; im.receiveShadow = true; g.add(im); }
  return { g, dispose, glows: glows.concat(K.glows), screens, spin, floorT, tick: K.tick, sky };
}
