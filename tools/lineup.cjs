// Render the current armory actors through WebKit, using one WebGL context.
const {webkit}=require('playwright');
const fs=require('node:fs');
const path=require('node:path');
const views=[
  ['cast',18,-.28,false],['faces',18,-.21,true],['forest',12,-.28,false],
  ['back',18,3.23,false],['profiles',18,1.45,true],['youth',12,-.21,true],
  ['nape',18,3.2,true],['run',18,1.34,false],['youth-run',12,.05,true],
];
// Optional final argument restricts asset writes to one avatar or a comma-separated cast.
const only=process.argv[4]?.startsWith('--')?null:process.argv[4]?.split(',');
const requestedAge=process.argv.find(a=>a.startsWith('--age='))?.slice(6);
const base=process.argv[2]||'http://127.0.0.1:8175';
(async()=>{
  const browser=await webkit.launch();
  try{
    const helm=process.argv[3]==='--helm';
    const plate=process.argv[3]==='--plate';
    const viewport=helm?{width:440,height:440}:plate?{width:426,height:640}:{width:340,height:504};
    const page=await browser.newPage({viewport,deviceScaleFactor:2});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    page.on('console',m=>{if(/shader error|Knight unavailable|frame failed/i.test(m.text()))errors.push(m.text())});
    const roles=['Elias','Daniel','Elena','Amelia','Leo','Lily','Sen'];
    if(process.argv[3]==='--speakers'){
      const writePortrait=require('./portrait-webp.cjs');
      if(only?.some(id=>!roles.includes(id)))throw Error('Unknown speaker');
      for(const role of roles){
        if(only&&!only.includes(role))continue;
        await page.goto(base+'/tools/knight.html?capture&story='+role);
        await page.waitForFunction(()=>window.knight);
        const png=await page.evaluate(name=>{
          if(knight.ch.look.relation!==name)throw Error('Missing actor '+name);
          knight.draw(-.12,true);
          const canvas=document.createElement('canvas');
          canvas.width=canvas.height=240;
          const ctx=canvas.getContext('2d');
          ctx.imageSmoothingQuality='high';
          const top={Elias:106,Daniel:126,Elena:120,Amelia:128,Leo:113,Lily:150,Sen:116}[name];
          ctx.drawImage(document.querySelector('canvas'),0,top,680,680,0,0,240,240);
          if(!ctx.getImageData(120,120,1,1).data[3])throw Error('Blank speaker '+name);
          return canvas.toDataURL();
        },role);
        const file=path.resolve(__dirname,'../icons/eclipse/speaker-'+role.toLowerCase()+'.webp');
        writePortrait(file,Buffer.from(png.split(',')[1],'base64'),88);
      }
      if(errors.length)throw Error(errors.join('\n'));
      console.log('Rendered dialogue portraits for '+(only||roles).join(', '));
      return;
    }
    const boots=process.argv[3]==='--boots';
    const atRest=process.argv[3]==='--rest';
    const collar=atRest||process.argv[3]==='--collar';
    const fringe=process.argv[3]==='--fringe';
    const yoke=process.argv[3]==='--yoke';
    const flex=process.argv[3]==='--flex';
    const knees=flex||process.argv[3]==='--knees';
    const waist=process.argv[3]==='--waist';
    // Inspect the same belt under both arm swings, without hero weapons.
    if(waist&&only?.some(id=>roles.includes(id))){
      if(only.some(id=>!roles.includes(id)))throw Error('Expected story roles');
      for(const role of only){
        await page.goto(base+'/tools/knight.html?capture&waist&story='+role);
        await page.waitForFunction(()=>window.knight);
        const png=await page.evaluate(async name=>{
          const {animate}=await import('/js/r3d/character.js');
          const board=document.createElement('canvas'),src=document.querySelector('canvas');
          board.width=1020;board.height=680;
          const ctx=board.getContext('2d');
          ctx.fillStyle='#35343e';ctx.fillRect(0,0,board.width,board.height);
          for(let row=0;row<2;row++){
            if(row)document.querySelector('#jog').click();
            if(knight.ch.look.relation!==name)throw Error('Wrong story role');
            for(const [i,yaw] of [-.93,-.13,1.21].entries()){
              if(row)for(let k=0;k<8;k++)animate(knight.ch,1/60,{speed:6});
              knight.draw(yaw,false);
              ctx.drawImage(src,0,(src.height-src.width)/2,src.width,src.width,340*i,340*row,340,340);
            }
          }
          return board.toDataURL();
        },role);
        if(errors.length)throw Error(errors.join('\n'));
        fs.writeFileSync('/tmp/eclipse-waist-'+role+'.png',Buffer.from(png.split(',')[1],'base64'));
      }
      return;
    }
    await page.goto(base+'/tools/knight.html?capture'+(yoke?'&yoke':fringe?'&fringe':boots?'&boots':knees?'&knees':collar?'&collar':waist?'&waist':helm?'&helm':''));
    await page.waitForFunction(()=>window.knight);
    if(helm){
      const data=await page.evaluate(()=>{
        const board=document.createElement('canvas');
        board.width=1760;board.height=880;
        const g=board.getContext('2d'),years=document.querySelector('#age');
        const src=document.querySelector('canvas');
        [18,15].forEach((age,row)=>{
          years.value=age;
          years.onchange();
          [0,.78,1.6,-.62].forEach((yaw,i)=>{
            knight.draw(yaw,false);
            g.drawImage(src,440*i,440*row,440,440);
          });
        });
        return board.toDataURL();
      });
      if(errors.length)throw Error(errors.join('\n'));
      fs.writeFileSync('/tmp/eclipse-helm.png',Buffer.from(data.split(',')[1],'base64'));
      return;
    }
    if(waist){
      const age=Number(requestedAge??18);
      const data=await page.evaluate(age=>{
        const board=document.createElement('canvas');
        board.width=1020;board.height=1080;
        const g=board.getContext('2d');
        g.fillStyle='#584f48';g.fillRect(0,0,board.width,board.height);
        const src=document.querySelector('canvas');
        const hero=document.querySelector('#hero'),years=document.querySelector('#age');
        years.value=age;
        if(!years.value)throw Error('Unknown age');
        for(let i=0;i<6;i++){
          hero.value=i+1;
          hero.onchange();
          for(let mode=0;mode<2;mode++){
            knight.ch.setWep(mode?'blade':'fist',3);
            knight.draw(mode?-1.04:-.39,false);
            g.drawImage(src,0,src.height*117/504,src.width,src.height*270/504,
                        (i%3)*340,(mode*2+Math.floor(i/3))*270,340,270);
          }
        }
        return board.toDataURL();
      },age);
      if(errors.length)throw Error(errors.join('\n'));
      fs.writeFileSync('/tmp/eclipse-waist-'+age+'.png',Buffer.from(data.split(',')[1],'base64'));
      return;
    }
    // Full figure in the proportions of the supplied knight reference.
    // Retain a constant lens and camera distance so different ages can
    // be compared directly, including the height of the younger heroes.
    if(plate){
      const id=process.argv[4],age=requestedAge??'18';
      if(!/^[1-6]$/.test(id))throw Error('Choose one hero, 1 through 6');
      const data=await page.evaluate(({id,age})=>{
        const hero=document.querySelector('#hero'),years=document.querySelector('#age');
        hero.value=id;
        years.value=age;
        if(!years.value)throw Error('Unknown age');
        hero.onchange();
        knight.draw(-.37,false);
        const src=document.querySelector('canvas'),frame=document.createElement('canvas');
        frame.width=src.width;
        frame.height=src.height;
        const ctx=frame.getContext('2d');
        ctx.drawImage(src,0,0);
        if(!ctx.getImageData(frame.width/2,frame.height/2,1,1).data[3])throw Error('Blank figure');
        ctx.globalCompositeOperation='destination-over';
        ctx.fillStyle='#423c39';
        ctx.fillRect(0,0,frame.width,frame.height);
        return frame.toDataURL();
      },{id,age});
      if(errors.length)throw Error(errors.join('\n'));
      fs.writeFileSync('/tmp/eclipse-plate-'+id+'-'+age+'.png',Buffer.from(data.split(',')[1],'base64'));
      return;
    }
    // Inspect both extremes of the jaw and eyelid deformation, without
    // waiting for random blink times or sampling a different neck pose.
    if(process.argv[3]==='--expression'||process.argv[3]==='--gaze'){
      const id=process.argv[4]||'1';
      if(!/^[1-6]$/.test(id)&&!roles.includes(id))
        throw Error('Choose a hero number or speaker name');
      const story=!Number(id);
      if(story){
        await page.goto(base+'/tools/knight.html?capture&story='+id);
        await page.waitForFunction(()=>window.knight);
      }
      const png=await page.evaluate(({id,story,gaze})=>{
        const ages=story?[knight.ch.look.age]:[12,15,18];
        const actor=document.querySelector('#hero'),years=document.querySelector('#age');
        const src=document.querySelector('canvas'),board=document.createElement('canvas');
        board.width=4*340;board.height=ages.length*340;
        const ctx=board.getContext('2d');
        ctx.fillStyle='#524f50';ctx.fillRect(0,0,board.width,board.height);
        for(const [row,age] of ages.entries()){
          if(!story){actor.value=id;years.value=age;actor.onchange()}
          if(knight.ch.look.age!==age||(story?knight.ch.look.relation!==id:knight.ch.look.avatar!==Number(id)))
            throw Error('Wrong portrait for '+id);
          const motion=knight.ch.mantle,save=motion.clone();
          const top=age===12?278:age===18&&id==='1'?166:211;
          const eyes=knight.ch.gaze,rest=eyes.clone();
          const poses=gaze?[[-3,-.7],[0,0],[3.5,0],[-1.2,1.65]]:[[0,0],[.45,.45],[0,1],[1,0]];
          for(const [i,[a,b]] of poses.entries()){
            if(gaze)eyes.set(a,b);
            else {motion.z=a;motion.w=b}
            knight.draw(0,true);
            ctx.drawImage(src,48,top,584,584,i*340,row*340,340,340);
          }
          if(gaze){
            // Confirm that each iris responds in the rendered WebKit
            // frame. The head and camera are locked throughout this row.
            for(const offset of [0,170]){
              const a=ctx.getImageData(offset,row*340,170,340).data;
              const b=ctx.getImageData(680+offset,row*340,170,340).data;
              let changed=0;
              for(let k=0;k<a.length;k+=4)if(Math.abs(a[k+1]-b[k+1])>4)changed++;
              if(changed<10||changed>1800)
                throw Error('Unexpected eye region on '+id+' at '+age+': '+changed);
            }
          }
          motion.copy(save);eyes.copy(rest);
        }
        return board.toDataURL();
      },{id,story,gaze:process.argv[3]==='--gaze'});
      if(errors.length)throw Error(errors.join('\n'));
      fs.writeFileSync('/tmp/eclipse-'+process.argv[3].slice(2)+'-'+id+'.png',Buffer.from(png.split(',')[1],'base64'));
      return;
    }
    // Pair the original atlas tile with the actual WebKit rig, using
    // one fixed camera for each age. Keep the original texture intact.
    if(process.argv[3]==='--likeness'){
      for(const age of [12,18]){
        const data=await page.evaluate(async age=>{
          const plate=new Image();
          plate.src='/textures/eclipse/'+(age===12?'childhood':'faces')+'.webp';
          await plate.decode();
          if(plate.width!==1536||plate.height!==1024)throw Error('Unexpected portrait sheet');
          const hero=document.querySelector('#hero'),years=document.querySelector('#age');
          const src=document.querySelector('canvas'),board=document.createElement('canvas');
          board.width=3*2*300;board.height=2*300;
          const ctx=board.getContext('2d');
          ctx.imageSmoothingQuality='high';
          ctx.fillStyle='#504c50';ctx.fillRect(0,0,board.width,board.height);
          years.value=age;
          for(let i=0;i<6;i++){
            hero.value=i+1;
            hero.onchange();
            if(knight.ch.look.age!==age||knight.ch.look.avatar!==i+1)throw Error('Wrong actor');
            knight.draw(0,true);
            const col=i%3,row=Math.floor(i/3);
            ctx.drawImage(plate,col*512,row*512,512,512,col*600,row*300,300,300);
            ctx.drawImage(src,30,age===12?260:i===0?148:193,620,620,col*600+300,row*300,300,300);
          }
          return board.toDataURL();
        },age);
        if(errors.length)throw Error(errors.join('\n'));
        fs.writeFileSync('/tmp/eclipse-likeness-'+age+'.png',Buffer.from(data.split(',')[1],'base64'));
      }
      return;
    }
    // Follow one face from childhood to college at fixed camera angles.
    if(process.argv[3]==='--turnaround'){
      const id=process.argv[4];
      const story=roles.includes(id);
      if(!story&&!/^[1-6]$/.test(id))throw Error('Choose one hero or speaker');
      if(story){
        await page.goto(base+'/tools/knight.html?capture&story='+id);
        await page.waitForFunction(()=>window.knight);
      }
      const data=await page.evaluate(({id,story})=>{
        const hero=document.querySelector('#hero'),years=document.querySelector('#age');
        if(story&&knight.ch.look.relation!==id)throw Error('Missing speaker '+id);
        if(!story)hero.value=id;
        const rows=story?[years.selectedOptions[0]]:[...years.options];
        const src=document.querySelector('canvas'),board=document.createElement('canvas');
        const angles=[0,-.42,.74,Math.PI/2,2.75];
        board.width=340*angles.length;
        board.height=400*rows.length;
        const ctx=board.getContext('2d');
        ctx.fillStyle='#534c48';
        ctx.fillRect(0,0,board.width,board.height);
        ctx.fillStyle='#fff';
        ctx.font='16px system-ui';
        for(const [row,opt] of rows.entries()){
          if(!story){
            years.value=opt.value;
            years.onchange();
          }
          const y=400*row;
          angles.forEach((angle,i)=>{
            knight.draw(angle,true);
            ctx.drawImage(src,0,src.height*40/504,src.width,src.height*400/504,340*i,y,340,400);
          });
          ctx.fillText(story?id:opt.text,10,y+24);
        }
        return board.toDataURL();
      },{id,story});
      if(errors.length)throw Error(errors.join('\n'));
      fs.writeFileSync('/tmp/eclipse-turnaround-'+id+'.png',Buffer.from(data.split(',')[1],'base64'));
      return;
    }
    // Compare the same armholes at rest and during different parts of
    // a stride, including the view under raised arms and loose hair.
    if(boots||process.argv[3]==='--shoulders'){
      const age=Number(requestedAge??12);
      const data=await page.evaluate(async ({age,boots})=>{
        const {animate}=await import('/js/r3d/character.js');
        const board=document.createElement('canvas');
        board.width=1020;board.height=840;
        const ctx=board.getContext('2d');
        ctx.fillStyle='#453e3d';ctx.fillRect(0,0,board.width,board.height);
        const hero=document.querySelector('#hero');
        const years=document.querySelector('#age');
        years.value=age;
        if(!years.value)throw Error('Unknown age');
        const src=document.querySelector('canvas');
        const angles=boots?[-.48,1.15,.65,-1.39,2.81,1.53]:[-.63,.99,.42,-1.22,.83,-.47];
        for(let run=0;run<2;run++){
          if(run)document.querySelector('#jog').click();
          for(let i=0;i<angles.length;i++){
            hero.value=i+1;
            hero.onchange();
            if(knight.ch.look.age!==age||knight.ch.look.avatar!==i+1)throw Error('Wrong actor');
            for(let k=0;k<run*i*4;k++)animate(knight.ch,1/60,{speed:6});
            knight.draw(angles[i],true);
            const top=src.height*(boots?(run?189:159):age===12?294:264)/504;
            ctx.drawImage(src,0,top,src.width,src.height*210/504,
                i%3*340,(run*2+Math.floor(i/3))*210,340,210);
          }
        }
        return board.toDataURL();
      },{age,boots});
      if(errors.length)throw Error(errors.join('\n'));
      fs.writeFileSync('/tmp/eclipse-'+(boots?'boots':'shoulders')+'-'+age+'.png',Buffer.from(data.split(',')[1],'base64'));
      return;
    }
    if(knees||collar||fringe||yoke||process.argv[3]==='--stride'){
      const id=Number(process.argv[4]);
      if(!Number.isInteger(id)||id<1||id>6)throw Error('Expected hero number 1 to 6');
      const data=await page.evaluate(async ({id,knees,collar,atRest,fringe,yoke,flex})=>{
        const {animate}=await import('/js/r3d/character.js');
        const board=document.createElement('canvas');
        board.width=1020;board.height=840;
        const ctx=board.getContext('2d');
        ctx.fillStyle='#35343e';ctx.fillRect(0,0,board.width,board.height);
        const actor=document.querySelector('#hero'),age=document.querySelector('#age');
        actor.value=id;
        if(!atRest)document.querySelector('#jog').click();
        // Draw synchronously so the preview loop cannot advance the stride.
        for(const [row,years] of (knees&&!flex?[15,18]:[12,18]).entries()){
          age.value=years;age.onchange();
          if(knight.ch.look.age!==years||knight.ch.look.avatar!==id)throw Error('Wrong actor');
          if(fringe)knight.ch.blinkT=Infinity;
          // Inspect the same raised knee from three angles. Ordinary
          // --knees still samples different parts of the adult stride.
          if(flex){
            for(let k=0;k<60;k++)animate(knight.ch,1/60,{speed:6});
            knight.ch.stridePhase=.71;
            animate(knight.ch,0,{speed:6});
          }
          for(let i=0;i<3;i++){
            if(!flex)for(let k=0;k<8;k++)animate(knight.ch,1/60,{speed:atRest?0:6});
            const angles=flex?[-.16,-.64,-1.36]:yoke?[2.14,Math.PI,4.12]:fringe?[-.74,0,1.18]:knees?[-1.52,-.79,-1.29]:collar?[1.29,-.65,.04]:[1.85,2.4,2.95];
            knight.draw(angles[i],true);
            const canvas=document.querySelector('canvas');
            ctx.drawImage(canvas,0,canvas.height/8,canvas.width,canvas.height*420/504,340*i,row*420,340,420);
          }
        }
        return board.toDataURL();
      },{id,knees,collar,atRest,fringe,yoke,flex});
      if(errors.length)throw Error(errors.join('\n'));
      fs.writeFileSync('/tmp/eclipse-'+(flex?'flex':yoke?'yoke':fringe?'fringe':knees?'knees':atRest?'rest':collar?'collar':'stride')+'-'+id+'.png',Buffer.from(data.split(',')[1],'base64'));
      return;
    }
    if(process.argv[3]==='--portraits'){
      const writePortrait=require('./portrait-webp.cjs');
      let ages=await page.evaluate(()=>[...document.querySelector('#age').options].map(o=>Number(o.value)));
      if(requestedAge!==undefined){
        if(!ages.includes(+requestedAge))throw Error('Unknown age');
        ages=[+requestedAge];
      }
      if(only?.some(id=>!/^[1-6]$/.test(id)))throw Error('Unknown avatar');
      for(const age of ages)for(let id=1;id<=6;id++){
        if(only&&!only.includes(String(id)))continue;
        const png=await page.evaluate(([age,id])=>{
          document.querySelector('#age').value=age;
          const actor=document.querySelector('#hero');
          actor.value=id;
          actor.onchange();
          knight.draw([0,-.27,.23,-.16,.24,-.23,.19][id],true);
          const canvas=document.createElement('canvas');
          canvas.width=340;canvas.height=504;
          const ctx=canvas.getContext('2d');
          ctx.drawImage(document.querySelector('canvas'),0,0,340,504);
          if(!ctx.getImageData(170,250,1,1).data[3])throw Error('Missing portrait');
          return canvas.toDataURL();
        },[age,id]);
        const filename=path.resolve(__dirname,'../icons/eclipse/age-'+age+'-'+id+'-face.webp');
        writePortrait(filename,Buffer.from(png.split(',')[1],'base64'),91);
      }
      if(errors.length)throw Error(errors.join('\n'));
      console.log('Rendered '+ages.length*(only?only.length:6)+' selection portraits');
      return;
    }
    for(const [name,age,angle,face] of views){
      if(process.argv[3] && name!==process.argv[3])continue;
      const png=await page.evaluate(async([age,angle,face,name])=>{
        const {animate}=await import('/js/r3d/character.js');
        const run=name==='run'||name==='youth-run';
        const jog=document.getElementById('jog');
        if(run!==(jog.getAttribute('aria-pressed')==='true'))jog.click();
        const board=document.createElement('canvas'),ctx=board.getContext('2d');
        board.width=1020;board.height=1104;
        const actor=document.querySelector('#hero'), stage=document.querySelector('#age'),canvas=document.querySelector('canvas');
        stage.value=age;
        for(let i=0;i<6;i++){
          actor.value=i+1;
          actor.onchange();
          if(run){
            for(let step=0;step<7;step++)animate(knight.ch,1/60,{speed:6});
          }
          knight.draw(angle,face);
          const x=(i%3)*340,y=Math.floor(i/3)*552;
          const fill=ctx.createRadialGradient(x+170,y+307,0,x+170,y+307,350);
          fill.addColorStop(0,'#615959');fill.addColorStop(1,'#22212a');
          ctx.fillStyle=fill;ctx.fillRect(x,y,340,552);
          ctx.drawImage(canvas,x,y,340,504);
          ctx.fillStyle='#ebd2ae';ctx.textAlign='center';ctx.font='18px Georgia';
          ctx.fillText(actor.selectedOptions[0].text.toUpperCase(),x+170,y+531);
        }
        return board.toDataURL();
      },[age,angle,face,name]);
      fs.writeFileSync(path.join(process.argv[4]||'/tmp','eclipse-'+name+'.png'),Buffer.from(png.split(',')[1],'base64'));
    }
    if(errors.length)throw Error(errors.join('\n'));
  }finally{await browser.close()}
})();
