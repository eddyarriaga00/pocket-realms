// Run against production, or set STAGED to exercise local auth modules on the authorized origin.
const {webkit,devices}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await webkit.launch();
 try {
  for(const [domain,selector] of [['accounts.google.com','.main'],['github.com','.github']]){
   const ctx=await browser.newContext({...devices['iPhone 13'],serviceWorkers:'block'});
   try {
    if(process.env.STAGED)for(const file of ['pocket','attest']){
     await ctx.route('**/js/'+file+'.js*',r=>r.fulfill({path:'js/'+file+'.js',contentType:'text/javascript'}));
    }
    const page=await ctx.newPage();
    await page.goto('https://eddyarriaga00.github.io/pocket-realms/play.html?nodive',{waitUntil:'domcontentloaded'});
    await page.tap('#start.ready #pocketLogin');
    await page.waitForSelector('#pocketAccount .github:enabled');
    const request=ctx.waitForEvent('request',{predicate:r=>r.isNavigationRequest()&&new URL(r.url()).hostname===domain,timeout:45000});
    await page.tap('#pocketAccount '+selector);
    const url=new URL((await request).url());
    assert.equal(url.searchParams.get('redirect_uri'),'https://pocket-realms-467fc.firebaseapp.com/__/auth/handler');
    console.log(domain,'received the Pocket Realms callback');
   }finally{await ctx.close()}
  }
 }finally{await browser.close()}
})().catch(error=>{console.error(error.message);process.exitCode=1});
