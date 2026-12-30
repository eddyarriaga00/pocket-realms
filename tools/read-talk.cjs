// Wait for each real caption and stop before accepting an answer.
module.exports=async function readTalk(page){
  for(let count=0;count<30;count++){
    await page.waitForFunction(()=>{
      const panel=document.querySelector('#talk.open');
      return panel && !panel.classList.contains('readingLine') &&
        (!panel.querySelector('#talkBtns').hidden || !document.querySelector('#cineSkip').hidden);
    },null,{timeout:35000});
    if(await page.isVisible('#talkBtns'))return;
    await page.tap('#cineSkip');
  }
  throw Error('Dialogue never reached the answers');
};
