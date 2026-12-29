// BASE=http://127.0.0.1:8203 node tools/eclipse-presentation.cjs
// A returning student and an unfinished journey. No personal saves.
const {webkit}=require('playwright');
const assert=require('node:assert/strict');

async function check(browser,student){
  const page=await browser.newPage({isMobile:true,hasTouch:true,viewport:{width:435,height:640},serviceWorkers:'block'});
  const errors=[];
  page.on('pageerror',err=>errors.push(err.message));
  page.setDefaultTimeout(60000);
  await page.route('https://**',r=>r.abort());
  await page.addInitScript(student=>{
    const key='pocketrealms.save.v2';
    if(localStorage.getItem(key))return;
    const lostForest={campaign:true,edition:1,age:student?18:12,step:student?18:5,awakened:true,
      mode:'standard',away:!student,done:student,college:student,seen:{farewell:'wrist'},
      storyPlace:{x:440.5*16,y:201.9*16,label:'Prepare for winter'}};
    const save={v:3,wv:3,name:'Ash',floor:1,x:440.5*16,y:214.4*16,day:2,t:.25,lvl:9,xp:32,
      hp:42,maxHp:108,food:94,warm:97,inv:{wood:2,stone:13,berry:6,hide:12,iron:7,coin:98},
      stats:{lostForest,festDay:new Date().toDateString(),cargo:{'car/sedan':{wood:9}}}};
    localStorage.setItem(key,JSON.stringify(save));
  },student);
  const start=async()=>{
    await page.tap('#start.ready #tapGo');
    await page.waitForSelector('#boot',{state:'hidden'});
    await page.waitForFunction(()=>window.__game&&!__game.paused);
  };
  const shot=async name=>{
    if(process.env.SHOTS)await page.screenshot({path:process.env.SHOTS+'/'+name+'.png'});
  };
  try{
    await page.goto((process.env.BASE||'http://127.0.0.1:8203')+'/play.html?nodive');
    await start();
    if(student){
      await page.tap('#bPhone');
      await page.waitForSelector('#phone.fieldIndex.open');
      assert.equal(await page.locator('#phone :is(.island,.dock,.app,.homebar,.sbar,.dev)').count(),0);
      assert.equal(await page.locator('#phone [data-app]').count(),13);
      assert.match(await page.locator('#phWid').innerText(),/Aetheris and the coast/i);
      for(const [width,height] of [[435,640],[640,435],[380,580],[594,368],[320,568]]){
        await page.setViewportSize({width,height});await page.waitForTimeout(500);
        await shot('field-journal-'+width);
        const fit=await page.locator('.folio').evaluate(f=>{
          const r=f.getBoundingClientRect(),home=f.querySelector('#phHome'),bar=f.querySelector('footer');
          return [home.scrollWidth-home.clientWidth,bar.scrollWidth-bar.clientWidth,r.left,r.right,r.top,r.bottom,innerWidth,innerHeight];
        });
        const [bodySpill,buttonsSpill,left,right,top,bottom,w,h]=fit;
        assert.ok(bodySpill<=1&&buttonsSpill<=1&&left>=0&&right<=w-(width===320?0:72)&&top>=0&&bottom<=h+1,
          'Field journal fit at '+width+' '+fit);
      }
      await page.tap('#phWid summary');
      await page.waitForSelector('#phWid .outlook');
      await page.tap('#phWid summary');
      await page.tap('#phone [data-app=relic]');
      await page.waitForSelector('#phApp .rhero img');
      await page.tap('[data-rslot=phones]');
      assert.match(await page.locator('#phApp').innerText(),/circlet/i);
      assert.doesNotMatch(await page.locator('#phApp').innerText(),/headphones|neon requiem/i);
      await shot('circlet');
      await page.tap('#phBack');
      await page.tap('#phHomeBar');
      await page.tap('#bPhone');
      await page.tap('.folio footer summary');
      await page.tap('#phNow [data-go=relic]');
      await page.tap('#phHomeBar');
      await page.setViewportSize({width:435,height:640});
      await page.tap('#phone [data-app=bag]');
      await page.tap('#tabbody [data-view=items][data-value=field]');
      const kit=page.locator('#bag .fieldKit');
      assert.doesNotMatch(await kit.innerText(),/trunk|garage|streets?/i);
      await kit.locator('[data-field="page/journal"]').tap();
      assert.doesNotMatch(await kit.innerText(),/street|cash/i);
      await kit.locator('[data-field="page/local"]').tap();
      await kit.locator('[data-field="route/supply"]').tap();
      const found=await page.evaluate(()=>{
        const {P,G3}=__game,mark=P.stats.marks[1];
        P.x=mark.x*16;P.y=mark.y*16;
        const q=G3.streetItems().find(q=>q.x===P.x&&q.y===P.y);
        return [q.fieldGood,q.id,q.item,P.inv[q.item]||0];
      });
      assert.equal(found[0],true);
      await page.tap('#bPhone');await page.tap('#phone [data-app=bag]');
      await page.tap('#tabbody [data-view=items][data-value=field]');
      await page.tap('[data-field=sweep]');
      await page.tap('#bagClose');
      await page.tap('#phHomeBar');
      await page.waitForFunction(([,,item,n])=>JSON.parse(localStorage.getItem('pocketrealms.save.v2')).inv[item]>n,found);
      await page.reload();await start();
      assert.deepEqual(await page.evaluate(([,id,item,n])=>{
        const {P,G3}=__game;
        return [P.inv[item]>n,G3.opened(G3.streetItems().find(q=>q.id===id)),P.stats.cargo['car/sedan'].wood];
      },found),[true,true,9]);
      await page.tap('#mini');await page.waitForSelector('#map.open:not(.surveyOpen)');
      for(const [width,height] of [[435,640],[640,435]]){
        await page.setViewportSize({width,height});await page.waitForTimeout(350);
        assert.ok(await page.evaluate(()=>{
          const rect=id=>document.querySelector(id).getBoundingClientRect();
          const a=rect('#mapName'),b=rect('.atlasBar'),close=rect('#mapClose');
          return a.width>0&&(a.bottom<=b.top||a.right<=b.left)&&close.right<=innerWidth-72;
        }),'Atlas title or close control obstructed');
        await shot('atlas-'+width);
        await page.tap('#mFind');await page.waitForSelector('#mQuery');await page.tap('#mFind');
      }
      await page.tap('#mapClose');
    }
    await page.evaluate(()=>{
      const {P,hurt}=__game;
      Object.assign(P,{hp:3,iT:0,ward:0,breathCd:48,rollT:0,dashT:0});
      hurt(999,P.x,P.y-10,'Hunger');
    });
    await page.waitForSelector('#dead.on');
    assert.match(await page.locator('#fallPlace').innerText(),student?/Aetheris/i:/Lost Forest/i);
    for(const [width,height] of [[435,640],[640,435]]){
      await page.setViewportSize({width,height});await page.waitForTimeout(500);
      assert.match(await page.locator('#respawn').evaluate(el=>getComputedStyle(el).fontFamily),/Cinzel|Garamond/);
      assert.ok(await page.locator('#dead').evaluate(el=>el.scrollWidth<=el.clientWidth+1));
      await shot((student?'term':'forest')+'-return-'+width);
    }
    await page.tap('#routeBag');await page.tap('#respawn');
    await page.waitForFunction(()=>!__game.P.dead);
    assert.deepEqual(await page.evaluate(()=>{const {P}=__game;return [P.hp===P.maxHp,P.inv.wood,P.stats.lostForest.seen.farewell]}),[true,0,'wrist']);
    assert.deepEqual(errors,[]);
  }finally{await page.close()}
}

(async()=>{
  const b=await webkit.launch({executablePath:process.env.WEBKIT});
  try{await check(b,false);await check(b,true);console.log('Forest and first-term presentation, gear, map and recovery passed')}
  finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
