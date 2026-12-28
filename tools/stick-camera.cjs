// Isolated mobile contexts. Chapter One walking with touch gestures, no changes to user storage.
const {webkit}=require('playwright');
const assert=require('node:assert/strict');
const base=process.env.BASE||'http://127.0.0.1:8257', shots=process.env.SHOTS;
(async()=>{
  const browser=await webkit.launch({executablePath:process.env.WEBKIT});
  try{
    const modes=process.argv.slice(2);
    for(const mode of modes.length?modes:['portrait','landscape','left','gentle','off']){
      const width=mode==='portrait'?435:640;
      const page=await browser.newPage({viewport:{width,height:1075-width},isMobile:true,hasTouch:true,serviceWorkers:'block'});
      page.setDefaultTimeout(60000);
      const errors=[];
      page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
      page.on('console',m=>{if(/frame failed|shader error|context lost/i.test(m.text()))errors.push(m.text())});
      await page.route('https://**',r=>r.request().url().startsWith(base+'/')?r.continue():r.abort());
      await page.addInitScript(mode=>{
        localStorage.setItem("pocketrealms.settings",JSON.stringify({lefty:mode==="left",autocam:mode!=="off",reduceMotion:mode==="gentle"}));
        localStorage.setItem('pocketrealms.save.v2',JSON.stringify({v:3,wv:3,floor:1,x:437.5*16,y:258.5*16,hp:118,maxHp:118,
          // This gesture course requires a north-facing start with open ground east.
          view:{angle:-Math.PI/2,yaw:0,pitch:.46},food:92,warm:99,name:'Ash',lvl:4,xp:1,day:6,t:.25,inv:{wood:7},stats:{festDay:new Date().toDateString(),
            lostForest:{campaign:true,edition:1,age:7,step:0,child:{beat:2,i:0,v:6,intro:1,done:false},mode:'standard',done:false,away:false,seen:{farewell:'wrist'}},
            wep:{cur:'blade',own:['blade','fist','bow','twin','charm']}}}));
      },mode);
      await page.goto(base+'/play.html');
      await page.tap('#start.ready #tapGo');
      await page.waitForSelector('#boot',{state:'hidden'});
      await page.waitForFunction(()=>window.__r3?.heroReady()&&!__game.paused);
      await page.waitForTimeout(2100);
      await page.evaluate(mode=>{
        const fingers=new Map(),sign=mode==='left'?-1:1;
        const x=innerWidth*(sign>0?.24:.76),y=innerHeight*.67;
        const cx=innerWidth*(sign>0?.62:.38),cy=innerHeight*.48;
        const send=(type,id,x,y)=>{
          const target=fingers.get(id)?.target||document.elementFromPoint(x,y);
          const e=new Event('touch'+type,{bubbles:true,cancelable:true});
          const t={clientX:x,clientY:y,identifier:id,target};
          if(['end','cancel'].includes(type))fingers.delete(id);else fingers.set(id,t);
          Object.assign(e,{touches:[...fingers.values()],changedTouches:[t]});target.dispatchEvent(e);
        };
        const {P,G3}=__game,{cam,camera}=__r3;
        const rad=180/Math.PI;
        const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
        window.state=()=>{
          const f=camera.getWorldDirection(new __r3.T.Vector3());
          return [performance.now(),P.x/16,P.y/16,P.angle*rad,cam.yaw*rad,
            wrap(P.angle-Math.atan2(f.z,f.x))*rad,G3.input.x,G3.input.y,cam.pitch,cam.drag?1:0];
        };
        window.steer=(a,d=47)=>{
          if(!fingers.has(77))send('start',77,x,y);
          send('move',77,x+Math.sin(a/rad)*d,y-Math.cos(a/rad)*d);
        };
        window.stopStick=()=>send('end',77,x,y);
        window.pan=(type,dx=0)=>send(type,78,cx+dx,cy);
      },mode);
      const snap=async (label,delay)=>{
        await page.waitForTimeout(delay);
        const [,x,y,angle,yaw,error,,,pitch,drag]=await page.evaluate(()=>state());
        console.log(mode,label,'camera',yaw.toFixed(1),'error',error.toFixed(1));
        if(shots)await page.screenshot({path:shots+'/'+mode+'-'+label+'.jpg'});
        return {x,y,angle,yaw,error,pitch,drag};
      };
      const stick=async (a,d)=>page.evaluate(([a,d])=>steer(a,d),[a,d]);
      const release=async()=>{await page.evaluate(()=>stopStick());await page.waitForTimeout(220)};
      const idle=await snap('idle',150);
      await stick(90);
      const right=await snap('right',2700),hold=await snap('hold',1250);
      assert(hold.x-right.x>1 && Math.abs(hold.y-right.y)<.25,'steady travel along initial bearing');
      assert(Math.abs(hold.yaw-right.yaw)<3,'no continued spin');
      if(mode==='off'||mode==='gentle'){
        assert(Math.abs(hold.yaw-idle.yaw)<.1,'respect camera preference');
      }else{
        assert(Math.abs(hold.error)<3,'face travel direction');
        await release();await stick(180);
        const reverse=await snap('reverse',2900);
        assert(Math.abs(reverse.error)<5 && reverse.x<hold.x-3,'turn back down the same path');
        await release();await stick(-60,31);
        const slow=await snap('slow',2350);
        assert(Math.abs(slow.error)<4,'follow at walking speed');
        await page.evaluate(()=>{
          pan('start');
          // A synthesized mouse sequence must not steal the second finger.
          for(const type of ['mousemove','mousedown','mouseup'])
            dispatchEvent(new MouseEvent(type,{clientX:28,clientY:44,buttons:type==='mousedown'?1:0}));
          pan('move',69);steer(-15,31);
        });
        const swipe=await snap('swipe',450),manual=await snap('manual',1400);
        assert(swipe.drag && Math.abs(swipe.yaw-slow.yaw)>15,'look input wins');
        assert(Math.abs(manual.error)>30 && Math.abs(swipe.yaw-manual.yaw)<1,'hold the view');
        await page.evaluate(()=>pan('end',69));
        const grace=await snap('grace',430),rejoin=await snap('rejoin',2600);
        assert(!grace.drag && Math.abs(grace.yaw-manual.yaw)<1,'wait after release');
        assert(Math.abs(rejoin.error)<4,'settle behind the new heading');
      }
      await release();
      const rest=await snap('rest',250),end=await snap('end',500);
      assert(Math.abs(rest.yaw-end.yaw)<.1,'resting view stays put');
      if(mode==='portrait'||mode==='landscape'){
        // Looking back across this sharp crest used to hide the child even at rest.
        await page.evaluate(()=>{
          const {P}=__game;
          P.x=426.6*16;P.y=260.64*16;P.angle=-2.89;__r3.cam.yaw=1.316;
        });
        await snap('crest',1100);
        const gap=await page.evaluate(()=>{
          const {P}=__game,{camera,gy}=__r3,c=camera.position;
          const x=P.x/16,z=P.y/16,y=gy(P.x,P.y)+.42;
          let min=Infinity;
          for(let i=1;i<81;i++){
            const f=i/81;
            min=Math.min(min,y+(c.y-y)*f-gy((x+(c.x-x)*f)*16,(z+(c.z-z)*f)*16));
          }
          return min;
        });
        assert(gap>.12,'clear sightline over the ridge');
      }
      assert.deepEqual(errors,[]);await page.close();
    }
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
