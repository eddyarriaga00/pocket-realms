// Walk the remaining first-view pages using the ordinary player controls.
module.exports=async function readIntro(page,{holdLast=false}={}){
  const ready='#chronicle.read .ch-next[aria-disabled="false"]';
  for(let n=0;n<6;n++){
    const next=page.locator(ready);
    await next.waitFor({timeout:60000});
    const last=await next.textContent()!=='Continue';
    if(last&&holdLast)return;
    await next.tap();
    if(last)return;
  }
  throw Error('The Chronicle did not reach its final page');
};
