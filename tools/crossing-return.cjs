// Mobile saves interrupted either side of the irreversible crossing decision.
const {webkit}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
  const browser=await webkit.launch({executablePath:process.env.WEBKIT});
  try{
    for(const [name,line,rescue,choice] of [['missing',4,null,'straps'],['rush',0,null,'bridge'],['stale',3,'straps','straps'],['clinic',0,null,null],['ford',0,'bridge',null],['cart',0,'straps',null]]){
      if(process.argv[2]&&!process.argv.slice(2).includes(name))continue;
      const page=await browser.newPage({viewport:name==='rush'?{width:640,height:435}:{width:435,height:640},isMobile:true,hasTouch:true,serviceWorkers:'block'});
      const errors=[];
      page.on('pageerror',e=>errors.push(e.message));
      await page.route('https://**',r=>r.abort());
      await page.addInitScript(({line,rescue,choice})=>{
        const key='pocketrealms.save.v2';
        if(localStorage.getItem(key))return;
        const lostForest={campaign:true,edition:1,step:choice?7:11,age:12,mode:'standard',dawn:{intro:1,road:1},seen:{railHome:true,...(!choice&&{safeRoad:true})},
          line,...(rescue&&{rescue}),keepsake:'thread',study:'bridge',awakened:true,defeated:!choice};
        localStorage.setItem(key,JSON.stringify({v:3,wv:3,name:'Aster',x:(choice?439.5:415)*16,y:(choice?242:205)*16,hp:100,maxHp:100,
          food:90,warm:100,inv:{wood:7},lvl:4,floor:1,t:.31,day:1,stats:{lostForest}}));
      },{line,rescue,choice});
      const next=()=>page.tap('#forestScene footer button');
      const start=async()=>{await page.tap('#start.ready #tapGo');await page.waitForSelector('#forestScene p')};
      await page.goto((process.env.BASE||'http://127.0.0.1:8203')+'/play.html');
      await start();
      console.log(name,await page.innerText('#forestScene p'));
      if(choice){
        if(name==='rush')for(let i=0;i<3;i++)await next();
        if(!rescue){
          assert.equal(await page.locator('#forestScene footer button').count(),2);
          await page.locator('#forestScene footer button').nth(choice==='bridge'?0:1).tap();
        }
        const outcome=choice==='bridge'?/bridge gives way/:/straps part/;
        assert.match(await page.innerText('#forestScene p'),outcome);
        await page.reload();await start();
        assert.match(await page.innerText('#forestScene p'),outcome);
        await page.screenshot({path:'/tmp/crossing-'+name+'.png'});
        await next();
        await page.waitForFunction(()=>__game.G3.enemies.some(e=>e.forestShade&&e.kind==='wolf'&&!e.dead),null,{timeout:6000});
        assert.deepEqual(await page.evaluate(()=>{
          const p=__game.P,f=p.stats.lostForest;
          return [f.rescue,f.step,f.keepsake,p.inv.wood,__game.G3.enemies.filter(e=>e.forestShade&&!e.dead).length];
        }),[choice,7,'thread',7,1]);
      }else{
        assert.match(await page.innerText('#forestScene p'),rescue==='bridge'?/by the ford/:rescue==='straps'?/bridge held/:/fresh linen/);
        await next();
        assert.match(await page.innerText('#forestScene p'),/pump sticks/);
      }
      assert.deepEqual(errors,[]);
      await page.close();
    }
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
