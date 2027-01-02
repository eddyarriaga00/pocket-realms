// Watch the visible arms on the game's own clock, every rendered frame and
// across page changes. Reduced motion holds a pose per page, so only the
// frames inside a page are compared there.
// peak: one joint's turn. world: forearm or hand against the body, with the
// joints above added in. move: hand travel. raw: the same world turn per
// 60th of a second inside a page, for runs with the turn cap switched off.
// held: palm to prop while a school hand should be on it.
module.exports=(page,scene,calm)=>page.evaluate(({scene,calm})=>{
  const previous=new Map();
  let shown;
  const motion=window.__motion={peak:0,joint:'',frames:0,world:0,move:0,raw:0,held:0};
  // A tap can move the pose on to the next page before the page itself turns,
  // so raw samples wait two frames and skip the moments after a tap.
  let shownAt,last=0,gap=0,tapped=0,pending=[0,0];
  document.addEventListener('click',()=>{tapped=performance.now();pending=[0,0]},true);
  const V=(x,y,z)=>new __r3.T.Vector3(x,y,z);
  const frame=()=>{
    requestAnimationFrame(frame);
    const {chars,scene:world,T}=__r3,d=document.querySelector('#forestScene');
    const root=world.getObjectByName(scene);
    let visible=!!root;
    for(let o=root;o;o=o.parent)visible&&=o.visible;
    if(!d||!visible){previous.clear();return}
    if(calm&&shown!==d.pageStart)previous.clear();
    shown=d.pageStart;
    motion.frames++;
    // The pose trails the clock by a frame, so a stall shows one frame late.
    const now=performance.now(),t=now-d.pageStart,slow=Math.max(1,now-last,gap)/16.7;
    gap=last?now-last:0;
    const turned=shownAt!==d.pageStart;
    shownAt=d.pageStart;last=now;
    if(turned)pending=[0,0];
    else motion.raw=Math.max(motion.raw,pending.shift());
    let fastest=0;
    let hero,amelia;
    for(const [a,{ch}] of chars)if(ch.root.visible){
      if(a===__game.P)hero=ch;else if(a.name==='Amelia')amelia=ch;
      ch.root.updateWorldMatrix(true,true);
      const body=ch.root.matrixWorld.clone().invert(),facing=ch.root.getWorldQuaternion(new T.Quaternion()).invert();
      for(const name of ['head','upper_armL','forearmL','handL','upper_armR','forearmR','handR']){
        const bone=ch.bones['DEF-'+name],q=bone.quaternion.clone().normalize();
        const turn=facing.clone().multiply(bone.getWorldQuaternion(new T.Quaternion())).normalize();
        const at=bone.getWorldPosition(new T.Vector3()).applyMatrix4(body).multiplyScalar(ch.root.scale.y);
        const o=previous.get(bone),delta=(o?.q.angleTo(q)||0)*180/Math.PI;
        if(delta>motion.peak){
          motion.peak=delta;
          motion.joint=(a.name||'hero')+' '+name+' '+Math.round(t)+' '+d.querySelector('p').textContent.slice(0,30);
        }
        if(o&&/forearm|hand/.test(name)){
          const deg=o.turn.angleTo(turn)*180/Math.PI;
          motion.world=Math.max(motion.world,deg);
          if(!turned&&t>100&&now-tapped>500)fastest=Math.max(fastest,deg/Math.max(1,slow));
          if(name.startsWith('hand'))motion.move=Math.max(motion.move,o.at.distanceTo(at));
        }
        previous.set(bone,{q,turn,at});
      }
    }
    if(!turned)pending.push(fastest);
    // Hands are due on their props from 1.1s until they lift away at 2.19s.
    if(scene!=='Arlen school'||calm||t<1100||t>2150||!hero||!amelia)return;
    const text=d.querySelector('p').textContent;
    const palm=(ch,side)=>ch.bones['DEF-hand'+side].localToWorld(V(0,.09,.02)).sub(root.position);
    const due=(ch,side,point)=>motion.held=Math.max(motion.held,palm(ch,side).distanceTo(point));
    if(/How many posts/.test(text)){
      const c=root.getObjectByName('Arlen chalk');
      due(amelia,'L',V(.025,.16,0).applyQuaternion(c.quaternion).add(c.position));
    }else if(/Six is the number|Seven! One to start/.test(text)){
      const peg=root.getObjectByName('School peg').position.clone().add(V(0,.065,0)),six=/Six is/.test(text);
      due(six?hero:amelia,six?'R':'L',peg);
    }else if(/Amelia reminds you|Amelia asks you to watch|Cut both red/.test(text)){
      const pull=/Cut both red/.test(text)?1:(world.getObjectByName('Blue stop knot').scale.x-.89)/.11;
      due(amelia,'R',V(.088,.841,.337));
      due(amelia,'L',V(.091+.136*pull,.949+.036*pull,.342));
      due(hero,'R',V(-.12-.154*pull,.72-.037*pull,.338));
    }
  };
  requestAnimationFrame(frame);
},{scene,calm});

// Inspect solver output only in the isolated diagnostic browser. No user-facing
// switch and no alteration to the code exercised by the normal routes.
module.exports.uncap=page=>page.route(/\/r3d\/pose\.js(?:\?.*)?$/,async route=>{
  const response=await route.fetch();
  const body=(await response.text()).replace('export function followArms(ch,dt,still){',
    'export function followArms(ch,dt,still){still=true;window.__uncapped=true;');
  await route.fulfill({response,body});
});
