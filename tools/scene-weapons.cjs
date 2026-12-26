// Exercise the art changes without spending or changing a player's save.
const {webkit}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
  const b=await webkit.launch({executablePath:process.env.WEBKIT});
  try{
    for(const age of [12,15,18]){
      const p=await b.newPage({viewport:age===15?{width:640,height:435}:{width:435,height:640},hasTouch:true,isMobile:true,serviceWorkers:'block'});
      const errors=[];
      p.on('pageerror',e=>errors.push(e.message));
      p.on('console',m=>{if(/shader error|frame failed/i.test(m.text()))errors.push(m.text())});
      p.setDefaultTimeout(30000);
      await p.route('https://**',r=>r.abort());
      await p.addInitScript(age=>{
        const lostForest={campaign:true,edition:1,age,step:age===12?5:age===15?11:21,
          awakened:true,mode:'standard',away:true,seen:{farewell:'wrist'}};
        const stats={lostForest,wep:{cur:'blade',own:['blade','fist','twin','bow']},festDay:new Date().toDateString()};
        localStorage.setItem('pocketrealms.save.v2',JSON.stringify({v:3,wv:3,floor:1,x:440.5*16,y:214.4*16,
          hp:110,maxHp:110,food:92,warm:99,name:'Ash',lvl:8,xp:1,day:4,t:.25,inv:{wood:7},stats}));
      },age);
      await p.goto((process.env.BASE||process.argv[2]||'http://127.0.0.1:8203')+'/play.html');
      await p.tap('#start.ready #tapGo');
      await p.waitForSelector('#boot',{state:'hidden'});
      await p.waitForFunction(()=>window.__r3&&!__game.paused);
      await p.evaluate(()=>{window.drawNow=__r3.render;__r3.render=()=>{}});
      const checks=await p.evaluate(async()=>{
        const {forestScene}=await import('/js/eclipse/forest.js');
        const {P,equip,WS}=__game;
        let quietCount;
        const frames=[];
        function frame(label,selected,held){
          drawNow();
          const ch=__r3.chars.get(P).ch;
          const actual=[WS().cur,ch.wep,!!ch.offBlade?.visible,!!ch.bow?.visible,ch.gear.sword.children[0].visible];
          const expected=[selected,held,held==='twin',held==='bow',held==='blade'||held==='twin'];
          if(String(actual)!==String(expected))throw Error(label+' expected '+expected+' got '+actual);
          const count=ch.mesh.geometry.drawRange.count;
          if(__game.G3.sceneHandsBusy&&held==='fist'){
            if(ch.hookT>0||ch.boxW>0)throw Error(label+' punch carried into dialogue');
            quietCount??=count;
            if(count!==quietCount)throw Error(label+' belt changed in dialogue');
          }else if(quietCount!=null&&count<=quietCount)throw Error(label+' belt missing '+count+' vs '+quietCount);
          frames.push(label);
        }
        const show=()=>forestScene({step:4,edition:1,line:0,age:P.stats.lostForest.age},()=>{},()=>{},
          {id:'test',lines:[['lamp','Elias','Wait here.'],['lamp','Elias','Come on.']]},P.look.avatar);
        const next=()=>document.querySelector('#forestScene footer button').click();
        for(const id of ['blade','twin','bow','fist']){
          equip(id,true);
          frame(id+' before',id,id);
          if(id==='fist')Object.assign(__r3.chars.get(P).ch,{boxW:1,hookT:.18,hookD:.2,hookForm:'cross'});
          show();
          frame(id+' first page',id,'fist');
          for(const code of ['KeyZ','KeyG'])document.dispatchEvent(new KeyboardEvent('keydown',{code,bubbles:true}));
          document.querySelector('#hbW [data-wep="blade"]')?.click();
          next();
          frame(id+' second page',id,'fist');
          next();
          frame(id+' restored',id,id);
        }
        // The bridge and ward need a single blade, even with a bow selected.
        equip('bow',true);
        const story=(step,line)=>forestScene({step,line,age:P.stats.lostForest.age,edition:1},()=>{},()=>{},undefined,P.look.avatar);
        story(7,2);
        frame('Daniel','bow','fist');
        next();
        frame('cut choice','bow','blade');
        next();
        frame('span drops','bow','blade');
        next();
        frame('after crossing','bow','bow');
        story(20,0);
        frame('ward','bow','blade');
        next();
        frame('Sen','bow','fist');
        next();
        frame('after ward','bow','bow');
        equip('blade',true);
        show();
        next();next();show();
        frame('back to back','blade','fist');
        document.getElementById('forestScene').remove();
        frame('interrupted','blade','blade');
        return {age:P.stats.lostForest.age,quietCount,checks:frames.length};
      });
      assert.deepEqual(errors,[]);
      assert.equal(checks.age,age);
      console.log(checks);
      await p.close();
    }
  }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
