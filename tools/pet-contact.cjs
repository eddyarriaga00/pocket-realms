// Real mobile WebKit input, outdoor and cottage. Run against a local BASE,
// optionally set WEBKIT and SHOTS. Only use disposable browser contexts.
const {webkit}=require('playwright'),assert=require('node:assert/strict');
const base=process.env.BASE||'http://127.0.0.1:8242';
(async()=>{
  const {CHILD}=await import('../js/eclipse/childhood.js');
  const b=await webkit.launch({executablePath:process.env.WEBKIT});
  try{
    for(const kind of process.argv.length>2?process.argv.slice(2):['dog-wide-story','cat-story','dog-house','cat-wide-house','dog-wide-adult','cat-wide-adult','dog-gentle']){
      const adult=kind.includes('adult'),roam=!kind.includes('story'),species=kind.startsWith('dog')?'dog':'cat',dog=species==='dog',width=kind.includes('wide')?640:435,name=dog?'Rowan':'Moss';
      const p=await b.newPage({viewport:{width,height:1075-width},isMobile:true,reducedMotion:kind.includes('gentle')?'reduce':'no-preference',hasTouch:true,serviceWorkers:'block'});
      const errors=[];
      p.on('pageerror',e=>errors.push(e.message));
      p.on('console',m=>{if(/frame failed|shader error/i.test(m.text()))errors.push(m.text())});
      p.setDefaultTimeout(18000);
      await p.route('https://**',r=>r.request().url().startsWith(base+'/')?r.continue():r.abort());
      await p.addInitScript(({beat,kind,name,roam,adult,house})=>{
        const key='pocketrealms.save.v2';
        if(localStorage.getItem(key))return;
        const lostForest={away:roam,campaign:true,edition:1,age:8,step:0,mode:'standard',child:{v:6,intro:1,beat,cut7:1,i:0,said:{hare:'wide'}}};
        if(adult) Object.assign(lostForest,{age:18,child:{v:6,beat:55,done:true},done:true,step:22});
        if(house)Object.assign(lostForest,{age:12,step:1,away:false,child:{done:true,v:6,beat:99},seen:{},defeated:true});
        const trailBonds={[kind]:{adopted:true,name,order:'follow',level:2,signal:kind==='dog'?'tap':'blink',affection:5,day:1}};
        localStorage.setItem(key,JSON.stringify({v:3,wv:3,name:'Aster',x:(roam?441:470.5)*16,y:(roam?222:209.5)*16,hp:100,maxHp:100,food:90,warm:100,day:1,t:.44,lvl:5,floor:1,inv:{cooked:2},stats:{lostForest,trailBonds}}));
      },{beat:CHILD.findIndex(b=>b.leadHome),kind:species,name,roam,adult,house:kind.includes('house')});
      const start=async()=>{
        await p.tap('#start.ready #tapGo',{timeout:60000});
        await p.waitForSelector('#boot',{state:'hidden',timeout:60000});
        await p.waitForFunction(k=>window.__r3?.nearbyPets?.[k],species,{timeout:30000});
        await p.waitForTimeout(1550);
      };
      const shot=async label=>{if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/'+kind+'-'+label+'.jpg'})};
      const care=p.locator('#bUse:visible,#useMore button:visible').filter({hasText:/care/i});
      const act=k=>p.tap('.petBook [data-act="'+k+'"]');
      const open=async()=>{
        await care.tap({timeout:5000});
        assert.equal(await p.inputValue('.petBook input'),name);
        assert(await p.isVisible('.petBook [data-act=pet]'));
      };
      await p.goto(base+'/play.html',{timeout:60000});
      await start();

      if(kind.includes('house')){
        await p.evaluate(()=>{
          const {P,room}=__game;

          room.enter({kind:'keeperHome',o:{type:'chapter',door:{x:440.5*16,y:201.9*16}}});
          const v=room.view();window.house=v.L.house;
          Object.assign(P,{x:(v.x+7)*16,y:(v.y+6.3)*16});
          window.moveSpot=(x,z)=>Object.assign(P,{x:(v.x+x)*16,y:(v.y+z)*16});
        });
        await p.waitForFunction(k=>house.pets?.[k],species);
        await p.evaluate(()=>moveSpot(7.58,4.85));
        await p.waitForTimeout(1800);
        await p.evaluate(k=>moveSpot(k==="dog"?6.3:8.5,4.01),species);
        await p.waitForTimeout(900);
      }
      await p.evaluate(k=>{
        window.samples=[];
        requestAnimationFrame(function check(){
          requestAnimationFrame(check);
          const ch=__r3.chars.get(__game.P)?.ch,e=__r3.nearbyPets[k];
          if(!ch||!e||!(e.response>0)||!['pet','trick'].includes(e.reaction))return;
          const vec=(o,x=0,y=0,z=0)=>o.position.clone().set(x,y,z).applyMatrix4(o.matrixWorld);
          const H=vec(ch.root);
          let animal,d=10;
          __r3.scene.traverseVisible(o=>{if(o.name===(k==='dog'?'hound':'cat')&&o.children.length>=5){
            let near=vec(o).distanceTo(H);if(near<d){d=near;animal=o}
          }});
          if(!animal)return;
          const face=animal.children[0].children[1],paw=animal.children[1].children[0];
          const palm=arm=>vec(ch.bones['DEF-hand'+arm],0,.09,.02),cat=k==='cat';
          // Independently measure the animated hand against the visible animal mesh.
          const mark=sign=>e.reaction==='pet'?vec(face,sign*(cat?.198:.238),cat?-.05:.012,cat?.02:-.035):cat?vec(paw,0,.014,.108):vec(paw,0,.035,-.028);
          const gap=hand=>Math.min(hand.distanceTo(mark(-1)),hand.distanceTo(mark(1)));
          samples.push({beat:2.4-e.response,gap:Math.min(gap(palm('R')),gap(palm('L')))});
        });
      },species);
      const preserved=()=>p.evaluate(()=>{
        const {P}=__game;
        return [P.stats.lostForest.child.beat,P.wep,P.stats.lostForest.step];
      });
      const before=await preserved();
      for(const action of ['trick','pet']){
        await open();
        await act(action);
        await p.waitForFunction(([k,a])=>{let e=__r3.nearbyPets[k];return e&&e.reaction===a&&e.response>0&&e.response<1.16},[species,action],{timeout:12000});
        await shot(action);
        await p.waitForTimeout(300);
        await p.waitForFunction(k=>!__r3.nearbyPets[k]?.response,species);
        const rows=await p.evaluate(()=>samples.splice(0));
        const close=rows.filter(r=>r.beat>1.12&&r.beat<1.82&&r.gap<.1);
        console.log(kind,action,close.length,'contact frames of',rows.length);
        assert.ok(close.length>=3,kind+' '+action+' misses');
        assert.deepEqual(await preserved(),before,'story and equipment unchanged');
        await p.waitForTimeout(400);
      }
      if(kind==='dog-wide-adult'){
        // Waiting pets stay put. The same saved order allows contact when close.
        await open();await act('stay');
        const at=await p.evaluate(k=>__game.P.stats.trailBonds[k].waitAt,species);
        const approach=async d=>{
          await p.evaluate(([x,z,d])=>{__game.P.x=(x+d)*16;__game.P.y=z*16},[...at,d]);
          await p.waitForTimeout(500);
          await open();
        };
        await approach(1.4);
        assert(await p.isDisabled('.petBook [data-act=trick]'));
        await act('close');
        await approach(.57);
        assert(await p.isEnabled('.petBook [data-act=trick]'));
        await act('trick');
        await p.waitForTimeout(1250);
        assert.deepEqual(await p.evaluate(k=>__game.P.stats.trailBonds[k].waitAt,species),at);
        assert(await p.evaluate(()=>samples.some(row=>row.gap<.1)));
        await p.tap('#bAtk');
        await p.waitForFunction(k=>!__r3.nearbyPets[k]?.response,species,{timeout:650});
        assert.deepEqual(await preserved(),before,'attack takes over without changing equipment');
      }
      assert.deepEqual(errors,[]);
      await p.close();
    }
  }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
