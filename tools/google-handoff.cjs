// Fresh context only. Stop at Google's account chooser, before credentials.
// Run against the published origin because Firebase checks the referring site.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM});
 try{
  const ctx=await browser.newContext({serviceWorkers:'block',isMobile:true,hasTouch:true,viewport:{width:390,height:844}});
  const page=await ctx.newPage();
  let handler;
  ctx.on('request',request=>{
    const url=new URL(request.url());
    if(url.pathname==='/__/auth/handler')handler=url;
  });
  await ctx.route('https://accounts.google.com/**',route=>route.abort());
  await page.goto('https://eddyarriaga00.github.io/pocket-realms/play.html?nodive');
  await page.tap('#start.ready #pocketLogin');
  await page.waitForSelector('#pocketAccount .github:enabled');
  const requested=ctx.waitForEvent('request',{predicate:req=>req.isNavigationRequest()&&new URL(req.url()).hostname==='accounts.google.com'});
  await page.tap('#pocketAccount .main');
  const oauth=new URL((await requested).url());
  assert.equal(handler.origin,'https://pocket-realms-467fc.firebaseapp.com');
  assert.equal(handler.searchParams.get('providerId'),'google.com');
  assert.equal(handler.searchParams.get('authType'),'signInViaPopup');
  assert.equal(oauth.searchParams.get('redirect_uri'),handler.origin+'/__/auth/handler');
  console.log('Google authorization handoff and Firebase callback passed. Stopped before account selection.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e.message);process.exitCode=1});
