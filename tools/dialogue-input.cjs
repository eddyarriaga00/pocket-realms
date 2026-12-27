// Real browser activation, including key-repeat across auto-focused buttons.
const {webkit}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
  const b=await webkit.launch({executablePath:process.env.WEBKIT});
  try{
    const p=await b.newPage({hasTouch:true,isMobile:true,viewport:{width:435,height:640},serviceWorkers:'block'});
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    await p.route('https://**',r=>r.abort());
    await p.goto((process.env.BASE||'http://127.0.0.1:8203')+'/play.html');
    await p.waitForSelector('#start.ready');
    for(const kind of ['forest','insert']){
      await p.evaluate(async kind=>{
        const {forestScene}=await import('/js/eclipse/forest.js');
        const {insert}=await import('/js/eclipse/insert.js');
        window.answers=[];
        const page={step:-1,line:0,age:12};
        if(kind==='forest'){
          forestScene(page,()=>answers.push(page.result),()=>{},
            {id:'test',lines:[['study','Elias','First'],['study','Elias','Choose']],choices:[['one','One'],['two','Two']]},1);
        }else{
          insert('test','Answer',['First','Choose'],answer=>answers.push(answer),{answers:[['One','one'],['Two','two']]});
        }
      },kind);
      const buttons=p.locator('dialog[open] footer button');
      await buttons.first().focus();
      for(let i=0;i<4;i++)await p.keyboard.down('Enter');
      await p.keyboard.up('Enter');
      assert.deepEqual(await p.evaluate(()=>answers),[]);
      assert.equal(await buttons.count(),2);
      await buttons.last().tap();
      assert.deepEqual(await p.evaluate(()=>answers),['two']);
      await p.setViewportSize({width:640,height:435});
    }
    await p.evaluate(async()=>{
      const {openConversation}=await import('/js/eclipse/conversations.js');
      window.saved=[];
      const state={};
      openConversation(state,'Elias',null,()=>{},()=>saved.push(structuredClone(state.conversations.Elias.pending)));
    });
    const choice=label=>p.locator('#fireside section button').filter({hasText:label}).first().tap();
    await choice('Blunt knife');await choice('Who else');await choice('I believe');await choice('Keep it private');
    assert.deepEqual(await p.evaluate(()=>saved),[{topic:0,ask:1},{topic:0,ask:1,reply:0},{topic:0,ask:1,reply:0,share:0}]);
    await choice('Change my mind');
    assert.deepEqual(await p.evaluate(()=>saved.at(-1)),{topic:0,ask:1,reply:0});
    assert.deepEqual(errors,[]);
    console.log('Held Continue, deliberate second answers and interrupted private replies passed');
  }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
