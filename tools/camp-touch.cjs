// Isolated legacy slot at Bram's lesson. Only the spawn, supplies and facing
// are staged. Use actual WebKit touch controls for cooking and placement.
const {webkit}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
  const browser=await webkit.launch({executablePath:process.env.WEBKIT});
  try{
    const p=await browser.newPage({viewport:{width:435,height:640},hasTouch:true,isMobile:true,serviceWorkers:'block'});
    const errors=[];
    p.setDefaultTimeout(22000);
    p.on('pageerror',e=>errors.push(e.message));
    p.on('console',m=>{if(/frame failed|checkpoint failed|shader error/i.test(m.text()))errors.push(m.text())});
    await p.route('https://**',r=>r.abort());
    await p.route('**/game.js*',async r=>{
      const response=await r.fetch();
      await r.fulfill({response,body:await response.text()+`
        window.faceClearTile=()=>{
          for(let a=0;a<2*Math.PI;a+=.35){
            P.angle=a;
            if(buildOk())return true;
          }
          return false;
        };`});
    });
    await p.addInitScript(()=>{
      const key='pocketrealms.save.v2';
      if(localStorage.getItem(key))return;
      const lostForest={campaign:true,edition:1,done:true,college:true,step:21,age:18,entry:'lamp',seen:{dispatch:'sound'}};
      const stats={festDay:new Date().toDateString(),lostForest,nq:{on:{s2:{base:0}},done:{s1:1}},
        campKit:{bed:'1'},cooked:'2',fires:'2',got:{cooked:'2'}};
      localStorage.setItem(key,JSON.stringify({v:3,wv:3,floor:1,name:'Aster',x:2824,y:3020,hp:100,maxHp:100,
        food:80,warm:80,lvl:8,xp:12,day:4,t:.3,fires:[[2810,3020,0],[2845,3020,70]],
        inv:{wood:20,stone:9,hide:6,meat:3,cooked:'2',fish:1},stats}));
    });
    const start=async()=>{
      await p.tap('#start.ready #tapGo');
      await p.waitForSelector('body.playing #boot.out',{state:'attached'});
    };
    const read=()=>p.evaluate(()=>{
      const {inv,stats:s}=__game.P;
      return [inv.wood,inv.hide,inv.meat,inv.cooked,s.cooked,s.got.cooked,s.campKit.bed,s.fed];
    });
    const open=async()=>{
      await p.tap('#bPhone');
      await p.tap('#phone.open [data-app=craft],#ecPause [data-p=craft]');
    };
    const snap=async name=>{
      if(!process.env.SHOTS)return;
      await p.waitForTimeout(650);
      await p.screenshot({path:process.env.SHOTS+'/'+name+'.jpg'});
    };
    await p.goto((process.env.BASE||'http://127.0.0.1:8203')+'/play.html');
    await start();
    await p.waitForSelector('#quest:has-text("Backpack → Kit")');
    assert.deepEqual(await read(),[20,6,3,2,2,2,1,0]);
    await p.tap('[aria-label^="Cook: Fire"]');
    assert.deepEqual(await read(),[20,6,2,3,3,3,1,0]);
    await open();
    await p.tap('[data-rsel=roastmeat]');
    await p.tap('[data-craft=roastmeat][data-n="2"]');
    assert.deepEqual(await read(),[20,6,0,5,5,5,1,0]);
    await p.tap('[data-rsel=bed]');
    await p.tap('[data-craft=bed]:not([data-n])');
    await p.tap('[data-openkit]');
    assert.equal(await p.innerText('.kitShelf header span'),'2 packed');
    await snap('packed');
    await p.tap('#tabbody [data-kit=bed]');
    await p.tap('#buildbar [data-done]');
    assert.deepEqual(await read(),[16,3,0,5,5,5,2,0]);
    await p.reload();await start();
    await p.setViewportSize({width:640,height:435});
    await p.waitForSelector('#quest:has-text("Place a bedroll")');
    await snap('before-fuel');
    await p.tap('[aria-label^="Add fuel: Fire"]');
    const save=await p.evaluate(()=>JSON.parse(localStorage.getItem('pocketrealms.save.v2')));
    assert.equal(save.inv.wood,15);
    assert.ok(save.floors[1].fires[0][2]>0);
    await open();
    await p.tap('#bag [data-tab=items]');
    await p.tap('#tabbody [data-kit=bed]');
    assert.ok(await p.evaluate(()=>faceClearTile()));
    await p.waitForSelector('[data-setkit]:enabled');
    await snap('aim-bed');
    await p.tap('[data-setkit]');
    await p.waitForSelector('#quest:has-text("Return to")');
    await p.reload();await start();
    await p.waitForSelector('#quest:has-text("Return to")');
    assert.match(await p.innerText('#quest'),/Bram 2\/2/);
    assert.deepEqual(await read(),[15,3,0,5,5,5,1,1]);
    await snap('camp-done');
    assert.deepEqual(errors,[]);
    console.log('Both layouts, two adjacent fires, batch cooking, cancel, relight, place and two reloads passed');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
