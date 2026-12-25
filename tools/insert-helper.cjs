const assert=require('node:assert/strict');
module.exports=async function watch(page,index=0,expected){
  const panel=page.locator('#storyInsert[open]');
  await panel.waitFor({timeout:9000});
  assert.equal(await panel.locator('svg,input').count(),0);
  if(await panel.locator('button').first().textContent()==='Skip')await panel.locator('button').first().tap();
  if(expected)assert.match(await panel.innerText(),expected);
  const choice=panel.locator('button').nth(index);
  assert.ok(await choice.evaluate(b=>b.getBoundingClientRect().height>=44));
  await choice.tap({timeout:5000});
};
