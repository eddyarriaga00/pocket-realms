// Exercise the college panel in WebKit with a stand-in playback clock.
// The grades and book are isolated in memory. No game saves are loaded.
const {webkit}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
  const browser=await webkit.launch({executablePath:process.env.WEBKIT});
  try{
    for(const [width,height] of [[435,640],[640,435]]){
      const page=await browser.newPage({viewport:{width,height},hasTouch:true,isMobile:true,serviceWorkers:'block'});
      const errors=[];
      page.on('pageerror',e=>errors.push(e.message));
      const url=(process.env.BASE||'http://127.0.0.1:8000')+'/lectures-test.html';
      await page.route(url,r=>r.fulfill({contentType:'text/html',body:'<!doctype html><div id="civic"></div>'}));
      await page.goto(url);
      const count=await page.evaluate(async()=>{
        const {initCivic}=await import('./js/civic.js');
        const {setSceneVoice}=await import('./js/eclipse/voice.js');
        const {COURSES}=await import('./js/eclipse/college.js');
        const seen=new Set(),noop=()=>{},$=s=>document.querySelector(s);
        const frame=()=>new Promise(r=>requestAnimationFrame(r));
        const P={stats:{},inv:{},hp:80,maxHp:100};
        let xp=0,current;
        setSceneVoice({play(name,text){
          seen.add(name+' '+text);
          return current={name,text,held(){return !this.finished},stop(){this.finished=true}};
        }});
        const civic=initCivic({P,$,esc:x=>x,clockDay:()=>1,sfx:noop,banner:noop,save:noop,feat:noop,gainXP:n=>xp+=n});
        $('#civic').addEventListener('click',civic.click);
        const tap=s=>$(s).click();
        for(const course of COURSES)for(const [i,lesson] of course.lessons.entries())for(const right of [false,true]){
          const prior=xp;
          const id=course.id;
          const term={used:0,day:1,les:{[id]:new Array(i).fill(10)}};
          P.stats.lostForest={campaign:true,college:true,term};
          const start=()=>{civic.show('school');tap('[data-lec="'+id+'"]')};
          start();
          const interrupted=current;
          tap('[data-cvx]');
          if(!interrupted.finished||xp!==prior)throw Error('Interrupted lecture leaked');
          start();
          const read=async(text,button)=>{
            const b=$(button);
            if(!b.disabled||current.name!==course.who||text!==current.text)throw Error('Wrong line '+text);
            b.click();
            if(!b.isConnected)throw Error('Early answer');
            b.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,isPrimary:true}));
            current.finished=true;await frame();
            if(b.disabled)throw Error('Answer still locked');
            b.dispatchEvent(new MouseEvent('click',{bubbles:true,detail:1}));
            if(!b.isConnected)throw Error('Held press answered on release');
            b.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,isPrimary:true}));
            b.click();
          };
          for (const text of lesson.say)await read(text,'[data-lnext]');
          if(xp!==prior)throw Error('Early marks');
          await read(lesson.q,'[data-lans="'+(right?lesson.ok:(lesson.ok+1)%lesson.a.length)+'"]');
          await read((right?'':'Not quite. '+lesson.a[lesson.ok]+'. ')+lesson.why,'[data-ldone]');
          if(xp!==prior+(right?30:18)||term.les[id].length!==i+1||term.les[id][i]!== (right?10:6))
            throw Error('Wrong reward');
          civic.close();
        }
        return seen.size;
      });
      assert.deepEqual(errors,[]);
      assert.equal(count,90);
      console.log(width,count,'lecture captions, close/reopen and grading passed');
      await page.close();
    }
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
