// A button that is waiting for a spoken line says so, drops early presses and never saves one up.
const assert=require('node:assert/strict');

module.exports=async function lineWait(page,selector,state){
  const button=page.locator(selector+'[data-wait]');
  await button.waitFor();
  const shown=await button.evaluate(b=>{
    const r=b.getBoundingClientRect();
    const notes=[b,b.querySelector('small')].filter(Boolean).map(n=>{
      const s=getComputedStyle(n,'::after');
      return getComputedStyle(n).display!=='none'&&s.content;
    });
    // Nothing else may sit on the waiting button.
    const clear=[.25,.5,.75].every(u=>b.contains(document.elementFromPoint(r.x+r.width*u,r.y+r.height/2)));
    return {disabled:b.getAttribute('aria-disabled'),label:b.getAttribute('aria-label'),notes:notes.join(),
      clear,inside:r.x>=0&&r.y>=0&&r.right<=innerWidth&&r.bottom<=innerHeight};
  });
  assert.equal(shown.disabled,'true');
  assert.match(shown.label,/Available when the line finishes/);
  assert.match(shown.notes,/wait…/);
  assert.ok(shown.clear&&shown.inside,'the waiting button is covered or off screen');
  if(process.env.SHOTS)await page.screenshot({path:process.env.SHOTS+'/'+selector.slice(1)+'-'+page.viewportSize().width+'.jpg'});
  const before=await state();
  const target=page.locator(selector);
  await target.tap({force:true});
  await target.evaluate(b=>b.click()); // Assistive activation.
  if(selector==='#bUse')await page.keyboard.press('e');
  else{await target.focus();await page.keyboard.press('Enter')}
  assert.deepEqual(await state(),before,'input over the line acted');
  const r=await target.boundingBox(),x=r.x+r.width/2,y=r.y+r.height/2;
  await target.evaluate(b=>b.addEventListener('pointerdown',e=>{
    window.__press=[e.pointerType,b.hasAttribute('data-wait')];
  },{capture:true,once:true}));
  // Only Chromium can hold a real finger down. Elsewhere the spanning press is a mouse.
  const touch=page.context().browser().browserType().name()==='chromium'&&await page.context().newCDPSession(page);
  if(touch)await touch.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
  else{await page.mouse.move(x,y);await page.mouse.down()}
  assert.deepEqual(await page.evaluate(()=>window.__press),[touch?'touch':'mouse',true],'the press did not begin in the wait');
  await page.waitForSelector(selector+':not([data-wait])',{timeout:30000});
  if(touch){await touch.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await touch.detach()}
  else await page.mouse.up();
  await page.waitForTimeout(400);
  assert.deepEqual(await state(),before,'an early or saved press acted after the line');
  assert.equal(await page.locator(selector).getAttribute('aria-disabled'),null);
};
