// A completed duel and a party joined through another tab must count together.
const {webkit}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
  const b=await webkit.launch({executablePath:process.env.WEBKIT});
  try{
    const p=await b.newPage({viewport:{width:435,height:640},isMobile:true,hasTouch:true,serviceWorkers:'block'});
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    await p.route('https://**',r=>r.abort());
    await p.route('**/game.js*',async r=>{
      const response=await r.fetch();
      await r.fulfill({response,body:await response.text()+`
        window.testParty=()=>{
          net.recv({t:'state',id:'guest',name:'Guest',x:P.x,y:P.y});
          net.recv({t:'accept',id:'guest',to:net.id});
          net.recv({t:'leave',id:'guest',to:net.id});
        };
        window.termCount=()=>nqProg(questById.get('s7'));
      `});
    });
    await p.addInitScript(()=>{
      const key='pocketrealms.save.v2';
      if(localStorage.getItem(key))return;
      const lostForest={campaign:true,done:true,college:true,step:21,age:18,seen:{dispatch:'sound'}};
      localStorage.setItem(key,JSON.stringify({v:3,wv:3,name:'Aster',x:2984,y:2942,hp:100,maxHp:100,food:90,warm:100,
        inv:{wood:7},lvl:4,floor:1,t:.31,day:1,stats:{lostForest,duels:1,nq:{on:{s7:{base:0}}}}}));
    });
    await p.goto((process.env.BASE||'http://127.0.0.1:8203')+'/play.html');
    for(const expected of [1,2]){
      await p.tap('#start.ready #tapGo');
      await p.waitForSelector('body.playing');
      assert.equal(await p.evaluate(()=>termCount()),expected);
      if(expected===1){
        await p.evaluate(()=>testParty());
        assert.equal(await p.evaluate(()=>termCount()),2);
        await p.reload();
      }
    }
    assert.deepEqual(errors,[]);
    console.log('Party credit survived departure and reload');
  }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
