// Start from old dialogue checkpoints. Each choice must survive closing
// the browser during its reaction, without repeating the trust award.
const {webkit}=require('playwright');
const assert=require('node:assert/strict');
const base=process.env.BASE||'http://127.0.0.1:8203';
const tall={width:435,height:640},wide={width:640,height:435};
async function play(browser,route){
  const [answer,mode]=route.split('-');
  const bench=answer==='pair'||answer==='wrap',second=answer==='wrap'||answer==='leo';
  const age=bench?13:14,id=bench?'handle':'shadowMark';
  const focus=mode==='focus',skip=mode==='skip',calm=mode==='calm';
  const who={pair:'Leo',wrap:'Daniel',leo:'Leo',chalk:'Amelia'}[answer];
  const p=await browser.newPage({viewport:second?wide:tall,isMobile:true,hasTouch:true,serviceWorkers:'block'});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.on('console',m=>{if(/frame failed|shader error|checkpoint failed/i.test(m.text()))errors.push(m.text())});
  await p.route('https://**',r=>r.request().url().startsWith(base+'/')?r.continue():r.abort());
  await p.addInitScript(({id,age,second,focus,calm,skip,who})=>{
    const key='pocketrealms.save.v2';
    if(localStorage.getItem(key))return;
    if(focus)localStorage.setItem('pocketrealms.focusHud','1');
    if(calm)localStorage.setItem('pocketrealms.settings',JSON.stringify({reduceMotion:true}));
    const seen={railHome:true,rest:'shoulder',safeRoad:true,boundary:'promise',shelter:'drip',linen:'trade'};
    if(!skip)seen.cuffs=second?'green':'blue';
    if(age===14&&!skip)seen.handle=second?'wrap':'pair';
    const lostForest={campaign:true,edition:1,age,mode:'standard',dawn:{intro:1,road:1,trust:{[who]:2}},
      keepsake:'thread',awakened:true,step:13,interlude:true,dialogueStop:id,line:calm?1:0,
      rescue:'straps',defeated:true,seen};
    const [x,y]=age===13?[418.2,196.5]:[415,205.5];
    localStorage.setItem(key,JSON.stringify({v:3,wv:3,name:'Aster',x:x*16,y:y*16,hp:100,maxHp:100,
      food:90,warm:100,inv:{wood:7},lvl:4,floor:1,t:.31,day:1,stats:{lostForest}}));
  },{id,age,second,focus,calm,skip,who});
  async function start(){
    await p.tap('#start.ready #tapGo',{timeout:120000});
    await p.waitForFunction(()=>window.__r3?.heroReady()&&!document.querySelector('#boot:not(.out)'));
  }
  const tap=(i=0)=>p.locator('#forestScene footer button').nth(i).tap();
  const state=()=>p.evaluate(()=>__game.P.stats.lostForest);
  async function check(part,line,t){
    await p.waitForFunction(([id,i])=>{
      const d=document.querySelector('#forestScene[open]');
      return d?.scenePart===id&&d.pageIndex===i&&__r3.scene.getObjectByName('Arlen years')?.visible;
    },[part,line],{timeout:8000});
    const snap=await p.evaluate(async({t,part,line,answer})=>{
      const d=document.querySelector('#forestScene');
      Object.defineProperty(d,'pageStart',{configurable:true,get:()=>performance.now()-t*1000,
        set(value){Object.defineProperty(this,'pageStart',{configurable:true,writable:true,value})}});
      for(let i=0;i<12;i++)await new Promise(requestAnimationFrame);
      const {scene,camera,chars}=__r3,group=scene.getObjectByName('Arlen years');
      const pos=name=>group.children.find(m=>m.visible&&m.name===name).position;
      const hands={};
      for(const [actor,{ch}] of chars)if(ch.root.visible){
        const palm=side=>ch.bones['DEF-hand'+side].localToWorld(camera.position.clone().set(0,.09,.02)).sub(group.position);
        hands[actor===__game.P?'hero':actor.name]={L:palm('L'),R:palm('R')};
      }
      const gaps=[];
      const pail=pos('Well bucket').clone();
      if(part==='handle'||part==='handleReply'){
        pail.y+=.59*.84;
        if(line||part==='handleReply'&&answer==='pair'){
          const rasp=pos('Arlen rasp');
          gaps.push(hands.hero.R.distanceTo(rasp),hands.Leo.L.distanceTo(pail.set(.061,pail.y,-.012)));
        }else if(part==='handle')gaps.push(hands.hero.L.distanceTo(pail.set(-.082,pail.y,-.019)));
        else gaps.push(hands.hero.R.distanceTo(pail.set(-.227,pail.y+.024,.072)));
      }else{
        const shadow=group.getObjectByName('Shadow beyond the ward');
        if(!shadow.visible||shadow.scale.x<(part==='shadowMark'?.82:.26))throw Error('missing shadow');
        if(part==='shadowMarkReply'&&answer==='leo')gaps.push(hands.hero.R.distanceTo(hands.Leo.L));
        else gaps.push(hands.Leo.L.distanceTo(pail.set(.081,.59,-.274)));
        if(line||part==='shadowMarkReply'){
          const chalk=pos('Arlen chalk').clone();
          gaps.push(hands.Amelia.R.distanceTo(chalk.set(chalk.x+.023, chalk.y+.161, chalk.z)));
        }
        if(part==='shadowMarkReply'&&answer==='chalk')pos('Arlen line');
      }
      const caption=d.querySelector('p'),box=caption.getBoundingClientRect();
      const footer=d.querySelector('footer').getBoundingClientRect();
      if(!caption.innerText.trim()||box.height<=0||box.top<0||box.bottom>footer.top+1||
        footer.bottom>innerHeight+1||box.left<0||box.right>innerWidth+1)throw Error('Clipped subtitles');
      return {gaps,top:box.top/innerHeight,age:d.querySelector('small').innerText};
    },{part,line,t,answer});
    if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/'+route+'-'+part+line+'-'+p.viewportSize().width+'.jpg'});
    assert.match(snap.age,new RegExp('\\b'+age+'\\b'));
    assert.equal(snap.top<.36,focus,route+' captions '+snap.top);
    assert.ok(snap.gaps.every(g=>g<.042),route+' '+part+' '+line+' '+snap.gaps);
  }
  try{
    await p.goto(base+'/play.html');
    await start();
    if(!calm){
      if(!skip)await check(id,0,2.2);
      await tap();
      if(focus){await p.reload();await start();}
    }
    if(!skip){
      await check(id,1,2.4);
      await p.setViewportSize(second?tall:wide);
      await check(id,1,3.4);
    }
    await tap(+second);
    if(!skip&&!calm){
      // End-point contact alone missed an elbow reversing during the pull.
      const peak=await p.evaluate(async()=>{
        const d=document.querySelector('#forestScene'),last=new Map();
        let t=0,max=0;
        Object.defineProperty(d,'pageStart',{configurable:true,get:()=>performance.now()-t});
        for(let i=-6;i<=170;i++){
          t=Math.max(0,i*20);
          await new Promise(requestAnimationFrame);
          for(const {ch} of __r3.chars.values())if(ch.root.visible){
            for(const joint of ['head','upper_armL','forearmL','handL','upper_armR','forearmR','handR']){
              const b=ch.bones['DEF-'+joint],q=b.quaternion.clone().normalize();
              if(i>=0&&last.has(b))max=Math.max(max,last.get(b).angleTo(q));
              last.set(b,q);
            }
          }
        }
        return max*180/Math.PI;
      });
      assert.ok(peak<16,route+' snapped '+peak+' degrees');
    }
    if(!skip)await check(id+'Reply',0,3.65);
    if(!focus)await tap();
    await p.reload();await start();
    const f=await state();
    assert.deepEqual([f.seen[id],f.age,f.dawn.trust[who],f.interlude,f.dialogueStop],[answer,age+1,3,undefined,undefined]);
    if(skip)assert.equal(f.seen.cuffs,undefined);
    assert.equal(await p.evaluate(()=>!!document.querySelector('#forestScene[open]')||JSON.parse(render_game_to_text()).failures>0),false);
    assert.deepEqual(errors,[]);
    console.log(route,'passed');
  }finally{await p.close()}
}
(async()=>{
  const b=await webkit.launch({executablePath:process.env.WEBKIT});
  try{
    for(const route of process.argv.length>2?process.argv.slice(2):['pair-focus','wrap','chalk','leo-focus','pair-skip','wrap-calm','chalk-skip','leo-calm'])
      await play(b,route);
  }finally{await b.close()}
})();
