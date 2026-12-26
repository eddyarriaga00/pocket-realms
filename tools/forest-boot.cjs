// Observe a fresh save and a return during the illustrated prologue. Keep
// timing diagnostic only. The invariants apply equally on a slow device.
const {webkit,chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
  const engine=process.env.CHROMIUM?chromium:webkit;
  const browser=await engine.launch(engine===chromium&&process.platform==='darwin'?
    {args:['--use-gl=angle','--use-angle=metal']}:{});
  try{
    const page=await browser.newPage({viewport:{width:+process.env.WIDTH||390,height:+process.env.HEIGHT||844},hasTouch:true,isMobile:true,serviceWorkers:'block'});
    const errors=[],earlyProps=[];
    page.on('console',m=>{if(/frame failed|checkpoint failed|shader error/i.test(m.text()))errors.push(m.text())});
    page.on('request',r=>{
      if(/\/(blanket-bell|waymark|winter-gifts|measure-post|forest-craft|keeper-heirlooms)\.glb/.test(r.url()))earlyProps.push(r.url());
    });
    page.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)});
    // Optional same-device comparison of the three shared outfit atlases.
    // Test only the renderer's fallback, leaving other bitmap users alone.
    if(process.env.ATLAS_FALLBACK)await page.route('**/js/r3d/knight.js',async route=>{
      const response=await route.fetch(),src=await response.text();
      const body=src.replace('const image=await new T.ImageBitmapLoader()', 'throw Error("No WebP bitmap");const image=await new T.ImageBitmapLoader()');
      assert.notEqual(src,body);
      await route.fulfill({response,body});
    });
    await page.addInitScript(profile=>{
      const boot=window.bootTrace={maxGap:0,progress:[],longFrames:[]};
      if(profile){
        const gl=WebGL2RenderingContext.prototype,upload=gl.texSubImage2D;
        boot.atlases=[];
        gl.texSubImage2D=function(...args){
          const image=args.at(-1);
          if(image?.width!==1536||image.height!==1024)return upload.apply(this,args);
          const t=performance.now(),result=upload.apply(this,args);
          boot.atlases.push({kind:image.constructor.name,ms:Math.round(performance.now()-t)});
          return result;
        };
      }
      addEventListener('click',event=>{
        if(event.target.closest('#enter,#tapGo'))boot.committed=performance.now();
      },true);
      let last;
      function frame(){
        const now=performance.now(),r=window.__r3,g=window.__game;
        if(last){
          const gap=Math.round(now-last);
          boot.maxGap=Math.max(boot.maxGap,gap);
          // Record the stage at the *start* of the gap. The first long
          // frame can occur before the game's own frame counter exists.
          if(gap>100)boot.longFrames.push({start:Math.round(last),gap,at:boot.progress.at(-1)??'modules'});
        }
        last=now;
        const pct=document.querySelector('#boot .bbar')?.getAttribute('aria-valuenow');
        if(pct&&+pct!==boot.progress.at(-1))boot.progress.push(+pct);
        if(!boot.hero&&g?.P&&r?.heroReady?.()&&r.chars?.has(g.P)){
          boot.hero=r.chars.get(g.P).ch;
          boot.origin=[g.P.x,g.P.y];
          boot.camera=[r.camera.position.x,r.camera.position.z];
        }
        if(!document.querySelector('#forestScene[open]'))requestAnimationFrame(frame);
        else {
          boot.story=Math.round(now);
          boot.wait=Math.round(now-boot.committed);
          boot.marks=performance.getEntriesByType('mark')
            .filter(m=>m.name.startsWith('realms:')).map(m=>[m.name.slice(7),Math.round(m.startTime)]);
        }
      }
      requestAnimationFrame(frame);
    },!!(process.env.PROFILE_ATLASES||process.env.ATLAS_FALLBACK));
    // Optional failure injection. The first visit throws during the shader
    // warmup and the reload simulates a driver that never signals ready.
    let attempts=0;
    if(process.env.SHADER_FALLBACK)await page.route('**/js/r3d/world3d.js',async route=>{
      const response=await route.fetch(),source=await response.text();
      const mock=attempts++?'false':'(()=>{throw new Error("warmup unavailable")})()';
      // A material disposed between compile and poll has no current program.
      // Put it first so the test also verifies the next material gets checked.
      const body=source.replace('R.compile(view,camera,scene)','new Set([{},...R.compile(view,camera,scene)])')
        .replace('program.isReady()','(window.checkedLiveShader=true,'+mock+')');
      assert.notEqual(body,source,'Missing shader warmup test hook');
      await route.fulfill({response,body});
    });
    await page.goto((process.argv[2]||'http://127.0.0.1:8176')+'/play.html?nochild');
    let home;
    for(const fresh of [true,false]){
      if(!fresh)await page.reload();
      await page.tap('#start.ready #tapGo');
      if(fresh)await page.tap('#enter');
      await page.waitForFunction(()=>bootTrace.story&&__r3.scene.getObjectByName('BlanketBell'));
      assert.deepEqual(errors,[]);
      const report=await page.evaluate(()=>{
        const {hero,...trace}=bootTrace;
        const {P}=__game,f=P.stats.lostForest;
        return {...trace,reused:hero===__r3.chars.get(P).ch,home:[f.home.x,f.home.y],age:f.age,line:f.line};
      });
      console.log(fresh?'Fresh':'Resume',JSON.stringify(report));
      const marks=Object.fromEntries(report.marks);
      assert.ok(report.wait>0&&marks['draw-ready']<=marks['journey-ready']);
      assert.ok(marks['cast-ready']<=marks['assembly-start']&&marks['assembly-ready']<=marks['draw-start']);
      if(report.atlases){
        assert.equal(report.atlases.length,3);
        if(process.env.ATLAS_FALLBACK)assert.ok(report.atlases.every(a=>a.kind==='HTMLImageElement'));
      }
      if(process.env.SHADER_FALLBACK)assert.ok(await page.evaluate(()=>window.checkedLiveShader));
      if(fresh)home=report.origin;
      assert.deepEqual(report.home,home);
      assert.equal(report.line,fresh?0:1);
      assert.equal(report.age,12);
      assert.ok(report.reused);
      assert.ok(Math.hypot(report.camera[0]-440.5,report.camera[1]-214.5)<10);
      assert.equal(report.progress.at(-1),100);
      assert.deepEqual(report.progress,[...report.progress].sort((a,b)=>a-b));
      if(fresh)await page.tap('#forestScene button');
    }
    if(process.env.SHADER_FALLBACK)assert.equal(attempts,2);
    assert.deepEqual(earlyProps,[],'Encounter models loaded before leaving the prologue');
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
