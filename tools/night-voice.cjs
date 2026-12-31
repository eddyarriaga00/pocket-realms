// Real WebKit audio and isolated pre-update saves. BASE points at tools/serve.py.
const {webkit}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
  const {CHILD}=await import('../js/eclipse/childhood.js');
  const {CAST_CUES}=await import('../js/eclipse/cast-cues.js');
  const {NARRATOR_CUES}=await import('../js/eclipse/narrator-cues.js');
  const browser=await webkit.launch({executablePath:process.env.WEBKIT});
  const base=process.env.BASE||'http://127.0.0.1:8203';
  try{
    for(const name of process.argv.length>2?process.argv.slice(2):['6','7','1','2','3','4','5','second-bolt','downstream','groove']){
      const run=Number(name),key='night-'+(run?'run-'+name:name);
      const text=(run?CAST_CUES:NARRATOR_CUES)[key].text;
      const repel=[0,1,2,2,2,2,0,0][run]||0;
      const beat=CHILD.findIndex(b=>b.hunter&&(b.repel||0)===repel);
      const child={beat,v:6,intro:1,cut7:1,i:0,said:{},chase:[0,0,0,0,1,0,1,2][run]||0};
      if(run<=3)child.echo={beat,hits:run===2?2:1};
      if(run===5)child.said.drewHunter=true;
      if(!run){
        child.dialogue={beat,part:name==='second-bolt'?'bolt':'boltReply',line:0};
        if(name!=='second-bolt')child.said.door=name==='downstream'?'river':'still';
      }
      const width=run%2||name==='groove'?640:435;
      const page=await browser.newPage({viewport:{width,height:1075-width},isMobile:true,hasTouch:true,serviceWorkers:'block'});
      const errors=[],files=[];
      page.on('pageerror',e=>errors.push(e.message));
      page.on('request',r=>{if(r.url().includes('/voice/'))files.push(r.url().split('/').pop())});
      await page.route('https://**',r=>r.request().url().startsWith(base+'/')?r.continue():r.abort());
      await page.addInitScript(child=>{
        const lostForest={edition:1,campaign:true,mode:'standard',step:0,age:7,child};
        localStorage.setItem('pocketrealms.save.v2',JSON.stringify({v:3,wv:3,floor:1,x:444*16,y:205*16,hp:100,maxHp:100,
          name:'Aster',food:90,warm:100,inv:{wood:7},lvl:4,t:.31,day:1,stats:{lostForest}}));
      },child);
      try{
        await page.goto(base+'/play.html');
        await page.tap('#start.ready #tapGo');
        await page.waitForFunction(({run,text})=>{
          if(run)return [...document.querySelectorAll('#subs .line')].some(r=>
            r.querySelector('span')?.textContent===text&&r.querySelector('b')?.textContent==='Elias'&&r.clip?.time>.25);
          const d=document.querySelector('#forestScene');
          return d?.querySelector('p')?.textContent===text&&d.voiceLine?.time>.25;
        },{run,text},{timeout:13000});
        assert(files.includes(key+'.mp3'));
        if(process.env.SHOTS)await page.screenshot({path:process.env.SHOTS+'/'+key+'.jpg'});
        if(!run){
          await page.waitForSelector('#forestScene footer button:enabled',{timeout:21000});
          const door=await page.evaluate(()=>__game.P.stats.lostForest.child.said?.door);
          assert.equal(door,child.said.door);
        }
        assert.deepEqual(errors,[]);
        console.log('passed',key,width);
      }catch(e){
        console.error(key,files,errors,await page.locator('#subs, #forestScene').allTextContents());
        throw e;
      }finally{await page.close()}
    }
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
