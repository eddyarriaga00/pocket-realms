// Partial first-morning journal. Recover an unfinished larch study without
// inventing how the player dealt with the snare or what they told Elias.
const {webkit}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
  const b=await webkit.launch({executablePath:process.env.WEBKIT});
  try{
    const base=process.env.BASE||'http://127.0.0.1:8239';
    for(const wide of [false,true]){
      const p=await b.newPage({viewport:wide?{width:640,height:435}:{width:435,height:640},hasTouch:true,isMobile:true,serviceWorkers:'block'});
      const errors=[];
      p.setDefaultTimeout(45000);
      p.on('pageerror',e=>errors.push(e.message));
      p.on('console',m=>{if(/shader error|frame failed|save could not/i.test(m.text()))errors.push(m.text())});
      await p.route('https://**',r=>r.request().url().startsWith(base+'/')?r.continue():r.abort());
      await p.addInitScript(wide=>{
        const key='pocketrealms.save.v2';
        if(localStorage.getItem(key))return;
        const lostForest={campaign:true,edition:1,age:12,step:5,cuts:'2',dawn:{road:1,intro:1},
          mode:'standard',seen:{farewell:'wick',snare:wide?'track':true,larch:wide?'sketch':true},
          bell:wide?'read':true,promise:wide?'light':true};
        localStorage.setItem(key,JSON.stringify({v:3,wv:3,name:'Aster',x:441.9*16,y:207.2*16,hp:86,maxHp:100,
          food:90,warm:100,inv:{wood:7},lvl:4,xp:26,floor:1,t:.31,day:2,stats:{lostForest}}));
      },wide);
      const notes=p.locator('#jBody details').filter({hasText:'My notebook'});
      const plate=notes.locator('.larchPlate');
      const open=async()=>{
        await p.tap('#start.ready #tapGo');
        await p.waitForSelector('body.playing #boot.out',{state:'attached'});
        await p.tap('#quest');
        await notes.locator('summary').tap();
        await plate.evaluate(el=>el.scrollIntoView({block:'end',behavior:'instant'}));
      };
      const shot=async label=>{
        if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/'+(wide?'wide':'tall')+'-'+label+'.jpg'});
      };
      await p.goto(base+'/play.html');
      await open();
      await plate.locator('[data-larch=bracket]').tap();
      await p.waitForTimeout(250);
      await shot('wrong');
      const legible=await notes.evaluate(el=>{
        const reading=document.querySelector('#jBody').getBoundingClientRect();
        const reply=el.querySelector('[role=status]').getBoundingClientRect();
        const dark=[...el.querySelectorAll('figure p')].every(p=>
          Number(getComputedStyle(p).color.match(/\d+/g)[1])<90);
        return dark&&reply.top>=reading.top&&reply.bottom<=reading.bottom+1;
      });
      assert.ok(legible,'Keep the ink dark and the whole reply above the tabs');
      assert.match(await plate.innerText(),/crumbles/);
      await plate.locator('[data-larch=pitch]').tap();
      await shot('right');
      assert.match(await plate.innerText(),/soften/);
      await p.reload();await open();
      assert.equal(await notes.locator('[data-larch]').count(),0);
      assert.match(await plate.innerText(),/soften/);
      assert.match(await notes.innerText(),/thread between us burns/);
      if(wide){
        assert.match(await notes.innerText(),/followed them to the lamp/);
        assert.match(await notes.innerText(),/I promised Elias/);
      }else assert.doesNotMatch(await notes.innerText(),/I lifted the wire|ears turned back|I told Elias|If the bell rings/);
      assert.deepEqual(await p.evaluate(()=>{
        const {P}=__game,f=P.stats.lostForest;
        return [f.cuts,f.step,f.seen.larch,f.seen.snare,f.promise,P.inv.wood,P.xp];
      }),[2,5,'pitch',wide?'track':true,wide?'light':true,7,26]);
      assert.deepEqual(errors,[]);
      console.log(wide?'wide':'tall','notebook passed');
      await p.close();
    }
  }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
