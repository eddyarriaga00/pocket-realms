// Disposable pre-claim slots. Stage the NPC approach only. Use real dialogue,
// save, turn-in and reload paths. No network account or personal saves.
const {webkit}=require('playwright');
const assert=require('node:assert/strict');
const lessons=[
  ['ilsa',40,{cooked:2}],['bram',50,{wood:6,hide:2}],
  ['pell',60,{gel:-4,tonic:1}],['nettle',70,{berry:4,essence:2}],
  ['ilsa',90,{iron:2,cooked:2}],['bram',100,{iron:3,stone:6}],['nettle',90,{tonic:2}]
];
(async()=>{
  const browser=await webkit.launch({executablePath:process.env.WEBKIT});
  try{
    for(const [i,[actor,xp,gifts]] of lessons.entries()){
      const id='s'+(i+1);
      if(process.argv.length>2&&!process.argv.slice(2).includes(id))continue;
      const p=await browser.newPage({viewport:i%2?{width:640,height:435}:{width:435,height:640},
        isMobile:true,hasTouch:true,serviceWorkers:'block'});
      const errors=[];
      p.on('pageerror',e=>errors.push(e.message));
      p.on('console',m=>{if(/frame failed|checkpoint failed|shader error/i.test(m.text()))errors.push(m.text())});
      p.setDefaultTimeout(18000);
      await p.route('https://**',r=>r.abort());
      await p.route('**/game.js*',async r=>{
        const response=await r.fetch();
        await r.fulfill({response,body:await response.text()+`
          window.termRate=()=>(1+0.1*partyNear())*(1+(bonus("xp")+SOC.xpBonus())/100);
        `});
      });
      await p.addInitScript(id=>{
        const key='pocketrealms.save.v2';
        if(localStorage.getItem(key))return;
        const lostForest={campaign:true,edition:1,step:21,age:18,mode:'standard',done:true,college:true,
          entry:'well',seen:{dispatch:'line',archive:'cuff',postReply:'silence'},signature:id==='s7'?'moon':undefined};
        const stats={lostForest,k:{slime:7,wolf:7},duels:1,partied:true,caches:{1:['cache1']},
          trackedQuest:id,nq:{on:{[id]:{base:4},errand:{base:8}},done:id==='s4'?[]:{}},npcDone:2};
        localStorage.setItem(key,JSON.stringify({v:3,wv:3,name:'Aster',x:2984,y:2942,hp:100,maxHp:100,
          food:85,warm:80,inv:{wood:7,gel:5,coin:3},lvl:3,xp:100,blade:3,floor:1,t:.31,day:3,
          fires:[[3110,3026,100]],bed:[3200,3030],stats}));
      },id);
      const start=async()=>{
        await p.tap('#start.ready #tapGo');
        await p.waitForSelector('body.playing #boot.out',{state:'attached'});
      };
      const snapshot=()=>p.evaluate(()=>{
        const {inv,xp,lvl,stats:s}=__game.P;
        return {inv,xp,lvl,glass:__game.WISH.glass(),on:s.nq.on,done:s.nq.done,count:s.npcDone,
          rep:s.rep||0,tracked:s.trackedQuest,entry:s.lostForest.entry,sign:s.lostForest.signature};
      });
      const visit=async()=>p.evaluate(actor=>{
        const n=__game.npcs().find(n=>n.id===actor);
        Object.assign(__game.P,{x:n.x+16,y:n.y+15});
        __game.openTalk(n);
      },actor);
      await p.goto((process.env.BASE||'http://127.0.0.1:8203')+'/play.html');
      await start();await visit();
      assert.deepEqual(await p.evaluate(()=>__game.cineS),{q:id,st:'ready'});
      if(i%2)await p.tap('#cineTap');
      await p.tap('#cineSkip');
      // Skipping can reveal choices. Returning one page must hide them
      // and stop the previous press from confirming a reward.
      if(await p.isVisible('#cinePrev')){
        await p.tap('#cinePrev');
        assert.equal(await p.isVisible('#talkBtns'),false);
        const width=p.viewportSize().width;
        if(width===435)await p.touchscreen.tap(218,300);
        else await p.tap('#cineTap');
        await p.waitForFunction(()=>{
          const [at,total]=document.querySelector('#cineCount').textContent.split('/').map(Number);
          return at===total;
        });
        await p.tap('#cineSkip');
      }
      assert.equal(await p.isVisible('body.registerTalk #talkBtns'),true);
      const before=await snapshot();
      const rate=await p.evaluate(()=>termRate());
      assert.deepEqual([before.lvl,before.xp],[3,100]);
      const button=id==='s6'?'[data-sign=moon]':'[data-talk=done]';
      if(process.env.SHOTS)await p.waitForTimeout(750);
      if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/'+id+'.png'});
      const action=p.locator('#talkBtns '+button);
      const usable=await action.evaluate(b=>{
        const r=b.getBoundingClientRect();
        return r.height>=44&&r.left>=0&&r.right<=innerWidth&&r.top>=0&&r.bottom<=innerHeight&&
          b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));
      });
      assert.ok(usable,id+' action visible and reachable');
      await action.tap();
      const claimed=await snapshot();
      assert.deepEqual([claimed.lvl,claimed.xp],[4,before.xp+Math.round(xp*rate)-105]);
      assert.equal(await p.textContent('#cineSkip'),'Close');
      await p.reload();await start();
      if(id==='s7')await p.waitForSelector('#quest:has-text("First term complete")');
      const after=await snapshot();
      console.log(id,{level:after.lvl,xp:after.xp,glass:after.glass-before.glass,inv:after.inv});
      assert.deepEqual([after.lvl,after.xp,after.glass],[4,before.xp+Math.round(xp*rate)-105,before.glass+80]);
      assert.deepEqual([after.count,after.rep,after.on[id],after.done[id],after.tracked],[3,10,undefined,1,undefined]);
      assert.deepEqual([after.entry,after.sign,after.on.errand],['well',i>=5?'moon':undefined,{base:8}]);
      for(const [k,n] of Object.entries({...gifts,coin:Math.round(xp/5)}))
        assert.equal(after.inv[k]-(before.inv[k]||0),n,id+' '+k);
      await visit();
      assert.notEqual(await p.evaluate(()=>__game.cineS?.q),id);
      await p.waitForTimeout(1400);
      assert.deepEqual(await snapshot(),after);
      assert.deepEqual(errors,[]);
      await p.close();
      console.log(id,'reward passed');
    }
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
