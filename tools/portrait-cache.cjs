const {webkit}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
  const browser=await webkit.launch();
  try {
    const p=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,serviceWorkers:'block'});
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    await p.goto((process.argv[2]||'http://127.0.0.1:8175')+'/play.html?nodive');
    await p.waitForSelector('#start.ready');
    await p.tap('#tapGo');await p.tap('#enter');
    await p.waitForFunction(()=>window.__r3?.heroReady());
    const party=await p.evaluate(()=>{
      const cards=new Set();
      for(let avatar=1;avatar<=6;avatar++){
        const canvas=__r3.portrait({avatar},{hi:1,yaw:.16});
        cards.add(canvas.toDataURL());
      }
      return cards.size;
    });
    assert.equal(party,6);
    const report=await p.evaluate(()=>{
      const {portrait,renderer}=__r3;
      const draw=(yaw,style='spiky')=>portrait({avatar:4,style},{bust:1,yaw});
      const standard=draw(), front=draw(0), angled=draw(.32);
      const before=renderer.info.memory.geometries;
      const same=draw(0,'short')===front;
      const distinct=draw(.34)!==angled;
      const growth=renderer.info.memory.geometries-before;
      const classic=portrait({style:'spiky'},{bust:1});
      const other=portrait({style:'short'},{bust:1});
      const full=portrait({avatar:4},{hi:1});
      const strip=document.createElement('div');
      strip.style.cssText='position:fixed;inset:0;z-index:2147483647;background:#111;display:grid;grid-template-columns:repeat(3,125px);align-content:start';
      document.body.append(strip);
      for(const c of [standard,front,angled,classic,other,full]){
        const copy=document.createElement('canvas');
        copy.width=c.width;copy.height=c.height;
        copy.getContext('2d').drawImage(c,0,0);
        copy.style.cssText='position:relative;width:125px;background:#243859';
        strip.append(copy);
      }
      return {same,distinct,front:standard!==front,defaultYaw:draw(.38)===standard,
        growth,classic:classic!==other,full:full.width===300 && full.height===388};
    });
    console.log(report);
    await p.screenshot({path:'/tmp/portraits.png',clip:{x:0,y:0,width:390,height:330}});
    assert.ok(report.same && report.distinct && report.front && report.defaultYaw);
    assert.ok(report.classic && report.full && report.growth===0);
    // Inspect alpha in the upper half. Shoulder cropping is intentional.
    const clipped=await p.evaluate(()=>{
      const styles='short buzz high afro twists fade cornrows bun mohawk locs curly ponytail long spiky braids twin bob wild'.split(' ');
      return styles.filter(style=>{
        const c=__r3.portrait({style},{bust:true});
        const {width:w,height:h}=c;
        const pixels=c.getContext('2d').getImageData(0,0,w,h/2).data;
        let top=h;
        for(let y=0;y<h/2;y++)for(let x=0;x<w;x++){
          if(pixels[(y*w+x)*4+3]<30)continue;
          if(x<5 || x>=w-5)return true;
          top=Math.min(top,y);
        }
        return top<5 || top>h*.2;
      });
    });
    assert.deepEqual(clipped,[]);
    // New angles force studio renders without introducing new shared meshes.
    const retained=await p.evaluate(()=>{
      const {portrait,renderer}=__r3;
      const render=yaw=>portrait({style:'spiky'},{yaw,extra:{cape:'#993344'}});
      render(.1);
      const before=renderer.info.memory.geometries;
      for(let i=1;i<=8;i++)render(i*.022);
      return renderer.info.memory.geometries-before;
    });
    console.log('Retained geometries after eight classic portraits:',retained);
    assert.equal(retained,0);
    const studio=await p.evaluate(async()=>{
      const {CAMFADE,HAIR_T}=await import('./js/r3d/character.js');
      const previous=CAMFADE.value, wind=HAIR_T.value;
      try {
        return [0,4].map(avatar=>{
          // Explicit default height forces a second render of the same pose.
          const draw=height=>__r3.portrait({avatar,style:'short'},{bust:1,yaw:.27,extra:{height}});
          CAMFADE.value=0;
          const a=draw(undefined);
          CAMFADE.value=1.5; HAIR_T.value=12;
          const b=draw(1.78);
          if(a===b)throw Error('Expected two independent studio renders');
          const pixels=c=>c.getContext('2d').getImageData(0,0,c.width,c.height).data;
          const left=pixels(a),right=pixels(b);
          let changed=0;
          for(let i=0;i<left.length;i+=4){
            if(left[i]!==right[i] || left[i+1]!==right[i+1] ||
               left[i+2]!==right[i+2] || left[i+3]!==right[i+3])changed++;
          }
          return {avatar,changed,restored:CAMFADE.value===1.5 && HAIR_T.value===12};
        });
      } finally {CAMFADE.value=previous; HAIR_T.value=wind;}
    });
    console.log('World fade vs clear studio',studio);
    assert.ok(studio.every(s=>s.changed===0 && s.restored));
    const recovered=await p.evaluate(async()=>{
      const {CAMFADE,HAIR_T}=await import('./js/r3d/character.js');
      const fade=CAMFADE.value,wind=HAIR_T.value;
      const {portrait,renderer:r}=__r3;
      const target=r.getRenderTarget(), read=r.readRenderTargetPixels;
      const count=r.info.memory.geometries;
      let failed=false;
      r.readRenderTargetPixels=()=>{throw Error('test readback');};
      try { portrait({style:'spiky'},{yaw:.71}); }
      catch(e){failed=e.message==='test readback';}
      finally {r.readRenderTargetPixels=read;}
      return failed && HAIR_T.value===wind && CAMFADE.value===fade && target===r.getRenderTarget() && count===r.info.memory.geometries &&
        !!portrait({style:'spiky'},{yaw:.71});
    });
    assert.ok(recovered);
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
})();
