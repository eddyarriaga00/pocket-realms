// node tools/growth.cjs [base URL] [--icons | --icons=1]
// Rebuild the age-specific WebP thumbnails from the actual WebGL actor.
const {webkit}=require('playwright');
const assert=require('node:assert/strict');
const writePortrait=require('./portrait-webp.cjs');
const fs=require('node:fs');
const ageFlag=process.argv.find(a=>a.startsWith('--age='));
if(ageFlag&&!/^--age=(12|15|16|17|18)$/.test(ageFlag))throw Error('Unknown age');
const scope=process.argv.find(a=>a.startsWith('--icons='));
if(scope&&!/^--icons=[1-6]$/.test(scope))throw Error('Expected --icons=1 through --icons=6');
const base=process.argv.slice(2).find(a=>a.startsWith('http'))||'http://127.0.0.1:8175';
(async()=>{
 const browser=await webkit.launch();
 try{
  const page=await browser.newPage({viewport:{width:440,height:956},isMobile:true,hasTouch:true,serviceWorkers:'block'});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(/frame failed|shader error/i.test(m.text()))errors.push(m.text())});
  await page.goto(base+'/play.html?nochild');
  await page.tap('#start.ready #tapGo');
  await page.waitForFunction(()=>[...document.querySelectorAll('[data-hero] img')].filter(im=>im.naturalWidth&&im.src.includes('/age-12-')).length===6);
  await page.tap('#enter');
  await page.waitForFunction(()=>window.__r3?.heroReady());
  for(let avatar=1;avatar<=6;avatar++){
   const {images,preview}=await page.evaluate(async avatar=>{
    const {ages,heroIcon}=await import('./js/eclipse/growth.js');
    const strip=document.createElement('canvas'),ctx=strip.getContext('2d');
    strip.width=900;strip.height=826;
    const g=ctx.createLinearGradient(0,0,0,826);
    g.addColorStop(0,'#273850');g.addColorStop(.5,'#15213a');g.addColorStop(1,'#253553');
    ctx.fillStyle=g;ctx.fillRect(0,0,900,826);
    const images={};
    for(const age of ages){
     // A detached bust is treated as an NPC and loses Shibu's wardrobe.
     // Select the player path without mutating the active hero or save.
     const render=bust=>__r3.portrait(__game.P.look,{extra:{avatar,age},hi:1,bust,yaw:avatar===1?-.27:(bust?.38:.16)});
     const full=render(false),bust=render(true);
     if(avatar===1&&bust===__r3.portrait({avatar:6},{extra:{age},hi:1,bust:true,yaw:-.27}))throw Error('Shibu preview resolved to NPC fallback');
     if(render(false)!==full)throw Error('Lost portrait cache entry');
     const pixels=full.getContext('2d').getImageData(0,0,300,388).data;
     let count=0;
     for(let i=3;i<pixels.length;i+=4)if(pixels[i]>80)count++;
     if(count<4200)throw Error('Incomplete model '+avatar+' at '+age);
     images[heroIcon(avatar,age)]=full.toDataURL();
     const col=[12,15,18].indexOf(age);
     if(col<0)continue;
     ctx.drawImage(bust,col*300,0);
     ctx.fillStyle='#f4cd87';ctx.font='bold 21px Georgia';ctx.textAlign='center';
     ctx.fillText('AGE  '+age,col*300+150,423);
     ctx.drawImage(full,col*300,438);
    }
    return {images,preview:strip.toDataURL()};
   },avatar);
   assert.equal(new Set(Object.values(images)).size,5);
   const png=data=>Buffer.from(data.split(',')[1],'base64');
   fs.writeFileSync('/tmp/ages-'+avatar+'.png',png(preview));
   for(const [path,data] of Object.entries(images)){
    if((process.argv.includes('--icons')||scope==='--icons='+avatar)&&(!ageFlag||path.includes('/age-'+ageFlag.slice(6)+'-'))){
      assert.match(path,/^icons\/eclipse\/age-(12|15|16|17|18)-[1-6]\.webp$/);
      writePortrait(path,png(data),95);
    }else{
      const response=await page.request.get(base+'/'+path);
      assert.equal(response.status(),200,path);
      assert.ok((await response.body()).equals(fs.readFileSync(path)),path);
    }
   }
  }
  assert.deepEqual(errors,[]);
  console.log('All 30 hero and age combinations passed');
 }finally{await browser.close()}
})();
