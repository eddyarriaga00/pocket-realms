// Touch combat on Kasumi, Last Breath, rewards and an interrupted Pack save.
const {webkit}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
  const browser=await webkit.launch({executablePath:process.env.WEBKIT});
  try{
    for(const wide of [false,true]){
      const layout=wide?'wide':'tall';
      if(process.argv[2]&&process.argv[2]!==layout)continue;
      const p=await browser.newPage({viewport:wide?{width:640,height:435}:{width:435,height:640},
        isMobile:true,hasTouch:true,serviceWorkers:'block'});
      p.setDefaultTimeout(22000);
      const errors=[];
      p.on('pageerror',e=>{console.error(e.message);errors.push(e.message)});
      p.on('console',m=>{if(/frame failed|checkpoint failed|shader error/i.test(m.text()))errors.push(m.text())});
      await p.route('https://**',r=>r.abort());
      await p.route('**/js/game.js*',async r=>{
        const response=await r.fetch();
        // Exercise both paths without changing any other combat rolls.
        const source=(await response.text()).replace(/const relicDrop=[^;]+;/,'const relicDrop='+wide+';');
        await r.fulfill({response,body:source+`
          window.saddle={
            protect(){
              P.ward=4;P.iT=0;
              const hp=P.hp;
              hurt(20,P.x+14,P.y,'Monster attack');
              return [P.hp===hp,P.ward,P.riding];
            },
            hit(){
              Object.assign(P,{hp:4,iT:0,dashT:0,rollT:0,ward:0,breathCd:0});
              hurt(30,P.x+12,P.y,'Monster attack');
              return [P.hp,P.rally,P.mount?.up,P.breathCd];
            },
            target(rare=true){
              enemies=[];spawnT=90;
              Object.assign(P,{angle:0,atkCd:0,stam:100,fp:100});
              const e=mkEnemy('wolf',P.x+16,P.y);
              Object.assign(e,{rare:rare?'Greyjaw':null,hp:rare?1:200,max:rare?1:200,frozen:90,fade:1});
              enemies.push(e);this.foe=e;
            },
            state(){
              const snapshot=JSON.parse(localStorage.getItem('pocketrealms.save.v2'));
              const values=p=>[p.stats.rares,p.stats.k?.wolf,p.stats.wolves,p.inv.hide,p.inv.meat,p.inv.coin,p.stats.trinkets.length,p.lvl,p.xp];
              return {hp:P.hp,foe:this.foe?.hp,riding:!!P.riding,live:values(P),saved:values(snapshot)};
            }
          }; `});
      });
      await p.addInitScript(wide=>{
        const key='pocketrealms.save.v2';
        if(localStorage.getItem(key))return;
        const lostForest={campaign:true,edition:1,age:15,step:11,awakened:true,awakeLevel:4,
          mode:'standard',away:true,seen:{farewell:'wrist'}};
        const charm={n:'Worn Charm of Vigor',s:'hp',v:'8',r:'0'};
        const stats={lostForest,wep:{cur:'blade',own:['blade','fist','bow']},
          relics:{bag:[null,{id:'7',slot:'cuff',set:'star',star:4,lv:1,main:'atk'}],eq:{cuff:7}},
          mounts:{0:'horse'},rares:'2',wolves:'4',k:{wolf:'4'},trinkets:[null,...Array(wide?12:1).fill(charm)],wornI:'1',
          festDay:new Date().toDateString()};
        // Use a night save so the injected wolf is not removed at dawn.
        localStorage.setItem(key,JSON.stringify({v:3,wv:3,floor:1,x:440.5*16,y:214.4*16,hp:40,maxHp:108,
          food:92,warm:99,name:'Ash',lvl:8,xp:1,day:4,t:.87,inv:{berry:3},stats}));
      },wide);
      const start=async()=>{
        await p.tap('#start.ready #tapGo');
        await p.waitForSelector('#boot',{state:'hidden'});
        await p.waitForFunction(()=>window.saddle&&!__game.paused&&document.body.classList.contains('eclipseRoam'));
      };
      await p.goto((process.env.BASE||'http://127.0.0.1:8203')+'/play.html');await start();
      const tap=id=>p.tap('#ecPause [data-p='+id+']');
      const pause=()=>p.tap('#bPhone');
      const state=()=>p.evaluate(()=>saddle.state());
      const shot=async name=>{if(!process.env.SHOTS)return;await p.waitForTimeout(320);await p.screenshot({path:process.env.SHOTS+'/'+layout+'-'+name+'.jpg'})};
      const settle=on=>p.waitForFunction(on=>!__game.P.mount&&!!__game.P.riding===on,on);
      const ride=async on=>{
        await pause();
        const action=p.locator('#ecPause [data-p=ride]');
        assert.equal(await action.innerText().then(s=>s.trim().toLowerCase()),on?'ride kasumi':'dismount');
        if(on)await shot('ride');
        await tap('ride');
        await settle(on);
      };
      try{
        await ride(true);
        await p.evaluate(()=>saddle.target(false));
        await p.tap('#bAtk');
        await p.waitForFunction(()=>saddle.foe.hp<200);
        assert.ok((await state()).riding);
        assert.deepEqual(await p.evaluate(()=>saddle.protect()),[true,0,true]);
        await shot('mounted');
        await ride(false);
        await pause();
        await tap('ride');
        assert.deepEqual(await p.evaluate(()=>saddle.hit()),[1,2,0,75]);
        await settle(false);
        await p.evaluate(()=>saddle.target());
        await p.tap('#bAtk');
        await p.waitForFunction(()=>saddle.foe.dead);
        const kill=await state();
        console.log(layout,kill);
        assert.ok(kill.hp>=3&&!kill.riding);
        assert.deepEqual(kill.saved,kill.live);
        const [rares,wolves,count,hide,meat,coin,size,level,xp]=kill.live;
        assert.deepEqual([rares,wolves,count,hide,meat,size,level],[3,5,5,2,1,wide?12:2,8]);
        assert.ok(coin>=(wide?19:9)&&xp>1&&xp<150);
        assert.ok(await p.evaluate(()=>JSON.parse(localStorage.getItem('pocketrealms.save.v2')).feats.wolf));
        await shot('victory');
        const banner=await p.locator('#banner').boundingBox();
        const drop=await p.locator('#relicPop.on').count();
        assert.equal(drop,Number(wide));
        if(wide){
          const card=await p.locator('#relicPop').boundingBox();
          assert.ok(card.x+card.width<=270&&card.y+card.height<300);
        }
        if(banner)assert.ok(banner.x+banner.width<=(wide?270:225),'reward covers the fight');
        await pause();await tap('beast');
        const book=p.locator('#bestiary');
        assert.match(await book.innerText(),/mountain wolf/i);
        await book.locator('header button').tap();
        await p.reload();await start();
        const resumed=await state();
        assert.deepEqual(resumed.live,kill.saved);
        assert.deepEqual(await p.evaluate(()=>{
          const s=__game.P.stats.relics;
          return [s.eq.cuff,s.bag.map(r=>r.id),s.nid];
        }),wide?[7,[7,8],9]:[7,[7],8]);
        assert.ok(!resumed.riding);
        await pause();await tap('eclipse');
        await shot('private');
        assert.ok((await p.locator('.veilSheet').innerText()).includes(String(xp)));
        await tap('back');await tap('pack');
        const wear=p.locator('#tabbody [data-wear="0"]');
        await wear.scrollIntoViewIfNeeded();
        await shot('pouch');
        assert.equal(await p.locator('#tabbody [data-wear]').count(),size);
        await wear.tap();
        assert.equal(await p.evaluate(()=>__game.P.maxHp),100);
        await wear.tap();
        assert.equal(await p.evaluate(()=>__game.P.maxHp),108);
        await p.tap('#tabbody [data-offer="0"]');
        await p.tap('#tabbody [data-keep]');
        assert.deepEqual((await state()).live,kill.live);
        await p.tap('#tabbody [data-offer="0"]');
        await shot('sell');
        assert.equal(await p.locator('#tabbody .trk').evaluateAll(rows=>rows.every(r=>r.scrollWidth<=r.clientWidth+1)),true);
        await p.tap('#tabbody [data-scrap="0"]');
        assert.deepEqual(await p.evaluate(()=>[__game.P.maxHp,__game.P.stats.wornI]),[100,-1]);
        assert.deepEqual((await state()).saved.slice(5,7),[coin+5,size-1]);
        await p.tap('#bagClose');
        if(await p.locator('#ecPause').count())await tap('resume');
        await p.waitForFunction(()=>!__game.paused);
        assert.deepEqual(errors,[]);
        console.log(layout,'saddle, ward, Last Breath, retaliation, rewards, reload, System and Pack passed');
      }catch(e){
        await shot('error');console.log(await state(),errors);throw e;
      }finally{await p.close()}
    }
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
