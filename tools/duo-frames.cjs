// Isolated mobile contexts. Real game loop, rain and attacks, no changes to user storage.
const {webkit}=require('playwright');
const assert=require('node:assert/strict');
const base=process.env.BASE||'http://127.0.0.1:8203', shots=process.env.SHOTS;
(async()=>{
  const browser=await webkit.launch({executablePath:process.env.WEBKIT});
  try{
    for(const width of [435,640]){
      const page=await browser.newPage({viewport:{width,height:1075-width},isMobile:true,hasTouch:true,serviceWorkers:'block'});
      const errors=[];
      page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
      page.on('console',m=>{if(/frame failed|shader error|context lost/i.test(m.text()))errors.push(m.text())});
      await page.route('https://**',r=>r.request().url().startsWith(base+'/')?r.continue():r.abort());
      await page.addInitScript(()=>{
        localStorage.setItem('pocketrealms.save.v2',JSON.stringify({v:3,wv:3,floor:1,x:440.5*16,y:214.4*16,hp:118,maxHp:118,
          food:92,warm:99,name:'Ash',lvl:4,xp:1,day:6,t:.25,inv:{wood:7},stats:{festDay:new Date().toDateString(),
            lostForest:{campaign:true,edition:1,age:15,step:11,awakened:true,mode:'standard',done:false,away:true,seen:{farewell:'wrist'}},
            wep:{cur:'blade',own:['blade','fist','bow','twin','charm']}}}));
      });
      await page.goto(base+'/play.html');
      await page.tap('#start.ready #tapGo');
      await page.waitForSelector('#boot',{state:'hidden'});
      await page.waitForFunction(()=>window.__r3?.heroReady()&&!__game.paused);
      await page.waitForTimeout(1600);
      if(shots)await page.screenshot({path:shots+'/'+width+'.png'});
      const results=await page.evaluate(async detail=>{
        const {R,scene,chars}=__r3,{P,G3}=__game,info=R.info.render;
        const next=()=>new Promise(requestAnimationFrame);
        const data=[],start=[P.x,P.y],moving=new Map();
        function actors(){
          let visible=0;
          for(const [a,c] of chars){
            if(!c.ch.root.visible)continue;
            visible++;
            if(a!==P&&!moving.has(a))moving.set(a,[a.x,a.y]);
          }
          return visible;
        }
        const quality=()=>[R.domElement.width,R.domElement.height,__r3.perf().prK,__r3.perf().tier];
        const settings=quality();
        const key=(type,code)=>window.dispatchEvent(new KeyboardEvent(type,{code,key:code.slice(-1).toLowerCase(),bubbles:true}));
        let last=info.frame,stamp=performance.now();
        for(let i=0;i<120;i++){
          if(i%40===0)key('keydown',i%80?'KeyS':'KeyW');
          if(i%40===16)key('keyup',i%80?'KeyS':'KeyW');
          if(i%40===18)for(const type of ['pointerdown','pointerup']){
            document.getElementById('bAtk').dispatchEvent(new PointerEvent(type,{pointerId:3,pointerType:'touch',button:0,bubbles:true}));
          }
          do{
            await next();
            if(performance.now()-stamp>5000)throw Error('No new gameplay frame in five seconds');
          }while(last===info.frame);
          const now=performance.now();
          data.push([now-stamp,info.calls,info.triangles,P.x,P.y,actors(),P.atkCd]);
          last=info.frame;stamp=now;
        }
        const groups={};
        if(detail){
          const draw=R.renderBufferDirect;
          R.renderBufferDirect=function(cam,sc,g,m,o,part){
            if(sc===scene||cam.isOrthographicCamera){
              const n=(part?part.count:(g.index||g.attributes.position).count)*(o.isInstancedMesh?o.count:1)/3;
              let root=o;while(root.parent&&root.parent!==scene)root=root.parent;
              const id=(cam.isOrthographicCamera?'depth/':'')+(root.name||root.type+root.id)+'/'+(o.name||o.type)+'/'+(m.name||m.type);
              const entry=groups[id]??=[0,0,0];entry[0]++;entry[1]+=Math.round(n);entry[2]+=o.count||1;
            }
            return draw.apply(this,arguments);
          };
          await next();R.renderBufferDirect=draw;
        }
        // Median, 95th percentile and maximum for 120 rendered frames.
        const stat=j=>{
          const a=data.map(row=>row[j]).sort((a,b)=>a-b);
          return [(a[59]+a[60])/2,a[113],a[119]].map(n=>+n.toFixed(1));
        };
        const walkers=[...moving].filter(([a,[x,y]])=>Math.hypot(a.x-x,a.y-y)>1).length;
        const {restarts,failures,lost}=JSON.parse(render_game_to_text());
        return {settings,end:quality(),start,restarts,failures,lost,rain:G3.clock?.rain,walkers,ms:stat(0),
          over50:data.filter(d=>d[0]>50).length,calls:stat(1),tri:stat(2),actors:stat(5),attack:stat(6),
          travel:Math.max(...data.map(d=>Math.hypot(d[3]-start[0],d[4]-start[1]))),
          top:Object.entries(groups).sort((a,b)=>b[1][1]-a[1][1]).slice(0,15)};
      },!!process.env.DETAIL);
      console.log(width,JSON.stringify(results));
      assert.ok(results.rain&&results.travel>10&&results.actors[1]>=2&&results.attack[2]>0,'Expected rain, movement, actors and attacks');
      assert.ok(!results.lost&&!results.failures&&!results.restarts,'Renderer lost or restarted');
      assert.deepEqual(results.settings,results.end);
      assert.deepEqual(errors,[]);
      await page.close();
    }
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
