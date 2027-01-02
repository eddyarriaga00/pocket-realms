// Sen's counter close-up: the hero says the answer before it counts. Isolated saves.
// NODE_PATH=… WEBKIT=… BASE=http://127.0.0.1:8203 node tools/muster-reply.cjs
const {webkit}=require('playwright');
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const watch=require('./insert-helper.cjs');
const take=readFileSync(__dirname+'/../sounds/voice/cast/reply-2-115.mp3');

(async()=>{
  const browser=await webkit.launch({executablePath:process.env.WEBKIT});
  // Caption only for every hero, then a stand-in take of each answer to prove a later one plays.
  const answers=['Two on the wall','Five on the wall'];
  const runs=[1,2,3,4,5,6].map(hero=>({hero,pick:hero%2,voiced:false}))
    .concat([0,1].map(pick=>({hero:3,pick,voiced:true})));
  try{
    for(const {hero,pick,voiced} of runs){
      const words=answers[pick],board=['two','five'][pick];
      const page=await browser.newPage({viewport:{width:435,height:640},isMobile:true,hasTouch:true,serviceWorkers:'block'});
      const errors=[],asked=[];
      page.on('pageerror',e=>errors.push(e.stack));
      await page.route('https://**',r=>r.abort());
      if(voiced){
        await page.route('**/js/eclipse/cast-cues.js*',async route=>{
          const response=await route.fetch();
          await route.fulfill({response,body:await response.text()+
            '\nCAST_CUES["muster-test"]={speaker:"You",avatar:3,route:"hero-reply",text:"'+words+'"};\n'});
        });
        await page.route('**/sounds/voice/cast/muster-test.mp3*',route=>{
          asked.push(route.request().url());
          return route.fulfill({contentType:'audio/mpeg',body:take});
        });
      }
      await page.addInitScript(hero=>{
        const key='pocketrealms.save.v2';
        if(localStorage.getItem(key))return;
        const lostForest={campaign:true,edition:1,age:18,step:18,mode:'standard',dawn:{intro:1,road:1},
          seasons:true,publicExam:true,line:0,answer:'inside',score:98,seen:{fee:true},defeated:true,
          dialogueStop:'board',interlude:true};
        localStorage.setItem(key,JSON.stringify({v:3,wv:3,name:'Aster',x:416.6*16,y:199.7*16,look:{avatar:hero},
          hp:100,maxHp:100,food:90,warm:100,inv:{wood:7},lvl:4,floor:1,t:.31,day:1,stats:{lostForest}}));
      },hero);
      const start=()=>page.tap('#start.ready #tapGo');
      const seen=()=>page.evaluate(()=>__game.P.stats.lostForest.seen.board??null);
      const answer=async()=>{
        await page.locator('#forestScene footer button:has-text("Count the wardens"):not([disabled])').tap();
        await watch(page,pick);
        await page.waitForFunction(()=>document.querySelector('#forestScene')?.answering);
      };
      const shown=()=>page.evaluate(()=>{
        const d=document.querySelector('#forestScene'),face=d.querySelector('.speaker');
        return [d.querySelector('h2').textContent,d.querySelector('p').textContent,
          face.hidden?null:face.getAttribute('src'),d.querySelectorAll('footer button').length];
      });
      // The frame the world reads to move the hero's mouth.
      const acting=()=>page.evaluate(()=>{
        const frame=__game.G3.voiceFrame;
        return frame&&{speaker:frame.speaker,caption:!!frame.caption,level:frame.level??null};
      });
      const speaking=async()=>{
        if(!voiced)return assert.deepEqual(await acting(),{speaker:'You',caption:true,level:null});
        // A level above zero comes only from a running source and its decoded samples.
        await page.waitForFunction(()=>__game.G3.voiceFrame?.speaker==='You'&&__game.G3.voiceFrame.level>0,
          null,{polling:50,timeout:9000});
      };
      await page.goto((process.env.BASE||'http://127.0.0.1:8203')+'/play.html');
      await start();
      await answer();
      const expected=['You',words,'icons/eclipse/age-18-'+hero+'-face.webp',0];
      assert.deepEqual(await shown(),expected);
      await speaking();
      // Neither a second tap nor keys can skip, answer again or open Pause.
      for(const y of [600,320])await page.touchscreen.tap(217,y);
      for(const key of ['Enter','Space','Escape','KeyP'])await page.keyboard.press(key);
      assert.deepEqual(await shown(),expected);
      assert.equal(await page.locator('#ecPause,#storyInsert').count(),0);
      assert.equal(await seen(),null,'not counted until it is said');
      await page.reload();await start();
      await page.waitForSelector('#forestScene footer button:has-text("Count the wardens")');
      assert.equal(await seen(),null,'a reload offers the question again');
      await answer();
      await speaking();
      const hide=hidden=>page.evaluate(hidden=>{
        Object.defineProperty(document,'hidden',{configurable:true,get:()=>hidden});
        document.dispatchEvent(new Event('visibilitychange'));
      },hidden);
      await hide(true);
      await page.waitForTimeout(6000);
      assert.deepEqual(await shown(),expected,'time away does not answer');
      assert.equal(await seen(),null);
      await hide(false);
      await page.waitForFunction(board=>__game.P.stats.lostForest.seen.board===board,board,{timeout:30000});
      assert.notEqual((await acting())?.speaker,'You','the mouth rests after the answer');
      assert.equal(asked.length>0,voiced);
      assert.deepEqual(errors,[]);
      console.log('muster reply: hero',hero,board,voiced?'with a take':'captioned','ok');
      await page.close();
    }
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
