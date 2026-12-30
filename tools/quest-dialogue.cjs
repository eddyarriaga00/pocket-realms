// The 2.30 checkpoint resumes at Ilsa's desk. Spam, hold, read and decline.
const {webkit}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const browser=await webkit.launch({executablePath:process.env.WEBKIT});
 try{
  for(const instant of [false,true]){
    const width=instant?640:435;
    const p=await browser.newPage({viewport:{width,height:1075-width},hasTouch:true,isMobile:true,serviceWorkers:'block'});
    const issues=[],clips=[];
    p.on('request',r=>{if(r.url().includes('/voice/cast/register-'))clips.push(r.url().split('/').at(-1))});
    p.on('pageerror',e=>issues.push(e.message));
    await p.route('https://**',r=>r.abort());
    await p.addInitScript(instant=>{
      const key='pocketrealms.save.v2';
      localStorage.setItem('pocketrealms.settings',JSON.stringify({instant,reduceMotion:instant}));
      if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify({
        v:3,wv:3,name:'Returning',x:2984,y:2942,hp:100,maxHp:100,food:87,warm:100,
        inv:{wood:7},lvl:3,floor:1,t:.31,day:4,
        stats:{arriving:true,lostForest:{campaign:true,done:true,step:9,age:15,rescue:'bridge',promise:'home'}}
      }));
    },instant);
    const url=(process.env.BASE||'http://127.0.0.1:8673')+'/play.html?nochild';
    await p.goto(url);
    await p.tap('#start.ready #tapGo',{timeout:60000});
    await p.waitForSelector('#talk.open',{timeout:60000});
    const state=()=>p.evaluate(()=>[__game.talkQ(),document.querySelector('#cineCount').textContent,document.querySelector('#talkText').textContent,document.querySelector('#talkBtns').hidden,document.querySelector('#cineSkip').hidden]);
    const [q,count,words]=await state();
    console.log(width,q,count,words);
    assert.deepEqual(q,['ilsa','offer','s1']);
    for(const key of ['Escape','Space','Enter','Enter'])await p.keyboard.press(key);
    await p.evaluate(()=>{for(let i=0;i<9;i++)for(const id of ['cineTap','cineSkip','talkText'])document.getElementById(id).click()});
    await p.evaluate(()=>dispatchEvent(new KeyboardEvent('keydown',{code:'Space'})));
    const early=await state();
    assert.deepEqual(early[0],q);assert.equal(early[1],count);
    assert(early[3]&&early[4]);
    if(!instant)assert(early[2].length<45,'must still be revealing the line');
    for(let i=0;i<8;i++){
      await p.waitForFunction(()=>!document.querySelector('#talkBtns').hidden||!document.querySelector('#cineSkip').hidden,null,{timeout:24000});
      const ready=await state();console.log(width,ready[1],ready[2].slice(0,62),ready[3],ready[4]);
      if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/'+width+'-register-'+i+'.png'});
      assert.equal(await p.evaluate(()=>__r3.scene.getObjectByName('Route destination')?.visible),false);
      if(!ready[3])break;
      assert.equal(await p.innerText('#cineSkip'),'Continue ›');
      await p.tap('#cineSkip');
    }
    await p.tap('[data-talk=bye]');
    await p.waitForSelector('#talk.open',{state:'detached'});
    assert.equal(await p.evaluate(()=>__game.P.inv.wood),7);
    await p.waitForFunction(()=>__r3.scene.getObjectByName('Route destination')?.visible,null,{timeout:5000});
    assert.deepEqual(clips,['register-0.mp3','register-1.mp3','register-2.mp3']);
    assert.deepEqual(issues,[]);
    await p.close();
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
