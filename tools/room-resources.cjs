// Check GPU resource ownership on every room layout without booting a save.
const {webkit}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const b=await webkit.launch({executablePath:process.env.WEBKIT});
 try{
  const p=await b.newPage({viewport:{width:440,height:956},isMobile:true,hasTouch:true});
  await p.route('**/room-test.html',r=>r.fulfill({contentType:'text/html',body:'<script type="importmap">{"imports":{"three":"./js/vendor/three.module.min.js","three/addons/":"./js/vendor/addons/"}}</script>'}));
  await p.goto((process.argv[2]||'http://127.0.0.1:8175')+'/room-test.html');
  const result=await p.evaluate(async()=>{
    const T=await import('three'), {LAYOUTS}=await import('./js/rooms.js'),{buildRoom}=await import('./js/r3d/rooms3d.js');
    const cache=new Map(),glow=new T.Texture(),shared=new Set([glow]);
    function tm(color){
      if(!cache.has(color))cache.set(color,new T.MeshToonMaterial({color}));
      const m=cache.get(color);shared.add(m);return m;
    }
    let unique=0,refs=0,duplicates=0,borrowed=0,missed=0,instances=0,groups=0;
    const {chapterLayout}=await import('./js/eclipse/interiors.js');
    const layouts=Object.values(LAYOUTS).concat(['keeperHome','washHome','herbHall','starHall'].map(id=>chapterLayout(id,{step:5})),chapterLayout('keeperHome',{step:1}));
    const guests=chapterLayout('keeperHome',{step:8});
    const {populate}=await import('./js/eclipse/household.js');
    populate(guests,{step:8});layouts.push(guests);
    const meal=chapterLayout('keeperHome',{step:0});
    populate(meal,{step:0});layouts.push(meal);
    for(const layout of layouts){
      const fx=buildRoom(layout,tm,glow),seen=new Set(),released=new Set();
      if(layout.alone&&!layout.house){
        const show=fx.g.userData.readKeepsake;
        show({memory:'guide',elapsed:1},false);
        show({memory:'thread',elapsed:1},false);
        show(null,false);
        if(fx.g.getObjectByName('Field guide • first snare').visible||
           fx.g.getObjectByName('Birch signal • tracing thread').visible)throw Error('Inspection left foreground props behind');
      }
      if(layout===meal){
        const board=fx.g.getObjectByName('Ash turntable');
        const mem={peel:3,goodBowl:true};
        fx.g.userData.bowlTick(.18,mem,false);
        if(!(board.rotation.y>0&&board.rotation.y<Math.PI))throw Error('Missing turntable movement');
        fx.g.userData.bowlTick(.01,mem,true);
        if(board.rotation.y!==Math.PI)throw Error('Gentle mode did not settle the bowls');
        for(let i=0;i<150&&!fx.g.getObjectByName('ServingBoard');i++)await new Promise(resolve=>setTimeout(resolve,20));
        if(fx.g.getObjectByName('ServingBoard')?.parent!==board||board.rotation.y!==Math.PI)
          throw Error('Late dish kit lost the swap');
      }
      if(layout===LAYOUTS.club){
        const tiles=fx.g.getObjectByName('Dance floor'),color=new T.Color();
        if(tiles.count!==24)throw Error('Missing dance tiles');
        for(let beat=0;beat<100;beat++){
          fx.floorT[0](beat);
          const version=tiles.instanceColor.version;
          fx.floorT[0](beat);
          if(version!==tiles.instanceColor.version)throw Error('Redundant upload');
          for(let i=0;i<6;i++)for(let j=0;j<4;j++){
            color.setHSL(.47+((i*.13+j*.21+beat*.17)%1)*.47,.85,(i+j+beat)%3===0 ? .62 : .32);
            const actual=new T.Color();
            tiles.getColorAt(i*4+j,actual);
            if(actual.getHex()!==color.getHex())throw Error('Beat color mismatch');
          }
        }
      }
      const watch=e=>{
        if(shared.has(e.target))borrowed++;
        if(released.has(e.target))duplicates++;
        released.add(e.target);
      };
      fx.g.traverse(o=>{
        if(o.isSprite||o.userData.sharedWindow)shared.add(o.geometry);
        if(o.isInstancedMesh){seen.add(o);instances++;}
        if(o.geometry){
          if(!seen.has(o.geometry))unique++;
          refs++;
          seen.add(o.geometry);
        }
        for(const m of [].concat(o.material||[])){
          seen.add(m);
          if(m.map){
            seen.add(m.map);
            if(m.map.image?.width===128 && m.map.image.height===80)shared.add(m.map);
            if(m.map.wrapS===T.RepeatWrapping)groups+=o.geometry.groups.length;
          }
        }
      });
      for(const r of seen)r.addEventListener('dispose',watch);
      fx.dispose();
      for(const r of seen){
        r.removeEventListener('dispose',watch);
        if(!shared.has(r)&&!released.has(r))missed++;
      }
    }
    return {unique,refs,layouts:layouts.length,groups,instances,borrowed,duplicates,missed};
  });
  console.log(result);
  assert.ok(result.unique<result.refs*.7,"Repeated furniture should reuse geometry");
  assert.ok(result.layouts>10 && result.instances>0);
  assert.equal(result.borrowed+result.duplicates+result.missed,0);
  assert.equal(result.groups,3*result.layouts);
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
