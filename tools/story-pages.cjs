// Use the production page, fonts, CSS and dialog renderer. No saved game required.
const {webkit}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await webkit.launch({executablePath:process.env.WEBKIT?.startsWith('/')?process.env.WEBKIT:undefined});
 try{
   const errors=[];
   for(const [width,height] of [[320,568],[375,667],[440,956]]){
     const page=await browser.newPage({viewport:{width,height},isMobile:true,hasTouch:true,serviceWorkers:'block'});
     page.on('pageerror',e=>errors.push(e.message));
     await page.route('https://**',r=>r.abort());
     await page.goto((process.argv[2]||'http://127.0.0.1:8175')+'/play.html?nochild');
     await page.waitForSelector('#start.ready');
     const result=await page.evaluate(async()=>{
       const {forestScene,trail}=await import('./js/eclipse/forest.js');
       const {passage}=await import('./js/eclipse/passage.js');
       const overflow=[],missing=[],art=new Set(),faces=new Set();
       const collect=d=>{
         const plate=d.querySelector('img');
         if(!plate.hidden)art.add(plate.src);
         const face=d.querySelector('.speaker');
         if(face.hidden)return;
         faces.add(face.src);
         const bounds=face.getBoundingClientRect();
         if(Math.abs(bounds.width-bounds.height)>1||bounds.bottom>d.querySelector('p').getBoundingClientRect().top+1)
           throw Error('Portrait obscures dialogue: '+d.querySelector('h2').textContent+' at '+innerWidth);
       };
       const read=(step,line,branch,current=true)=>{
         const age=step<6?12:step<15?15:step<17?16:step===17?17:18;
         const state={campaign:true,step,line,age,edition:current?1:0,
           seen:current?{snare:branch?'free':'track',farewell:branch?'wick':'wrist',homework:branch?'six':'seven',rest:branch?'song':'shoulder',linen:branch?'bridge':'trade',cart:branch?'wait':'scout'}:undefined,score:branch?95:100,promise:branch?'light':'home',
           bell:branch?'remember':'read',answer:branch?'count':'roster',family:branch?'both':'arlen',rescue:branch?'bridge':'straps'};
         forestScene(state,()=>{},()=>{},undefined,1);
         return document.getElementById('forestScene');
       };
       window.read=read;
       let pages=0;
       for(const [step,part] of trail.entries()){
         for(let line=0;line<part.lines.length;line++)for(const current of [true,false])for(const branch of [0,1]){
           const d=read(step,line,branch,current);
           collect(d);
           if(d.scrollHeight>d.clientHeight+1||d.scrollWidth>d.clientWidth+1)overflow.push([step,line,branch,d.scrollHeight-d.clientHeight]);
           if(d.querySelector('button').offsetHeight<44)throw Error('Short touch target');
           const tag=d.querySelector('small').textContent;
           if(!step&&line===2&&!tag.includes('Age 7'))throw Error('Memory age');
           if(step===17&&line===1&&!tag.includes('Age 18'))throw Error('College age');
           d.close();d.remove();pages++;
         }
       }
       for(const step of [0,1,2,5,8,10,14,16,17,19,19]){
         const part=passage({edition:1,step,interlude:step===5?'winter':true,seen:step===19&&window.checkedCart?{cart:'scout'}:{}});
         if(step===19)window.checkedCart=true;
         for(let line=0;line<part.lines.length;line++){
           forestScene({age:step<8?12:step<14?15:step<16?16:step<17?17:18,step:-1,line},()=>{},()=>{},part,1);
           const d=document.querySelector('#forestScene');
           collect(d);
           if(d.scrollHeight>d.clientHeight+1||d.scrollWidth>d.clientWidth+1)overflow.push([part.id,line,d.scrollHeight-d.clientHeight]);
           for(const b of d.querySelectorAll('button'))if(b.offsetHeight<44)throw Error('Short touch target');
           d.close();d.remove();pages++;
         }
       }
       for(const src of [...art,...faces]){
         const img=new Image();img.src=src;
         try{await img.decode()}catch{missing.push(src)}
       }
       return {width:innerWidth,pages,art:art.size,faces:[...faces].map(src=>src.split("/").pop()),overflow,missing};
     });
     console.log(JSON.stringify(result));
     assert.deepEqual(result.missing,[]);
     for(const id of ['elias','daniel','elena','amelia','leo','lily','sen'])assert(result.faces.includes('speaker-'+id+'.webp'),id);
     for(const age of [15,18])assert(result.faces.includes('age-'+age+'-1-face.webp'),age);
     if(result.overflow.length)errors.push('Overflow '+width);
     for(const [step,line,name] of [[0,2,'elias'],[7,1,'elena'],[9,1,'daniel'],[10,0,'lily'],[18,0,'sen'],[21,2,'you'],[0,0,'wars'],[0,3,'dusk'],[2,2,'promise'],[3,1,'awakening'],[18,1,'exam'],[18,3,'practical']]){
       await page.evaluate(([step,line])=>{
         const old=document.querySelector('#forestScene');old?.close();old?.remove();
         return Promise.all([...read(step,line,0).querySelectorAll('img:not([hidden])')].map(i=>i.decode()));
       },[step,line]);
       await page.screenshot({path:'/tmp/story-'+name+'-'+width+'.png'});
     }
     await page.evaluate(async()=>{
       const old=document.querySelector('#forestScene');old.close();old.remove();
       const {forestScene}=await import('./js/eclipse/forest.js');
       const {passage}=await import('./js/eclipse/passage.js');
       forestScene({age:16,step:-1,line:0},()=>{},()=>{},passage({edition:1,step:14,interlude:true}),1);
       await Promise.all([...document.querySelectorAll('#forestScene img:not([hidden])')].map(i=>i.decode()));
     });
     await page.screenshot({path:'/tmp/story-homework-'+width+'.png'});
     await page.evaluate(()=>{
       const old=document.querySelector('#forestScene');old.close();old.remove();
       const d=read(9,1,0);
       const previous=d.querySelector('.speaker');
       d.querySelector('button').click();
       previous.dispatchEvent(new Event('error'));
       if(!d.classList.contains('voiced')||!d.querySelector('.speaker').src.endsWith('age-15-1-face.webp'))throw Error('Stale speaker');
       d.querySelector('.speaker').dispatchEvent(new Event('error'));
       if(d.classList.contains('voiced')||!d.querySelector('.speaker').hidden)throw Error('Portrait fallback');
       d.querySelector('button').click();
       if(!d.classList.contains('voiced')||!d.querySelector('.speaker').src.endsWith('speaker-elena.webp'))throw Error('Portrait recovery');
     });
     await page.close();
   }
   assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
