// Exercise the art changes without spending or changing a player's save.
const {webkit}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
  const b=await webkit.launch();
  try{
    const p=await b.newPage({viewport:{width:435,height:640},hasTouch:true,isMobile:true,serviceWorkers:'block'});
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    p.on('console',m=>{if(/shader error|frame failed/i.test(m.text()))errors.push(m.text())});
    p.setDefaultTimeout(120000);
    await p.route('https://**',r=>r.abort());
    await p.goto((process.argv[2]||'http://127.0.0.1:8175')+'/play.html?nochild');
    await p.tap('#start.ready #tapGo');await p.tap('#enter');
    await p.waitForSelector('#forestScene[open] footer button');
    await p.evaluate(()=>{for(let i=0;i<4;i++)document.querySelector('#forestScene footer button').click()});
    await p.waitForFunction(()=>window.__r3&&!__game.paused);
    await p.evaluate(()=>{window.drawNow=__r3.render;__r3.render=()=>{}});
    const checks=await p.evaluate(async()=>{
      const {forestScene}=await import('/js/eclipse/forest.js');
      const {P,equip,WS}=__game;
      Object.assign(P.stats.lostForest,{step:5,age:12,campaign:true});
      const frames=[];
      function frame(label,selected,held){
        drawNow();
        const ch=__r3.chars.get(P).ch;
        const actual=[WS().cur,ch.wep,!!ch.offBlade?.visible,!!ch.bow?.visible];
        const expected=[selected,held,held==='twin',held==='bow'];
        if(String(actual)!==String(expected))throw Error(label+' expected '+expected+' got '+actual);
        frames.push(label);
      }
      const show=()=>forestScene({step:-1,line:0,age:12},()=>{},()=>{},
        {id:'test',lines:[['lamp','Elias','Wait here.'],['lamp','Elias','Come on.']]},P.look.avatar);
      const next=()=>document.querySelector('#forestScene footer button').click();
      for(const id of ['blade','twin','bow','fist']){
        equip(id,true);
        frame(id+' before',id,id);
        show();
        frame(id+' first page',id,'fist');
        for(const code of ['KeyZ','KeyG'])document.dispatchEvent(new KeyboardEvent('keydown',{code,bubbles:true}));
        document.querySelector('#hbW [data-wep="blade"]')?.click();
        next();
        frame(id+' second page',id,'fist');
        next();
        frame(id+' restored',id,id);
      }
      equip('blade',true);
      show();
      next();next();show();
      frame('back to back','blade','fist');
      document.getElementById('forestScene').remove();
      frame('interrupted','blade','blade');
      return frames;
    });
    assert.deepEqual(errors,[]);
    console.log(checks);
  }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
