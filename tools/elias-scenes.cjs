// BASE=http://127.0.0.1:8000 node tools/elias-scenes.cjs
// Clean browser contexts with old-format checkpoints. No player data.
const assert = require('node:assert/strict');
const {webkit} = require('playwright');
(async () => {
  const {CHILD, cricketGreeting} = await import('../js/eclipse/childhood.js');
  const browser = await webkit.launch({executablePath: process.env.WEBKIT});
  try {
    for (const [name, width] of [['Pip',435], ['Thimble',640], ['chain',435], ['chain',640]]) {
      const shore = name === 'chain';
      const beat = CHILD.findIndex(b => shore ? b.shore : b.mid === 'mark');
      const row = CHILD[beat];
      const words = shore ? row.shore.reply.ears[2] : cricketGreeting({said:{cricket:name}})[2];
      const page = await browser.newPage({
        viewport:{width,height:1075-width},isMobile:true,hasTouch:true,serviceWorkers:'block'
      });
      const errors=[];
      page.on('pageerror',e=>errors.push(e.message));
      await page.route('https://**',r=>r.request().url().startsWith(process.env.BASE+'/')?r.continue():r.abort());
      await page.addInitScript(({beat,name,shore,i})=>{
        const key='pocketrealms.save.v2';
        if(localStorage.getItem(key))return;
        const child={beat,i,v:6,intro:1,cut7:shore?1:0,
          said:shore?{cricket:'Pip',shore:'ears'}:{cricket:name},
          dialogue:{beat,part:shore?'shoreReply':'post',line:0}};
        const lostForest={campaign:true,edition:1,step:0,age:7,mode:'standard',child};
        // Even a shore reply with a stale rail position must resume at the wreck.
        localStorage.setItem(key,JSON.stringify({v:3,wv:3,name:'Aster',x:444*16,y:205.6*16,
          hp:100,maxHp:100,food:90,warm:100,inv:{wood:7},lvl:4,floor:1,t:.31,day:1,stats:{lostForest}}));
      },{beat,name,shore,i:row.shore?.at||0});
      const start=async()=>{
        await page.tap('#start.ready #tapGo');
        await page.waitForFunction(text=>{
          const d=document.querySelector('#forestScene');
          return d?.querySelector('p')?.textContent===text && d.voiceLine?.time>0;
        },words);
      };
      await page.goto((process.env.BASE||'http://127.0.0.1:8000')+'/play.html');
      await start();
      if(shore){
        await page.reload();await start();
        const [x,y]=row.pts[row.shore.at];
        const pos=await page.evaluate(()=>[__game.P.x/16,__game.P.y/16,__game.P.riding,__game.G3.child.shoreListen]);
        assert(Math.hypot(pos[0]-x,pos[1]-y)<=row.r);
        assert(pos[2]&&!pos[3]);
      }
      await page.evaluate(()=>{for(let i=0;i<6;i++)document.querySelector('#forestScene footer button').click()});
      await page.waitForFunction(s=>document.querySelector('#forestScene p')?.innerText.includes(s),
        shore?'chain knocks':name==='Pip'?'glass once':'his thumb');
      assert.equal(await page.locator('#forestScene h2').textContent(),'Narrator');
      if(shore)await page.waitForFunction(()=>__game.G3.child.shoreListen);
      const next=page.locator('#forestScene footer button').first();
      assert(await next.isDisabled());
      await page.waitForFunction(()=>document.querySelector('#forestScene h2')?.textContent==='Elias');
      await page.waitForSelector('#forestScene footer button:enabled');
      assert.equal(await page.locator('#forestScene p').textContent(),words);
      assert.deepEqual(errors,[]);
      console.log('passed',name,width);
      await page.close();
    }
  } finally {await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1});
