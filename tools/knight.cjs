// NODE_PATH=<playwright installation> node tools/knight.cjs [base URL]
const {webkit}=require('playwright');
const assert=require('node:assert/strict');
const base=process.argv[2]||'http://127.0.0.1:8175';
(async()=>{
  const browser=await webkit.launch();
  try{
    const p=await browser.newPage({viewport:{width:660,height:990},hasTouch:true,isMobile:true,serviceWorkers:'block'});
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    p.on('console',m=>{if(/shader error|Knight unavailable|frame failed/i.test(m.text()))errors.push(m.text())});
    await p.goto(base+'/tools/knight.html?capture');
    await p.waitForFunction(()=>window.knight);
    for(const [label,a,z] of [['knight',-.27,false],['profile',-.45,true],['rear',3.2,false],['side',1.56,false]]){
      await p.evaluate(([a,z])=>knight.draw(a,z),[a,z]);
      await p.screenshot({path:'/tmp/shibu-'+label+'.png'});
    }
    const stats=await p.evaluate(async()=>{
      const {makeCharacter,animate,swing,nonPlayerLook}=await import('../js/r3d/character.js');
      const {armoryPose}=await import('../js/r3d/knight.js');
      const results=[];
      const geometries=new Set();
      const torsoVertices=new Set();
      const faceCenters=new Set();
      // Fumiriya and Daniel use the same base vertices. The shared
      // wardrobe must retain the hood across age changes and remove
      // the entire assembly, including its clasp, for the foster father.
      function checkHood(g,worn){
        const {skinIndex,_panel}=g.attributes;
        const head=new Set();
        let lining=false;
        for(let k=g.drawRange.start;k<g.drawRange.start+g.drawRange.count;k+=3){
          const v=g.index.getX(k),bone=skinIndex.getX(v),tag=_panel.getX(v);
          if(bone===6)head.add(tag);
          if(bone===5&&tag===6)lining=true;
        }
        for(const tag of [11,13,15]){
          if(head.has(tag)!==worn)throw Error('Wrong hood, clasp or veil ownership for panel '+tag);
        }
        if(!lining)throw Error('Missing neck lining or cravat');
      }
      for(let avatar=1;avatar<=6;avatar++){
      const actors=[12,15,16,17,18].map(age=>makeCharacter({avatar,age}));
      const first=actors.at(-1);
      const mesh=actors[1].mesh.geometry;
      if(avatar===1){
        // Only adult Shibu swaps the face. No equipment, hair or other
        // indices may change. Both meshes reuse all vertex attributes.
        const mature=first.mesh.geometry;
        const {position,_panel,_flow}=mesh.attributes;
        if(mature.index.array.length!==mesh.index.array.length)throw Error('Adult topology changed');
        let moved=0;
        for(let i=0;i<mesh.index.count;i++){
          const before=mesh.index.getX(i),after=mature.index.getX(i);
          if(_panel.getX(before)!==2){
            if(before!==after)throw Error('Unexpected adult equipment change');
          }else{
            if(_panel.getX(after)!==2||_flow.getX(after)!==9)throw Error('Missing adult face');
            if(position.getY(after)!==position.getY(before))moved++;
          }
        }
        if(!moved||makeCharacter({avatar,age:18}).mesh.geometry!==mature)throw Error('Adult face not fitted or cached');
      }
      geometries.add(mesh);
      const ids=mesh.index.array;
      const {start,count:length}=mesh.drawRange;
      const tiles=new Set();
      const flow=mesh.attributes._flow;
      if(flow?.array.BYTES_PER_ELEMENT!==1||flow.itemSize!==2)throw Error('Missing strand directions');
      const directions=new Set();
      let throat=false,inlay=false,mail=false,pauldron=false;
      for(let k=start;k<start+length;k+=3){
        const v=ids[k], tag=mesh.attributes._panel.getX(v);
        if(tag>=25)throw Error('Story gear leaked into player outfit');
        if(tag===22)inlay=true;
        if(tag===23)pauldron=true;
        if(tag===24)mail=true;
        if(tag===4)throw Error('Detached visor in gameplay mesh');
        if(tag===3){
          const x=flow.getX(v),y=flow.getY(v);
          if(x>127||y>63)throw Error('Invalid hair tangent');
          directions.add(x+128*y);
        }
        if(tag===2){
          if(mesh.attributes.skinIndex.getY(v)===5&&mesh.attributes.skinWeight.getY(v)>.1)throat=true;
          const u=mesh.attributes.uv.getX(v);
          tiles.add(Math.floor(u*3)+3*Math.floor(mesh.attributes.uv.getY(v)*2));
        }
        if(tag===18 && avatar>=2 && avatar<=5){
          if(torsoVertices.has(v))throw Error('Tailored geometry shared between actors');
        }
      }
      if(mail!==(avatar===1)||pauldron!==(avatar===1))throw Error('Wrong plate or arm links for '+avatar);
      if(inlay!==(avatar===1))throw Error('Incorrect aged metal fittings');
      if(directions.size<50||!throat)throw Error('Missing groom or weighted throat on '+avatar);
      if(tiles.size!==1||!tiles.has(avatar-1))throw Error('Wrong face atlas tile');
      faceCenters.add(avatar);
      if(avatar>=2 && avatar<=5){
        let count=0;
        for(let k=start;k<start+length;k++){
          const v=ids[k];
          if(mesh.attributes._panel.getX(v)===18){torsoVertices.add(v);count++}
        }
        if(count<3000)throw Error('Missing tailored outfit');
      }
      if(!!first.helmet!==(avatar===1))throw Error('Incorrect presentation equipment');
      for(const actor of actors){
        const drawn=actor.mesh.geometry;
        const expected=avatar===1&&actor.look.age===18?first.mesh.geometry:mesh;
        const ids=drawn.index.array;
        if(!actor.mantle||drawn.index!==expected.index||drawn.attributes.position!==mesh.attributes.position)
          throw Error('Knight geometry missing or duplicated');
        if(avatar===6)checkHood(drawn,true);
        if(avatar===3){
          const {position,skinIndex,_panel}=drawn.attributes;
          const hardware=new Set();
          for(let k=drawn.drawRange.start;k<drawn.drawRange.start+drawn.drawRange.count;k+=3){
            const v=ids[k],tag=_panel.getX(v);
            if(position.getY(v)<2.03||position.getZ(v)>-.13||tag===3)continue;
            if(skinIndex.getX(v)!==6)throw Error('Ponytail fitting left the head joint');
            hardware.add(tag);
          }
          for(const tag of [7,13,15]){
            if(!hardware.has(tag))throw Error('Missing ponytail fitting '+tag+' at '+actor.look.age);
          }
        }
        if(actor.look.age===12){
          if(drawn===mesh||actor.helmet)throw Error('Adult wardrobe at twelve');
          // The bracer and sleeve split at a material boundary. Matching
          // positions alone won't prevent gaps when the arm bends.
          const rims=new Map(),tails=new Set();
          let neckFold=false,brooch=false;
          const {position,skinIndex,skinWeight,_panel}=drawn.attributes;
          for(let k=drawn.drawRange.start;k<drawn.drawRange.start+drawn.drawRange.count;k++){
            const v=ids[k],tag=_panel.getX(v);
            // The tunic, its piping and the stitch row all follow the
            // same opening in the vertex shader, including at zero weight.
            if([6,7,21].includes(tag)&&skinIndex.getX(v)===1&&[45,49].includes(skinIndex.getY(v))){
              if(skinWeight.getY(v)>.231)throw Error('Tunic pinned too rigidly to the knee');
              tails.add(tag+':'+skinIndex.getY(v));
            }
            // Only the top fold moves with the neck. Keep the six-point
            // enamel pin on the chest to avoid sliding during sprint turns.
            if(tag===6&&skinIndex.getX(v)===4&&skinIndex.getY(v)===5&&skinWeight.getY(v)>.4)neckFold=true;
            if(tag===13&&skinIndex.getX(v)===4&&skinWeight.getX(v)===1)brooch=true;
            if(tag!==15 && tag!==21)continue;
            const joint=skinIndex.getX(v);
            if((joint!==8 && joint!==27)||skinIndex.getY(v)!==joint+1)continue;
            const blend=skinWeight.getY(v);
            if(blend<=0 || blend>=1)continue;
            const key=[joint,position.getX(v),position.getY(v),position.getZ(v),blend].join(',');
            rims.set(key,(rims.get(key)||0)|(tag===15?1:2));
          }
          if(tails.size!==6)throw Error('Missing forest hem or seam joint for '+avatar);
          if(!neckFold||!brooch)throw Error('Missing scarf attachment for '+avatar);
          for(const arm of [8,27]){
            const joined=[...rims].filter(([key,tags])=>key.startsWith(arm+',')&&tags===3);
            if(joined.length<16)throw Error('Open elbow seam for '+avatar+' arm '+arm+' matches '+joined.length);
          }
          actor.setWep('blade',0);
          const empty=actor.mesh.geometry.drawRange.count;
          if(actor.wep!=='fist')throw Error('Armed before cottage');
          actor.setWep('blade',1);
          const bell=actor.mesh.geometry;
          if(actor.wep!=='fist'||bell.drawRange.count<=empty)throw Error('Bell missing');
          const stop=bell.drawRange.start+bell.drawRange.count-empty;
          const fittings=new Set();
          for(let k=bell.drawRange.start;k<stop;k++){
            const v=ids[k];
            if(flow.getY(v)!==1)throw Error('Bell hardware left behind during stride');
            fittings.add(_panel.getX(v));
          }
          if(!fittings.has(7)||!fittings.has(15))throw Error('Bell or loop missing');
          actor.setWep('blade',2);
          if(actor.mesh.geometry!==bell||actor.wep!=='fist')throw Error('Breach outfit changed');
          actor.setWep('blade',3);
          if(actor.wep!=='blade'||drawn!==actor.mesh.geometry||drawn.drawRange.count<=bell.drawRange.count)
            throw Error('Blade or case missing');
          // The case appears with its leather straps after the sword pickup.
          // It must be absent while the child carries just the bell.
          let straps=false;
          for(let k=drawn.drawRange.start;k<bell.drawRange.start;k+=3)
            if(_panel.getX(ids[k])===15)straps=true;
          if(!straps)throw Error('Sword hanger missing from pickup for '+avatar);
        }else if(drawn!==expected)throw Error('Unexpected wardrobe after first winter');
        actor.setWep('fist');
        const sheathed=actor.mesh.geometry.drawRange;
        const hilt=sheathed.count-drawn.drawRange.count;
        if(hilt<=0)throw Error('Missing sheathed weapon');
        // The child's hilt precedes the other equipment in the shared
        // index buffer. The adult hilt follows it. Count both quillons.
        const firstHilt=actor.look.age===12?sheathed.start:sheathed.start+drawn.drawRange.count;
        const flex=new Set();
        for(let k=sheathed.start;k<sheathed.start+sheathed.count;k++){
          const v=ids[k],tag=mesh.attributes._panel.getX(v);
          if(tag!==3&&flow.getY(v)>=2)flex.add(flow.getY(v));
        }
        if(!flex.has(2)||!flex.has(63)||flex.size<9)throw Error('Missing flexible sword suspension');
        let marks=0;
        for(let k=firstHilt;k<firstHilt+hilt;k+=3){
          const v=ids[k];
          if(mesh.attributes._panel.getX(v)!==5||flow.getY(v)!==63)throw Error('Unexpected hilt panel or weight');
          if(Math.abs(mesh.attributes.uv.getX(v)-.7)<.01)marks++;
        }
        if(marks!==24)throw Error('Expected twelve birthday inlays on '+avatar);
        if((actor.helmet&&actor.helmet.index!==drawn.index)||actor.mesh.geometry.index!==drawn.index)throw Error('Duplicated GPU buffers');
        if(actor.helmet&&actor.helmet.drawRange.start!==start+actor.mesh.geometry.drawRange.count)throw Error('Helmet overlaps body');
        actor.setWep('blade');
        if(actor.mesh.geometry!==drawn)throw Error('Weapon still sheathed');
        actor.setEyes(true);
        if(actor.mantle.z!==1)throw Error('Eyelids not closing');
        actor.setEyes(false);
        if(actor.gaze!==actor.mesh.material.userData.gaze)throw Error('Detached iris control');
        for(const [t,state,direction] of [[1.4,{},-1],[6.9,{},1],[6.9,{talk:true},1],
              ...[{gentle:true},{listening:true},{air:true},{speed:6},{cast:true},{aim:1}].map(s=>[1.4,s,0])]){
          actor.t=t-.01;
          animate(actor,.01,state);
          if(Math.sign(actor.gaze.x)!==direction||(!direction&&actor.gaze.y!==0))
            throw Error('Unexpected gaze '+avatar+' '+JSON.stringify(state));
        }
        swing(actor);
        for(const st of [{speed:6},{air:true,jumpPhase:.5},{cast:true},{talk:true},{speed:0}]){
          for(let i=0;i<12;i++)animate(actor,1/30,st);
          if((avatar>=3 && avatar<=5) && st.speed===6){
            const phase=actor.mesh.material.userData.stride.value;
            if(!Number.isFinite(phase)||!Number.isFinite(actor.stridePhase)||
                Math.abs(phase-2*Math.PI*actor.stridePhase)>1e-6)throw Error('Hair lost gait phase');
          }
          actor.root.updateMatrixWorld(true);
          actor.mesh.skeleton.update();
          if(!actor.mesh.skeleton.boneMatrices.every(Number.isFinite))throw Error('Invalid rig');
        }
        // Check both contact patches on each shoe through the real
        // skeleton, including the nonuniform leg scale at each age.
        armoryPose(actor);
        actor.root.updateMatrixWorld(true);
        if(actor.helmet){
          const hand=actor.mesh.skeleton.bones[29];
          const props=hand.children.filter(c=>c.geometry===actor.helmet);
          if(props.length!==1)throw Error('Expected one helmet at the right wrist');
          const wrist=hand.getWorldPosition(hand.position.clone());
          const center=props[0].getWorldPosition(hand.position.clone());
          if(!(center.y>wrist.y&&center.distanceTo(wrist)<.2))
            throw Error('Helmet no longer rests above the glove at age '+actor.look.age);
          const {start,count}=actor.helmet.drawRange;
          let lining=false,decoration=false;
          for(let i=start;i<start+count;i+=3){
            const v=actor.helmet.index.getX(i);
            if(mesh.attributes._panel.getX(v)!==4)throw Error('Body panel in helmet');
            const u=mesh.attributes.uv.getX(v);
            if(u>.9)lining=true;
            else if(u>.7)decoration=true;
          }
          if(!lining||!decoration)throw Error('Missing visor finish');
        }
        const footMesh=actor.mesh,geo=footMesh.geometry;
        const attrs=geo.attributes,point=footMesh.position.clone();
        const contacts=new Set();
        for(let k=geo.drawRange.start;k<geo.drawRange.start+geo.drawRange.count;k++){
          const v=geo.index.getX(k);
          if(attrs._panel.getX(v)!==9||attrs.position.getY(v)>-.02399)continue;
          const bone=attrs.skinIndex.getX(v);
          footMesh.getVertexPosition(v,point).applyMatrix4(footMesh.matrixWorld);
          if(!Number.isFinite(point.y)||Math.abs(point.y)>.0005)
            throw Error('Unlevel sole '+avatar+' age '+actor.look.age+' at '+point.y);
          contacts.add(bone+':'+(attrs.position.getZ(v)>.08?'toe':'heel'));
        }
        for(const part of ['47:toe','47:heel','51:toe','51:heel'])
          if(!contacts.has(part))throw Error('Missing ground contact '+part+' on '+avatar);
        actor.dispose();
      }
      results.push({avatar,triangles:mesh.drawRange.count/3});
      }
      // Saved NPC looks and peer portraits may still request avatar 1.
      // Check that only Shibu gets his adult armor, hilt and carried visor.
      const player=makeCharacter({avatar:1,age:18,sword:false});
      if(!player.helmet)throw Error('Shibu lost his helmet');
      for(const relation of [undefined,'Pell','Iven','Elias','Leo']){
        const saved={avatar:1,age:relation==='Leo'?12:18,sword:false,relation};
        const guest=makeCharacter(nonPlayerLook(saved));
        if(saved.avatar!==1||guest.mesh.geometry===player.mesh.geometry||guest.helmet)
          throw Error('Player wardrobe leaked to '+(relation||'unnamed actor'));
        if(relation==='Pell'&&!guest.root.getObjectByName('Folding spectacles'))
          throw Error('Stationer lost his frames');
        guest.dispose();
      }
      function hairCount(g){
        const {start,count}=g.drawRange;
        let shared=0,part=0;
        for(let i=start;i<start+count;i+=3){
          const v=g.index.getX(i),tag=g.attributes._panel.getX(v);
          if(tag===3)shared++;
          if(tag===25&&g.attributes.position.getY(v)>2.08)part++;
        }
        return {shared,part};
      }
      const heroCut=hairCount(player.mesh.geometry);
      player.dispose();
      const keeper=makeCharacter({avatar:1,age:18,sword:false,relation:'Elias'});
      const keeperMesh=keeper.mesh.geometry;
      const {start:from,count}=keeperMesh.drawRange;
      const tags=new Set();
      for(let i=from;i<from+count;i+=3)tags.add(keeperMesh.attributes._panel.getX(keeperMesh.index.getX(i)));
      if(!tags.has(25)||tags.has(4)||tags.has(5)||keeper.helmet)throw Error('Wrong keeper outfit');
      if(!tags.has(31)||tags.has(23)||tags.has(24))throw Error('Keeper robe or shoulder layer incorrect');
      const silver=hairCount(keeperMesh);
      if(!silver.shared||!silver.part||heroCut.part||silver.shared>=heroCut.shared)
        throw Error('Elias must share the hair cap without wearing the hero fringe');
      const clothBones=new Set();
      for(let i=from;i<from+count;i++){
        const v=keeperMesh.index.getX(i),a=keeperMesh.attributes;
        if(a._panel.getX(v)!==31)continue;
        if(a._flow.getX(v)!==1)throw Error('Wrong keeper wool owner');
        if(a.skinWeight.getY(v)>.85)clothBones.add(a.skinIndex.getY(v));
      }
      for(const bone of [9,28,45,49])if(!clothBones.has(bone))throw Error('Robe detached from joint '+bone);
      if(keeperMesh.attributes.position!==geometries.values().next().value.attributes.position)throw Error('Duplicated keeper vertices');
      animate(keeper,1/30,{talk:true,cast:true});
      keeper.blinkT=0;
      keeper.t=0;
      animate(keeper,.07,{talk:true});
      if(keeper.mantle.z!==1||!(keeper.mantle.w>.3))throw Error('Missing eyelid or lip motion');
      animate(keeper,.06,{talk:true});
      if(!(keeper.mantle.z>0&&keeper.mantle.z<1))throw Error('Lid did not reopen gradually');
      animate(keeper,.08,{});
      if(keeper.mantle.z!==0)throw Error('Stuck eyelid');
      keeper.blinkT=0;
      for(let i=0;i<5;i++)animate(keeper,.02,{talk:true,gentle:true});
      if(keeper.mantle.z!==0||!(keeper.mantle.w<.02))throw Error('Reduced motion expression');
      keeper.dispose();
      for(const [relation,avatar] of [['Daniel',6],['Elena',5]]){
        const parent=makeCharacter({relation,avatar,age:18,sword:false});
        const g=parent.mesh.geometry;
        if(relation==='Daniel')checkHood(g,false);
        const tags=new Set();
        for(let i=0;i<g.drawRange.count;i+=3)tags.add(g.attributes._panel.getX(g.index.getX(i)));
        if(!tags.has(26)||tags.has(5)||tags.has(25)||tags.has(28)!==(avatar===6))
          throw Error('Incorrect story wardrobe for '+relation);
        if(g.attributes.position!==keeperMesh.attributes.position)throw Error('Separate parent vertex buffers');
        parent.dispose();
      }
      for(const [relation,avatar,age,tag] of [['Leo',1,12,30],['Lily',4,12,11],
          ['Sen',4,18,11],['Amelia',2,16,29]]){
        const look={relation,avatar,age,sword:false};
        const actor=makeCharacter(look);
        const g=actor.mesh.geometry;
        const again=makeCharacter(look);
        if(relation==='Leo'&&hairCount(g).shared!==heroCut.shared)
          throw Error('Keeper haircut leaked into the apprentice wardrobe');
        if(g!==again.mesh.geometry || g.attributes.position!==keeperMesh.attributes.position)
          throw Error('Story geometry not reused for '+relation);
        const tags=new Set();
        for(let i=0;i<g.drawRange.count;i+=3)tags.add(g.attributes._panel.getX(g.index.getX(i)));
        if(!tags.has(tag)||tags.has(4)||tags.has(5)||tags.has(25)||tags.has(28)!==(relation==='Sen'||relation==='Amelia'))
          throw Error('Incorrect gear for '+relation);
        if(relation==='Sen'&&tags.has(16))throw Error('Ceremonial wings leaked into college attire');
        if(tags.has(21)!==(age===12))throw Error('Incorrect base clothing for '+relation);
        actor.dispose();again.dispose();
      }
      if(faceCenters.size!==6)throw Error('Duplicate face texture');
      if(geometries.size!==6)throw Error('Shared outfit ranges');
      if(new Set([...geometries].map(g=>g.attributes.position)).size!==1)throw Error('Unshared vertex data');
      return results;
    });
    console.log(stats);
    await p.setViewportSize({width:440,height:956});
    await p.goto(base+'/play.html?nochild');
    await p.tap('#start.ready #tapGo');
    await p.tap('#start [data-hero="1"]');
    await p.tap('#enter');
    for(let i=0;i<4;i++)await p.locator('#forestScene button').first().tap();
    await p.waitForFunction(()=>window.__r3?.chars.get(__game.P)?.ch.mantle);
    const age=await p.evaluate(()=>__r3.chars.get(__game.P).ch.look.age);
    assert.equal(age,12);
    await p.screenshot({path:'/tmp/shibu-forest.png'});
    assert.deepEqual(errors,[]);
    console.log('Shibu loaded in the forest at age 12. Motion, poses and equipment passed.');
  }finally{await browser.close()}
})();
