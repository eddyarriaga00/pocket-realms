// Run with the game served on 8175. Compare real crowd poses against the
// original eight-corner bounds, including expressions and mirrored poses.
const {execFileSync}=require('node:child_process');
const assert=require('node:assert/strict');
const engine=require('playwright')[process.env.BROWSER||'webkit'];
const source=execFileSync('git',['show','--end-of-options',(process.argv[2]||'77a199a')+':js/r3d/vrmskin.js'],{encoding:'utf8'});
(async()=>{
  const browser=await engine.launch();
  try{
    const p=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,serviceWorkers:'block'});
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    await p.route('**/reference-skin.js',r=>r.fulfill({body:source,contentType:'text/javascript'}));
    await p.goto('http://127.0.0.1:8175/play.html?nodive');
    const results=await p.evaluate(async()=>{
      const versions=await Promise.all([import('./js/r3d/reference-skin.js'),import('./js/r3d/vrmskin.js')]);
      const {loadCharacters,makeCharacter,animate,sourceRest}=await import('./js/r3d/character.js');
      await loadCharacters();
      for(const v of versions)v.setSourceRest(sourceRest());
      const actor=makeCharacter({sword:false});
      let checked=0,expressions=0,maxError=0,anchorChecks=0,updates=0;
      const sourceUpdates=[0,0];
      actor.root.traverse(node=>{
        const original=node.updateMatrix;
        node.updateMatrix=function(){updates++;return original.call(this);};
      });
      for(let id=1;id<=6;id++){
        const pair=[];
        for(const v of versions){
          await v.loadSkin(id);
          const skin=v.makeSkin(id,false),meshes=[];
          skin.scene.traverse(m=>{if(m.isSkinnedMesh)meshes.push(m)});
          pair.push({skin,meshes});
        }
        const [ref,cur]=pair;
        if(ref.meshes.length!==cur.meshes.length)throw Error('Mesh count');
        for(let step=0;step<12;step++){
          actor.root.rotation.set(.18*Math.sin(step),step*.87,.12*Math.cos(step),'YXZ');
          actor.root.scale.setScalar(.86+step*.04);
          actor.root.position.set(step*31,step*.1,-step*16);
          animate(actor,1/30,{speed:step%8,talk:true,air:step>=4 && step<=7,
            jumpPhase:(step-4)/3,crouch:step===8,dance:step>9});
          // Candidate first so a full reference traversal cannot mask a stale bone.
          for(const index of [1,0]){
            const {skin}=pair[index];
            updates=0;
            skin.update(actor,1/30,true,step>8);
            sourceUpdates[index]+=updates;
            skin.root.scale.multiply({x:step%2?-1:1,y:1+.02*step,z:.97});
            skin.root.updateMatrixWorld(true);
            skin.refreshBounds();
          }
          for(const [name,bone] of Object.entries(ref.skin.anchors)){
            const actual=cur.skin.anchors[name].matrixWorld.elements;
            if(bone.matrixWorld.elements.some((v,i)=>!Number.isFinite(actual[i]) || Math.abs(v-actual[i])>1e-9))
              throw Error('Pose drift on '+name+' for model '+id+' at step '+step);
            anchorChecks++;
          }
          for(let i=0;i<ref.meshes.length;i++){
            const a=ref.meshes[i],b=cur.meshes[i];
            if(a.name!==b.name || a.frustumCulled!==b.frustumCulled)throw Error('Mesh identity');
            if(a.boundingSphere){
              const err=a.boundingSphere.center.distanceTo(b.boundingSphere.center)+Math.abs(a.boundingSphere.radius-b.boundingSphere.radius);
              maxError=Math.max(maxError,err);
              checked++;
            }
            if(a.morphTargetInfluences){
              if(a.morphTargetInfluences.some((v,j)=>v!==b.morphTargetInfluences[j]))throw Error('Expression mismatch');
              if(a.morphTargetInfluences.some(v=>v>0))expressions++;
            }
          }
        }
        for(const {skin} of pair)skin.dispose();
      }
      actor.dispose();
      return {checked,expressions,maxError,anchorChecks,sourceUpdates};
    });
    console.log(results);
    assert.ok(results.checked>1000 && results.expressions>0 && results.maxError<1e-9);
    assert.ok(results.anchorChecks>1000);
    assert.ok(results.sourceUpdates[1]<=results.sourceUpdates[0],'Extra source transforms during retargeting');
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
})();
