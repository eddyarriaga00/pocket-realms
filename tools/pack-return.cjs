// A disposable older slot with string quantities and a partially written field kit.
// Only the initial checkpoint is staged. Use pause and pack controls after each reload.
const {webkit}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
  const {CHILD}=await import('../js/eclipse/childhood.js');
  const beat=CHILD.findIndex(b=>b.game==='map');
  const browser=await webkit.launch({executablePath:process.env.WEBKIT});
  try{
    for(const wide of [false,true])for(const id of ['bandage','barkVest','lesson']){
      if(process.argv.length>2&&!process.argv.slice(2).includes(id))continue;
      const p=await browser.newPage({viewport:{width:wide?640:435,height:wide?435:640},hasTouch:true,isMobile:true,serviceWorkers:'block'});
      const errors=[];
      p.setDefaultTimeout(18000);
      p.on('pageerror',e=>errors.push(e.message));
      p.on('console',m=>{if(/frame failed|checkpoint failed|shader error/i.test(m.text()))errors.push(m.text())});
      await p.route('https://**',r=>r.abort());
      await p.addInitScript(({id,beat,to})=>{
        const key='pocketrealms.save.v2';
        if(localStorage.getItem(key))return;
        const lostForest={campaign:true,edition:1,step:21,age:18,publicExam:true,away:true,awakened:true,awakeLevel:4,hall:{oath:'glass'},seen:{farewell:'wick',soundPost:true,wellTest:'shade'}};
        const stats={festDay:new Date().toDateString(),lostForest,fieldNotes:{trait:"hardy"},armour:[],campKit:{bandage:'1'}};
        const lesson=id==='lesson';
        if(lesson){
          stats.recipe='bandage';
          stats.lostForest={campaign:true,edition:1,step:0,age:7,mode:'standard',child:{beat,v:6,intro:1,said:{cricket:'Pip'}}};
        }
        localStorage.setItem(key,JSON.stringify({v:3,wv:3,floor:1,name:'Aster',
          x:lesson?to[0]*16:443.1*16,y:lesson?to[1]*16:218.6*16+18,hp:41,maxHp:100,
          food:62,warm:63,lvl:8,xp:12,day:4,t:.3,inv:{wood:'4',hide:1,berry:'4',gel:'4'},stats}));
      },{id,beat,to:CHILD[beat].to});
      const open=async(reload=false)=>{
        if(reload)await p.reload();else await p.goto((process.env.BASE||'http://127.0.0.1:8203')+'/play.html');
        await p.tap('#start.ready #tapGo');
        await p.waitForSelector('body.playing #boot.out',{state:'attached'});
        await p.waitForSelector('#boot',{state:'hidden'});
        await p.tap('#bPhone');
      };
      const saved=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('pocketrealms.save.v2')));
      const snap=async name=>{
        if(!process.env.SHOTS)return;
        await p.waitForTimeout(400);
        await p.screenshot({path:process.env.SHOTS+'/'+name+(wide?'-wide':'-tall')+'.jpg'});
      };
      const verifyRecord=async xp=>{
        await p.tap('#ecPause [data-p=eclipse]');
        assert.match(await p.innerText('.veilSheet .veilMemory'),/thread in the lamp/);
        assert.equal(await p.getAttribute('.veilSheet progress','value'),String(xp));
        await snap('system');
        await p.tap('.veilSheet [data-p=back]');
        assert.equal(await p.locator('#ecPause [data-p=plan]').count(),0);
      };
      await open();
      if(id==='lesson'){
        await p.waitForSelector('#ecPause [data-p=armour]');
        assert.equal(await p.locator('#ecPause [data-p=plan]').count(),0);
        assert.equal(await p.evaluate(()=>__game.P.stats.recipe),'bandage');
        await p.tap('#ecPause [data-p=armour]');
        await p.waitForSelector('[data-rsel=barkVest]');
        assert.equal(await p.locator('[data-rsel=bandage]').count(),0);
        assert.deepEqual(errors,[]);
        await p.close();
        console.log(id,wide?'landscape':'portrait','passed');
        continue;
      }
      await p.tap('#ecPause [data-p=craft]');
      await p.tap('[data-rsel='+id+']');
      await p.tap('[data-plan='+id+']');
      assert.equal((await saved()).stats.recipe,id);
      if(id==='barkVest'){
        await open(true);
        await p.tap('#ecPause [data-p=plan]');
        await p.tap('[data-craft=barkVest]');
        await p.tap('[data-equip-armour=barkVest]');
        await snap('worn');
        const s=await saved();
        assert.ok(s.xp>12);
        assert.deepEqual([s.inv.wood,s.inv.hide,s.stats.armour.barkVest,s.stats.wornArmour,s.stats.recipe],[0,0,true,'barkVest',undefined]);
        await open(true);
        await verifyRecord(s.xp);
        await p.tap('#ecPause [data-p=armour]');
        assert.equal(await p.getAttribute('[data-equip-armour=barkVest]','aria-pressed'),'true');
        await p.tap('[data-equip-armour=barkVest]');
        const end=await saved();
        assert.equal(end.stats.wornArmour,undefined);
        assert.equal(end.stats.armour.barkVest,true);
        assert.equal(end.xp,s.xp);
      }else{
        await p.tap('[data-craft=bandage][data-n="2"]');
        const s=await saved();
        assert.ok(s.xp>12);
        assert.deepEqual([s.inv.berry,s.inv.gel,s.stats.campKit.bandage,s.stats.recipe],[0,0,3,undefined]);
        await snap('last-batch');
        assert.equal(await p.locator('[data-openkit]').count(),1);
        await p.tap('[data-openkit]');
        await p.tap('#tabbody [data-kit=bandage]');
        const used=await saved();
        assert.equal(used.stats.campKit.bandage,2);
        assert.equal(used.hp,s.hp+40);
        await open(true);
        await verifyRecord(s.xp);
        await p.tap('#ecPause [data-p=pack]');
        await snap('restored');
        assert.equal(await p.evaluate(()=>__game.P.stats.campKit.bandage),2);
        assert.equal((await saved()).xp,s.xp);
        await p.tap('[data-item=wood]');
        await p.tap('[data-field="star/wood"]');
        assert.deepEqual(errors,[]);
        assert.equal((await saved()).stats.fieldNotes.stars.wood,true);
        await p.tap('[data-view=items][data-value=field]');
        await snap('field');
        assert.doesNotMatch(await p.innerText('.fieldKit'),/garage|trunk|street/i);
        await p.tap('[data-field="page/journal"]');
        await p.tap('[data-field="record/wood"]');
        await open(true);
        await p.tap('#ecPause [data-p=pack]');
        assert.equal(await p.getAttribute('[data-field="star/wood"]','aria-pressed'),'true');
        const notes=await p.evaluate(()=>__game.P.stats.fieldNotes);
        assert.deepEqual(notes,{stars:{wood:true},trait:'hardy',protected:'wood'});
        assert.equal((await saved()).stats.lostForest.seen.wellTest,'shade');
      }
      assert.deepEqual(errors,[]);
      await p.close();
      console.log(id,wide?'landscape':'portrait','passed');
    }
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
