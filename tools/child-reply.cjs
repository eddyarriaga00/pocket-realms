// Resume isolated saves at the question, choose, then reload during Elias's answer.
const {webkit}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
  const {CHILD}=await import('../js/eclipse/childhood.js');
  const browser=await webkit.launch({executablePath:process.env.WEBKIT});
  try{
    const scenes=CHILD.flatMap((b,beat)=>b.tracking?[
      {beat,age:b.age,to:b.pts[0],key:'firstTracks',choices:[['away','Show me'],['door','You hop']]},
      {beat,age:b.age,to:b.pts[3],key:'hare',choices:[['wait','Four clean prints'],['wide','a way out']]}
    ]:b.key?[{...b,beat}]:[]);
    for(const b of scenes)if(!process.env.KEYS||process.env.KEYS.split(',').includes(b.key))for(const [side,[value,fragment]] of b.choices.entries()){
      const {beat}=b;
      const page=await browser.newPage({viewport:side?{width:640,height:435}:{width:435,height:640},isMobile:true,hasTouch:true,serviceWorkers:'block'});
      const errors=[];
      page.setDefaultTimeout(30000);
      page.on('pageerror',e=>errors.push(e.message));
      await page.route('https://**',r=>r.abort());
      await page.addInitScript(({beat,age,to,line,part})=>{
        const key='pocketrealms.save.v2';
        if(localStorage.getItem(key))return;
        const lostForest={campaign:true,edition:1,step:0,age,mode:'standard',
          child:{beat,v:6,intro:1,cut7:1,said:{cricket:'Pip'},i:0,dialogue:{beat,part,line}}};
        localStorage.setItem(key,JSON.stringify({v:3,wv:3,name:'Aster',x:to[0]*16,y:to[1]*16,
          hp:100,maxHp:100,food:90,warm:100,inv:{wood:7,berry:3},lvl:4,floor:1,t:.31,day:1,stats:{lostForest}}));
      },{beat,age:b.age,to:b.to,line:b.lines?b.lines.length-1:0,part:b.lines?'question':b.key});
      await page.goto((process.env.BASE||'http://127.0.0.1:8203')+'/play.html');
      await page.tap('#start.ready #tapGo');
      await page.locator('#forestScene.choice footer button').nth(side).tap();
      for(let n=0;n<2;n++){
        if(n){await page.reload();await page.tap('#start.ready #tapGo')}
        await page.waitForFunction(text=>document.querySelector('#forestScene')?.textContent.includes(text),b.reply?b.reply[value][2].slice(4,24):fragment);
        await page.waitForSelector('#boot',{state:'hidden'});
        if(b.key==='hare')assert.equal(await page.evaluate(()=>__game.P.stats.lostForest.child.i),3);
        if(n&&process.env.SHOTS)await page.screenshot({path:process.env.SHOTS+'/'+b.key+'-'+side+'.png'});
        assert.deepEqual(await page.evaluate(k=>{
          const {P,room}=__game,c=P.stats.lostForest.child;
          return [P.name,P.lvl,P.inv.wood,c.beat,c.said[k],c.said.cricket,room.chapter==='keeperHome'];
        },b.key),['Aster',4,7,beat,value,'Pip',!!b.inside]);
      }
      await page.tap('#forestScene footer button');
      if(b.key==='firstTracks'){
        await page.waitForFunction(()=>__game.P.stats.lostForest.child.i===1);
        assert.equal(await page.evaluate(()=>__game.P.stats.lostForest.child.beat),beat);
      }else await page.waitForFunction(i=>__game.P.stats.lostForest.child.beat===i,beat+1);
      assert.deepEqual(errors,[]);
      console.log('Resumed',b.key,value);
      await page.close();
    }
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
