// NODE_PATH=<playwright installation> node tools/hero-finish.cjs [base URL]
// Set CHROME=<browser binary> to use an installed Chrome instead of WebKit.
const {webkit,chromium}=require('playwright');
const assert=require('node:assert/strict');
const base=process.argv[2]||'http://127.0.0.1:8175';
(async()=>{
  const browser=process.env.CHROME?await chromium.launch({executablePath:process.env.CHROME}):await webkit.launch();
  try{
    const p=await browser.newPage({viewport:{width:420,height:460},serviceWorkers:'block'});
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    p.on('console',m=>{if(/shader error|Knight unavailable|VALIDATE_STATUS/i.test(m.text()))errors.push(m.text())});
    await p.goto(base+'/tools/knight.html?capture');
    await p.waitForFunction(()=>window.knight,null,{timeout:90000});
    const rows=await p.evaluate(async()=>{
      const T=await import('three');
      const {makeCharacter,animate,MOONLIT,SCENIC}=await import('../js/r3d/character.js');
      const renderer=new T.WebGLRenderer({preserveDrawingBuffer:true});
      renderer.setSize(240,320,false);
      const scene=new T.Scene(),camera=new T.PerspectiveCamera(30,.75,.01,30);
      const hemi=new T.HemisphereLight(0xffffff,0x8899aa,1.4),sun=new T.DirectionalLight(0xfff2dd,2);
      sun.position.set(4,3,-1);scene.add(hemi,sun);
      camera.position.set(0,1.1,4);camera.lookAt(0,.95,0);
      const gl=renderer.getContext(),w=240,h=320;
      function frame(moon,scenic){
        MOONLIT.value=moon;SCENIC.value=scenic;
        renderer.render(scene,camera);
        const px=new Uint8Array(w*h*4);gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,px);
        return px;
      }
      const cases=[];
      for(let avatar=1;avatar<=6;avatar++)for(const age of [12,15,16,17,18])cases.push({avatar,age});
      cases.push({avatar:1,age:18,relation:'Elias'});
      const out=[];
      for(const look of cases){
        const ch=makeCharacter({...look,sword:false});
        if(!ch.mantle)throw Error('Knight failed to load');
        scene.add(ch.root);
        for(const speed of [0,6]){
          animate(ch,.2,{speed});
          // Each outdoor uniform must work alone, not only as a pair.
          for(const [state,moon,scenic] of [['moon',1,0],['scenic',0,1],['both',1,1]]){
            hemi.intensity=1.4;sun.intensity=2;
            const plain=frame(0,0),lit=frame(moon,scenic);
            let body=0,changed=0,added=0,lost=0;
            for(let i=0;i<plain.length;i+=4){
              if(plain[i]+plain[i+1]+plain[i+2]===0)continue;
              body++;
              const d=lit[i]+lit[i+1]+lit[i+2]-plain[i]-plain[i+1]-plain[i+2];
              if(d>3)changed++;
              if(d<-3)lost++;
              added+=d/3;
            }
            hemi.intensity=sun.intensity=0;
            const dark=frame(moon,scenic);
            let glow=0;
            for(let i=0;i<dark.length;i+=4)glow=Math.max(glow,dark[i],dark[i+1],dark[i+2]);
            out.push({...look,speed,state,body,rim:changed/body,lift:added/body,lost,glow});
          }
        }
        scene.remove(ch.root);ch.dispose();
      }
      MOONLIT.value=SCENIC.value=0;renderer.dispose();
      return out;
    });
    for(const r of rows){
      const who=JSON.stringify(r);
      assert.ok(r.body>1500,'model missing '+who);
      assert.ok(r.rim>.005,'no outdoor rim '+who);
      assert.ok(r.lift<9,'rim flattens the shadows '+who);
      assert.equal(r.lost,0,'outdoor light darkened pixels '+who);
      assert.ok(r.glow<12,'character glows in an unlit room '+who);
    }
    assert.deepEqual(errors,[]);
    for(const state of ['moon','scenic','both']){
      const set=rows.filter(r=>r.state===state);
      const span=k=>[Math.min(...set.map(r=>r[k])),Math.max(...set.map(r=>r[k]))].map(v=>+v.toFixed(3));
      console.log(state,set.length,'frames',{rim:span('rim'),lift:span('lift'),glow:span('glow')});
    }
  }finally{await browser.close()}
})();
