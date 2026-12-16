// Exercise real VRMs in a portrait browser, without starting the game renderer.
// Compare all bind and pose matrices against the unshared Three.js cloner.
const assert = require('node:assert/strict');
const engine = require('playwright')[process.env.BROWSER || 'webkit'];
(async () => {
  const browser = await engine.launch();
  try {
    const p = await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,serviceWorkers:'block'});
    const errors = [];
    p.on('pageerror', e => errors.push(e.message));
    await p.goto((process.argv[2] || 'http://127.0.0.1:8175')+'/play.html?nodive');
    const rows = await p.evaluate(async () => {
      const {loadSkin, makeSkin, setSourceRest} = await import('./js/r3d/vrmskin.js');
      const {loadCharacters, sourceRest} = await import('./js/r3d/character.js');
      const {Group} = await import('three');
      const {clone} = await import('three/addons/utils/SkeletonUtils.js');
      await loadCharacters();
      setSourceRest(sourceRest());
      const rows = [];
      function meshes(scene) {
        const all = [];
        scene.traverse(m => { if (m.isSkinnedMesh) all.push(m); });
        return all;
      }
      for (let id=1; id<=6; id++) {
        const t = await loadSkin(id);
        const ref = clone(t.vrm.scene);
        const hero=makeSkin(id,true);
        const accessory=new Group();
        accessory.name='runtime-only';
        hero.hand.add(accessory);
        const a = makeSkin(id,false), b = makeSkin(id,false);
        if(a.scene.getObjectByName(accessory.name) || b.scene.getObjectByName(accessory.name))
          throw Error('Hero attachment copied into crowd '+id);
        if(accessory.parent!==hero.hand)throw Error('Hero lost attachment');
        accessory.removeFromParent();
        hero.dispose();
        const before = meshes(ref), after = meshes(a.scene);
        const palettes = new Set(after.map(m=>m.skeleton));
        if (before.length!==after.length || !before.length) throw Error('Mesh count '+id);
        if (meshes(b.scene).some(m=>palettes.has(m.skeleton))) throw Error('Shared across actors');
        const other = meshes(b.scene)[0].skeleton.bones;
        const still = other.map(n=>n.quaternion.clone());
        a.root.scale.setScalar(1);
        for (const angle of [0,0.08,-0.14]) {
          for (const root of [ref,a.root]) {
            let n=0;
            root.traverse(o=>{ if (o.isBone) o.rotateY(angle*Math.sin(++n)); });
            root.updateMatrixWorld(true);
          }
          for (let j=0; j<before.length; j++) {
            const x=before[j], y=after[j];
            if (x.geometry!==y.geometry || !x.bindMatrix.equals(y.bindMatrix) ||
                !x.bindMatrixInverse.equals(y.bindMatrixInverse)) throw Error('Mesh binding '+id);
            x.skeleton.update();
            y.skeleton.update();
            const left=x.skeleton.boneMatrices, right=y.skeleton.boneMatrices;
            if(left.length!==right.length || left.some((v,i)=>v!==right[i])) throw Error('Bone mismatch '+id+' mesh '+j);
          }
        }
        if(other.some((n,i)=>!n.quaternion.equals(still[i])))throw Error('Pose leak '+id);
        let disposed=0;
        for(const s of palettes){
          s.computeBoneTexture();
          s.boneTexture.addEventListener('dispose',()=>disposed++);
        }
        a.dispose(); b.dispose();
        if(disposed!==palettes.size) throw Error('Texture disposal '+id);
        rows.push({id,meshes:after.length,reference:new Set(before.map(m=>m.skeleton)).size,shared:palettes.size});
      }
      return rows;
    });
    console.table(rows);
    assert.ok(rows.every(r=>r.shared===1 && r.reference===r.meshes));
    assert.deepEqual(errors,[]);
  } finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exitCode=1});
