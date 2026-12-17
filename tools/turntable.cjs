// Render the game rig in WebKit. Pass a local MP4 destination followed by optional base URL, hero number and age.
// Append --speech or --speech=Elias for a talking and listening close-up.
// Append --story=Daniel for the full turn, close-up and run of a story actor.
// Append --sword to inspect the hanger and the draw at the waist.
// FFMPEG may point to a standalone binary. No runtime video dependency.
const {webkit}=require('playwright');
const {spawn}=require('node:child_process');
const {once}=require('node:events');
const assert=require('node:assert/strict');
const target=process.argv[2],base=process.argv[3]||'http://127.0.0.1:8175';
const hero=Number(process.argv[4]??1),age=Number(process.argv[5]??18);
const speech=process.argv[6]?.match(/^--speech(?:=([A-Za-z]+))?$/);
const story=process.argv[6]?.match(/^--story=([A-Za-z]+)$/);
const sword=process.argv[6]==='--sword';
const role=speech?.[1]||story?.[1];
if(process.argv[6])assert.ok(speech||story||sword,'Expected --speech, --speech=Name, --sword or --story=Name');
assert.ok(Number.isInteger(hero)&&hero>=1&&hero<=6,'Choose a hero from 1 through 6');
assert.ok([12,15,16,17,18].includes(age),'Choose an available story age');
assert.ok(target?.endsWith('.mp4'),'Provide a new output file ending in .mp4');
(async()=>{
  const browser=await webkit.launch();
  const frames=24, count=frames*(speech?6:12);
  let encoder;
  try{
    const p=await browser.newPage({viewport:{width:720,height:1080}});
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    p.on('console',m=>{if(/shader error|Knight unavailable/i.test(m.text()))errors.push(m.text())});
    await p.goto(base+'/tools/knight.html?capture'+(sword?'&waist':'')+'&age='+age+'&hero='+hero+(role?'&story='+role:''));
    await p.waitForFunction(()=>window.knight?.ch?.mantle);
    const identity=await p.evaluate(()=>[knight.ch.look.avatar,knight.ch.look.age,!!knight.ch.helmet]);
    if(role)assert.equal(await p.evaluate(()=>knight.ch.look.relation),role);
    else assert.deepEqual(identity,[hero,age,hero===1&&age!==12]);
    encoder=spawn(process.env.FFMPEG||'ffmpeg',['-loglevel','error','-n','-f','image2pipe',
      '-framerate',String(frames),'-c:v','mjpeg','-i','pipe:0','-c:v','libx264','-crf','16',
      '-pix_fmt','yuv420p','-movflags','+faststart',target],{stdio:['pipe','ignore','inherit']});
    const done=once(encoder,'close');
    encoder.stdin.on('error',e=>errors.push(e.message));
    await p.evaluate(async ({speech,sword})=>{
      const {animate}=await import('../js/r3d/character.js');
      const board=document.createElement('canvas'),source=document.querySelector('canvas');
      board.width=source.width;board.height=source.height;
      const ctx=board.getContext('2d',{alpha:false});
      const gradient=ctx.createRadialGradient(362,695,0,362,580,690);
      gradient.addColorStop(0,'#655b58');gradient.addColorStop(1,'#292729');
      const ease=t=>t*t*(3-2*t);
      window.review=t=>{
        if(sword&&t===0)knight.ch.setWep('fist',3);
        if(speech){
          const ch=knight.ch;
          if(t===0)ch.blinkT=.88;
          if(t===3)ch.blinkT=.52;
          const talk=t<2.7||t>4.4;
          animate(ch,1/24,{talk,listening:!talk});
          knight.draw(-.14+.2*Math.sin(t),true);
        }else if(t<6){
          const q=Math.max(0,Math.min(1,(t-.48)/5.14));
          knight.draw(-.27+2*Math.PI*ease(q),false);
        }else if(t<9){
          if(sword&&t===6)knight.ch.setWep('blade',3);
          const q=ease((t-6)/3);
          knight.ch.setEyes(t>7.58&&t<7.69);
          knight.draw(-.57+1.16*q,true);
        }else{
          if(t===9){
            // Disable the preview timer before toggling jog so no
            // unscheduled step can slip into the recorded stride.
            window.requestAnimationFrame=()=>0;
            document.querySelector('#jog').click();
            if(sword)knight.ch.setWep('fist',3);
          }
          animate(knight.ch,1/24,{speed:6});
          knight.draw(1.43-2.84*ease((t-9)/3),false);
        }
        ctx.fillStyle=gradient;ctx.fillRect(0,0,board.width,board.height);
        ctx.drawImage(source,0,0);
        return board.toDataURL('image/jpeg',.965).split(',')[1];
      };
    },{speech:!!speech,sword});
    for(let i=0;i<count;i++){
      if(errors.length)throw Error(errors.join('\n'));
      const jpeg=await p.evaluate(t=>review(t),i/frames);
      if(!encoder.stdin.write(Buffer.from(jpeg,'base64')))await once(encoder.stdin,'drain');
    }
    encoder.stdin.end();
    const [code]=await done;
    assert.equal(code,0);
    assert.deepEqual(errors,[]);
    console.log('Rendered '+count+' frames into '+target);
  }finally{
    if(encoder&&encoder.exitCode===null)encoder.kill();
    await browser.close();
  }
})().catch(e=>{console.error(e);process.exitCode=1});
