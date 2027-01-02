// Old saves, partial looks and broken network requests must never summon the retired cast.
const {webkit}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
  const browser=await webkit.launch();
  try {
    const p=await browser.newPage({viewport:{width:390,height:640},isMobile:true,hasTouch:true});
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    p.on('console',m=>{if(/shader error|VALIDATE_STATUS|INVALID_OPERATION/i.test(m.text()))errors.push(m.text())});
    const base=process.argv[2]||'http://127.0.0.1:8175';
    let attempts=0;
    await p.route('**/knight.glb',route=>++attempts===1?route.abort():route.continue());
    await p.goto(base+'/tools/char3d.html?cx=1.25&tx=1.25&cy=1.55&ty=1.55&cz=1.15&ry=.06');
    await p.waitForFunction(()=>window.__ready);
    assert.equal(attempts,2);
    const count=await p.evaluate(async()=>{
      const {makeCharacter,animate,nonPlayerLook}=await import('/js/r3d/character.js');
      const records=[
        [{style:'bob',hair:'#7a4a2a',coat:'#8a6a3a',face:3},2],
        [{avatar:0,style:'long'},4],[{avatar:42,style:'braids'},5],
        [nonPlayerLook({avatar:'1',modern:2}),6],
        [{relation:'Elias',style:'short'},1],
        ...Array.from({length:6},(_,i)=>[{avatar:i+1,modern:1,age:7},i+1])
      ];
      for(const [index,[look,id]] of records.entries()){
        const saved=Object.freeze({...look,sword:false});
        const ch=makeCharacter(saved,false,true);
        if(ch.look.avatar!==id||ch.eyes||ch.mouth||!ch.mantle||!ch.mesh.geometry.attributes._flow||
           !ch.mesh.boundingSphere)throw Error('Unexpected rig for '+JSON.stringify(saved));
        const hz=[30,60,120][index%3];
        let open=0,paused=0;
        for(let i=0;i<3*hz;i++){
          animate(ch,1/hz,{talk:true});
          if(ch.mantle.w<.1)paused++;
          if(ch.mantle.w>.4)open++;
        }
        for(let i=0;i<hz;i++)animate(ch,1/hz,{});
        if(!open||!paused||ch.mantle.w>.001)throw Error('Speech did not settle at '+hz);
        for(let i=0;i<hz;i++)animate(ch,1/hz,{talk:true,gentle:true});
        if(ch.mantle.w>.001)throw Error('Unexpected motion in gentle mode');
        ch.setEyes(true);
        if(ch.mantle.z!==1)throw Error('Blink missing');
        ch.setEyes(false);
        ch.dispose();
      }
      return records.length;
    });
    await p.waitForFunction(()=>__chars[3].mantle.w>.4);
    await p.screenshot({path:'/tmp/classic-speaker.png'});
    assert.deepEqual(errors,[]);
    console.log(count,'saved looks and interrupted cast loading passed');
  }finally{await browser.close()}
})();
