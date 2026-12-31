// Run against a local build with BASE, WEBKIT and optional SHOTS.
// Load an older save without any gear-recognition state and approach three
// residents. Never inject the greeting or replace the speech player.
const {webkit}=require('playwright');
const assert=require('node:assert/strict');
const {BASE,WEBKIT,SHOTS}=process.env;
const stops=[
  ['kaji','Kaji','heron','Heron’s Reach. Give yourself room to swing.'],
  ['bram','Old Bram',null,'I can hear that iron coat halfway across the bridge.'],
  ['pell','Pell','lampwake','Lampwake? Haven’t seen one since the last rider came through.']
];
(async()=>{
  const browser=await webkit.launch({executablePath:WEBKIT});
  try{
    for(const width of [640,435]){
      const page=await browser.newPage({viewport:{width,height:1075-width},isMobile:true,hasTouch:true,serviceWorkers:'block'});
      const files=[],errors=[];
      page.on('pageerror',e=>errors.push(e.message));
      page.on('response',r=>{
        const file=new URL(r.url()).pathname.split('/').pop();
        if(file.startsWith('passing-')&&r.ok())files.push(file);
      });
      await page.route('https://**',r=>r.abort());
      await page.addInitScript(()=>{
        const lostForest={campaign:true,edition:1,age:18,mode:'standard',seen:{},step:20,done:true,away:true,
          child:{done:true,v:6,intro:1,beat:2,i:0,said:{cricket:'Pip'}}};
        localStorage.setItem('pocketrealms.save.v2',JSON.stringify({v:3,wv:3,floor:1,x:440.5*16,y:214.4*16,
          hp:118,maxHp:118,food:92,warm:99,name:'Ash',lvl:4,xp:1,day:6,t:.32,inv:{wood:7,coin:50},
          stats:{festDay:new Date().toDateString(),lostForest,swords:{own:['heron','lampwake'],cur:'heron'},
            armour:{ironCoat:true},wornArmour:'ironCoat',wep:{cur:'blade',own:['blade','fist','bow','twin','charm']}}}));
      });
      await page.goto((BASE||'http://127.0.0.1:8000')+'/play.html');
      await page.tap('#start.ready #tapGo');
      await page.waitForFunction(()=>window.__r3?.heroReady()&&!__game.paused);
      await page.waitForTimeout(1400);
      for(const [id,speaker,sword,line] of stops){
        await page.evaluate(([id,sword])=>{
          const g=__game,p=g.P,n=g.G3.npcs.find(n=>n.id===id);
          if(id!=='kaji')p.stats.swords.cur=sword;
          // Stand on opposite sides of the market to avoid greeting both vendors.
          for(let j=0;j<16;j++){
            const a=(id==='bram'?-.6:id==='pell'?-2.6:-1.2)+j*Math.PI/8;
            const x=n.x/16-1.45*Math.cos(a),z=n.y/16-1.45*Math.sin(a);
            if(!g.blk(x,z)){
              Object.assign(p,{x:x*16,y:z*16,angle:a});
              __r3.stage(a,true,.14);
              return;
            }
          }
          throw Error('No space to approach '+id);
        },[id,sword]);
        await page.waitForFunction(name=>{
          const frame=__game.G3.voiceFrame;
          return frame?.speaker===name&&frame.level>.025;
        },speaker,{timeout:22000});
        const caption=page.locator('#subs .passer');
        assert.equal(await caption.locator('span').textContent(),line);
        assert.equal(await caption.locator('b').textContent(),speaker);
        assert.ok(files.includes('passing-'+id+'-'+(sword||'ironcoat')+'.mp3'));
        if(SHOTS)await page.screenshot({path:SHOTS+'/'+id+width+'.png'});
        await page.waitForFunction(()=>!__game.G3.voiceFrame);
        console.log(width,speaker,line);
      }
      assert.deepEqual(errors,[]);
      await page.close();
    }
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
