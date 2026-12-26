// Start at the story journal. The lecture, choices and saves use game input.
const {webkit}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
  const browser=await webkit.launch({executablePath:process.env.WEBKIT});
  try{
    for(const layout of ['tall','wide']){
      if(process.argv[2]&&process.argv[2]!==layout)continue;
      const wide=layout==='wide';
      const p=await browser.newPage({viewport:wide?{width:640,height:435}:{width:435,height:640},
        serviceWorkers:'block',isMobile:true,hasTouch:true});
      p.setDefaultTimeout(17000);
      const errors=[];
      p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
      p.on('console',m=>{if(/frame failed|shader error|checkpoint failed/i.test(m.text()))errors.push(m.text())});
      await p.route('https://**',r=>r.abort());
      await p.addInitScript(wide=>{
        const key='pocketrealms.save.v2';
        if(localStorage.getItem(key))return;
        const lostForest={campaign:true,edition:1,step:wide?22:21,age:18,done:!wide,college:true,line:2,seen:{archive:'paper'},
          term:{les:{ward:['10','6'],rune:true},day:'4',used:'1'}};
        localStorage.setItem(key,JSON.stringify({v:3,wv:3,name:'Ash',x:2984,y:2942,hp:80,maxHp:118,food:99,warm:99,inv:{wood:7},
          lvl:4,xp:1,day:4,t:.18,floor:1,stats:{lostForest,civic:wide?{perks:{ward:1}}:{books:[]},nq:{on:{s2:{base:0}},done:{s1:1}}}}));
      },wide);
      const shot=async id=>{if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/'+layout+'-'+id+'.jpg'})};
      const open=async()=>{
        await p.tap('#start.ready #tapGo');
        await p.waitForSelector('body.playing #boot.out',{state:'attached'});
        await p.waitForTimeout(550);
        assert.equal(await p.evaluate(()=>__game.P.stats.lostForest.line),undefined);
        await p.evaluate(()=>__game.openJournal("story"));
        await p.tap('[data-lectures]');
        await p.waitForSelector('#civic .cl-term');
      };
      const state=()=>p.evaluate(()=>{
        const {xp,maxHp,stats}=__game.P;
        return [xp,maxHp,stats.lostForest.term,stats.civic.perks.ward,stats.lostForest.seen.archive];
      });
      try{
        await p.goto((process.env.BASE||'http://127.0.0.1:8203')+'/play.html');
        await open();
        assert.match(await p.innerText('.cl-term'),/16 marks.*\s+1 lecture left today/);
        await p.tap('[data-lec=ward]');
        for(let i=0;i<3;i++)await p.tap('[data-lnext]');
        await p.waitForSelector('[data-lans]');
        if(wide){
          await p.tap('[data-cvx]');
          await p.waitForSelector('#journal.open [data-lectures]');
        }
        await p.reload();await open();
        await p.tap('[data-lec=ward]:has-text("Resume")');
        await p.waitForSelector('[data-lans]');
        await shot('question');
        await p.tap('[data-lans="'+(wide?0:1)+'"]');
        const result=await state();
        assert.equal(result[1],wide?118:128);
        assert.ok(result[0]>1);
        assert.deepEqual(result[2].les.ward,[10,6,wide?6:10]);
        assert.equal(result[2].used,2);
        assert.equal(result[2].pages.ward,undefined);
        assert.deepEqual(result.slice(3),[1,'paper']);
        await p.reload();await open();
        assert.deepEqual(await state(),result);
        assert.equal(await p.locator('[data-lec]').count(),0);
        assert.match(await p.innerText('.cl-term'),/No more lectures today/);
        await shot('result');
        await p.keyboard.press('Escape');
        await p.waitForSelector('#journal.open [data-lectures]');
        await p.tap('#jClose');
        assert.equal(await p.locator('#journal.open,#civic:visible').count(),0);
        const x=await p.evaluate(()=>__game.P.x);
        await p.keyboard.down('d');
        try{await p.waitForFunction(x=>__game.P.x>x+3,x,{timeout:4000})}
        finally{await p.keyboard.up('d')}
        assert.deepEqual(errors,[]);
        console.log(layout,'interrupted lecture, marks, daily limit and one-time perk passed');
      }catch(e){await shot('failed');console.error((await p.innerText('body')).slice(-420));throw e}
      finally{await p.close()}
    }
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
