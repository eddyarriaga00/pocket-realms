// Real floor-two WebKit fight with staged attacks and a full trinket pouch.
// Check both the visible victory and the checkpoint before any delayed toasts.
const {webkit}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
  const browser=await webkit.launch({executablePath:process.env.WEBKIT});
  try{
    for(const width of [435,640]){
      const page=await browser.newPage({viewport:{width,height:width===435?640:435},
        hasTouch:true,isMobile:true,serviceWorkers:'block'});
      const errors=[];
      page.setDefaultTimeout(24000);
      page.on('pageerror',e=>errors.push(e.stack));
      page.on('console',m=>{if(/frame failed|checkpoint failed|shader error/i.test(m.text()))errors.push(m.text())});
      await page.route('https://**',r=>r.abort());
      await page.route('**/js/game.js*',async r=>{
        const res=await r.fetch();
        await r.fulfill({response:res,body:await res.text()+`
          window.stagTest={
            summon(){
              enemies.length=0;spawnT=90;
              if(FLOOR!==2)throw Error('wrong floor');
              let found=false;
              outer:for(let j=0;j<175;j++)outerLane:for(let i=0;i<175;i++){
                const x=(100.5+i)*T,y=(100.5+j)*T;
                if(blocked(x,y,6)||nearWard(x,y,5))continue;
                for(let dx=-70;dx<=70;dx+=6)if(solidTile(world.tileAt(x+dx,y))||nearWard(x+dx,y,0))continue outerLane;
                P.x=x;P.y=y;found=true;break outer;
              }
              if(!found)throw Error('no lane');
              summonBoss();
              Object.assign(boss,{x:P.x+65,y:P.y,atkT:90});
              this.b=boss;
              return boss.max;
            },
            wave(){
              this.x=P.x;this.y=P.y;
              Object.assign(P,{stam:100,iT:0,rollT:0,dashCd:0,angle:0});
              Object.assign(boss,{x:P.x+60,y:P.y,pant:90});
              stagRelease('stomp');
              this.queue=boss.queue.slice();
              for(const q of this.queue){
                const release=q.fn;
                q.fn=()=>{release();this.count=(this.count||0)+1};
              }
            },
            rush(){
              Object.assign(P,{x:this.x,y:this.y,angle:Math.PI/2,iT:0,rollT:0,dashCd:0,ward:0,stam:100});
              Object.assign(boss,{x:P.x+64,y:P.y,pant:0});
              startCharge(1);
              this.before=boss.meter.took;
            },
            finish(){
              const fire={x:P.x+120,y:P.y,life:99,evt:{},max:99};
              flames.push(fire);stagRelease('flare');
              hitBoss(boss.hp+1);
              return {hp:boss.hp,otherFire:flames.includes(fire),trail:flames.filter(f=>!f.evt).length,
                orbs:orbs.filter(o=>o.floorBoss).length,lanes:teles.filter(t=>t.floorBoss).length};
            },
            read(){
              return {phase:boss?.phase,chains:boss?.dash?.chain,tell:boss?.dash?.ph,count:this.count,waves:waves.length,trail:flames.length,
                rushDamage:this.before==null?null:this.b.meter.took-this.before,stam:P.stam,hp:P.hp,stag:P.stats.stags,antler:P.inv.antler,pouch:P.stats.trinkets.length,
                coin:P.inv.coin,ember:P.inv.ember,cinder:P.inv.cinder,cleared:P.cleared[2],term:P.stats.nq?.on?.s5?.base};
            }
          };`});
      });
      await page.addInitScript(()=>{
        const key='pocketrealms.save.v2';if(localStorage.getItem(key))return;
        const lostForest={campaign:true,edition:1,step:21,done:true,college:true,mode:'standard',age:18,entry:'lamp',seen:{dispatch:'sound'}};
        const stats={lostForest,nq:{on:{s5:{base:4}},done:{s1:1}},k:{wolf:5},stags:'1',festDay:new Date().toDateString(),
          trinkets:Array.from({length:12},()=>({s:'dmg',n:'Fine Ring of Edge',v:1,r:1}))};
        localStorage.setItem(key,JSON.stringify({v:3,wv:3,floor:2,maxFloor:2,x:2984,y:2942,hp:180,maxHp:180,lvl:9,day:1,t:.25,
          name:'Ash',food:96,warm:88,stats,inv:{wood:7,coin:2,antler:'1',cinder:2,ember:3}}));
      });
      const start=async()=>{
        await page.tap('#start.ready #tapGo');await page.waitForSelector('#boot',{state:'hidden'});
        await page.waitForFunction(()=>window.stagTest&&!__game.paused);
      };
      const state=()=>page.evaluate(()=>stagTest.read());
      const shot=async name=>{if(process.env.SHOTS)await page.screenshot({path:process.env.SHOTS+'/stag-'+width+'-'+name+'.jpg'})};
      try{
        await page.goto((process.env.BASE||'http://127.0.0.1:8203')+'/play.html');await start();
        assert.equal(await page.evaluate(()=>stagTest.summon()),550);
        assert.equal(await page.evaluate(()=>document.body.classList.contains('cine')),false);
        await page.waitForFunction(()=>stagTest.read().phase==='fight');
        await page.evaluate(()=>stagTest.wave());
        await page.waitForFunction(()=>stagTest.read().waves===3);
        const check=await page.evaluate(()=>{
          const r=__r3,model=r.beasts.get(stagTest.b),pos=new r.T.Vector3();
          model.cr.head.getWorldPosition(pos);pos.project(r.camera);
          const box=q=>document.querySelector(q).getBoundingClientRect();
          const zoom=box('#zoomPill'),bar=box('#bossbar');
          return {head:[pos.x,pos.y,pos.z],separate:bar.right<=zoom.left||bar.top>=zoom.bottom,
            label:document.querySelector('#bossbar small').textContent};
        });
        console.log(width,'stomp',check);
        await shot('stomp');
        assert.ok(check.separate);
        assert.ok(check.head.every(v=>Math.abs(v)<1));
        assert.equal(check.label,'THREE SHOCKWAVES');
        await page.waitForFunction(()=>!stagTest.read().waves);
        assert.equal((await state()).count,3);
        await page.evaluate(()=>stagTest.rush());
        await page.waitForFunction(()=>stagTest.read().tell==='go');
        await page.tap('#bDash');
        await page.waitForFunction(()=>stagTest.read().chains===0);
        const rush=await state();console.log(width,'rush',rush);
        assert.ok(rush.trail>0);
        assert.equal(rush.rushDamage,0);
        const end=await page.evaluate(()=>stagTest.finish());
        console.log(width,'finish',end);
        await page.waitForFunction(()=>stagTest.read().stag===2);
        const won=await state();
        await page.reload();await start();
        const saved=await state();console.log(width,'reload',saved);
        assert.deepEqual([saved.stag,saved.antler,saved.cinder,saved.ember,saved.pouch,saved.cleared,saved.term],[2,2,6,15,12,true,4]);
        assert.equal(won.coin,saved.coin);
        assert.ok(saved.coin>=17);
        assert.deepEqual(end,{hp:0,otherFire:true,trail:0,orbs:0,lanes:0});
        assert.deepEqual(errors,[]);console.log(width,'passed');
      }catch(e){
        console.error(width,e.message,errors,await state().catch(()=>null));await shot('failure');process.exitCode=1;
      }finally{await page.close()}
    }
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
