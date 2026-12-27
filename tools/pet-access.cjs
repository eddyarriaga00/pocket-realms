// A disposable, already-adopted follower on the age-eight walk with Elias.
const {webkit}=require('playwright'),assert=require('node:assert/strict');
const base=process.env.BASE||'http://127.0.0.1:8242';
(async()=>{
  const {CHILD}=await import('../js/eclipse/childhood.js');
  const b=await webkit.launch({executablePath:process.env.WEBKIT});
  try{
    for(const kind of process.argv.length>2?process.argv.slice(2):['dog','cat','roam']){
      const roam=kind==='roam',species=roam?'dog':kind,dog=species==='dog',width=dog?435:640,name=dog?'Rowan':'Moss';
      const p=await b.newPage({viewport:{width,height:1075-width},isMobile:true,hasTouch:true,serviceWorkers:'block'});
      const errors=[];
      p.on('pageerror',e=>errors.push(e.message));
      p.on('console',m=>{if(/frame failed|shader error/i.test(m.text()))errors.push(m.text())});
      p.setDefaultTimeout(18000);
      await p.route('https://**',r=>r.request().url().startsWith(base+'/')?r.continue():r.abort());
      await p.addInitScript(({beat,kind,name,roam})=>{
        const key='pocketrealms.save.v2';
        if(localStorage.getItem(key))return;
        const lostForest={away:roam,campaign:true,edition:1,age:8,step:0,mode:'standard',child:{v:6,intro:1,beat,cut7:1,i:0,said:{hare:'wide'}}};
        const trailBonds={[kind]:{adopted:true,name,order:'follow',level:2,signal:kind==='dog'?'tap':'blink',affection:3,day:1}};
        localStorage.setItem(key,JSON.stringify({v:3,wv:3,name:'Aster',x:(roam?441:470.5)*16,y:(roam?222:209.5)*16,hp:100,maxHp:100,food:90,warm:100,day:1,t:.44,lvl:5,floor:1,inv:{cooked:2},stats:{lostForest,trailBonds}}));
      },{beat:CHILD.findIndex(b=>b.leadHome),kind:species,name,roam});
      const start=async()=>{
        await p.tap('#start.ready #tapGo',{timeout:60000});
        await p.waitForSelector('#boot',{state:'hidden',timeout:60000});
        await p.waitForFunction(k=>window.__r3?.nearbyPets?.[k],species,{timeout:30000});
        await p.waitForTimeout(1550);
      };
      const shot=async label=>{if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/'+kind+'-'+label+'.jpg'})};
      const state=()=>p.evaluate(k=>{
        const {P}=__game,e=__r3.nearbyPets[k];
        return {first:document.querySelector('#bUse').innerText,other:document.querySelector('#useMore').innerText,friend:__r3.trailFriend?.route[1],
          stance:P.stance,age:P.stats.lostForest.age,patience:e?.patience,dist:e&&Math.hypot(e.pose.x-P.x/16,e.pose.z-P.y/16),pet:P.stats.trailBonds[k],food:P.inv.cooked+(P.inv.cfish||0)};
      },species);
      const care=p.locator('#bUse:visible,#useMore button:visible').filter({hasText:/care/i});
      const act=k=>p.tap('.petBook [data-act="'+k+'"]');
      const open=async()=>{
        await care.tap({timeout:5000});
        assert.equal(await p.inputValue('.petBook input'),name);
        assert(await p.isVisible('.petBook [data-act=pet]'));
      };
      await p.goto(base+'/play.html',{timeout:60000});
      await start();
      await shot('still');
      const before=await state();
      assert(!before.stance&&before.dist<2.2);
      assert.equal(await care.count(),1);
      assert.equal(await p.evaluate(()=>!!__game.P.stats.lostForest.away),roam);
      if(!roam){
        assert.match(before.first,/Chat.*Elias/is);
        assert.match(before.other,/Care/i);
        // The follower leaves the interaction radius between draw and tap.
        const stale=await care.evaluate((button,k)=>{
          const pose=__r3.nearbyPets[k].pose,x=pose.x;
          try{pose.x+=6;button.click();return !!document.querySelector('.petBook')}
          finally{pose.x=x}
        },species);
        assert.equal(stale,false,'stale tap must not open pet controls');
        await p.tap('#bFocus');
        await p.waitForTimeout(400);
        await shot('focus');
      }
      console.log(kind,'standing',before.first.trim(),before.other.trim());
      await open();await p.waitForTimeout(420);await shot('menu');await act('pet');
      assert.equal((await state()).pet.affection,4);
      await open();const meal=(await state()).food;await act('feed');
      assert.equal((await state()).food,meal-1);
      await open();assert(await p.isDisabled('.petBook [data-act=feed]'));await act('stay');
      assert.equal((await state()).pet.order,'stay');
      await p.setViewportSize({width:1075-width,height:width});
      await p.waitForTimeout(1100);
      await open();await act('follow');
      await p.reload({timeout:60000});await start();
      const loaded=await state();
      assert.equal(loaded.pet.name,name);assert.equal(loaded.pet.order,'follow');
      assert.equal(loaded.pet.affection,5);assert.equal(loaded.food,meal-1);
      await open();await act('brush');
      assert.equal((await state()).pet.affection,6);
      assert.deepEqual(errors,[]);
      console.log(kind,'standing, pet, feed once, stay, rotate, follow, reload and brush passed');
      await p.close();
    }
  }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
