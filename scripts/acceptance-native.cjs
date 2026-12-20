// Run separately with installed Chrome. Uses a new profile, downloads a language pack and opens a public YouTube search.
const {chromium}=require('playwright'),path=require('path'),assert=require('node:assert/strict'),fs=require('fs');
const dir='output/playwright/acceptance/';
(async()=>{
 fs.mkdirSync(dir,{recursive:true});
 const ext=path.resolve(process.argv[2] || 'dist');
 const ctx=await chromium.launchPersistentContext('',{channel:'chrome',headless:true,locale:'zh-CN',ignoreDefaultArgs:['--disable-extensions','--disable-component-update','--disable-background-networking'],args:['--enable-unsafe-extension-debugging']});
 try{
  const session=await ctx.browser().newBrowserCDPSession();
  const {id}=await session.send('Extensions.loadUnpacked',{path:ext});
  console.log('Loaded local build',id);
  const origin='chrome-extension://'+id;
  const worker=ctx.serviceWorkers()[0]||await ctx.waitForEvent('serviceworker');
  assert.equal(await worker.evaluate(()=>globalThis.TRANSLATOR_SERVICE),'');
  const p=ctx.pages().find(t=>t.url()===origin+'/welcome.html')||
      await ctx.waitForEvent('page',{predicate:t=>t.url()===origin+'/welcome.html',timeout:15000});
  p.setDefaultTimeout(9000);await p.bringToFront();console.log(ctx.browser().version());
  await p.selectOption('#uiLanguageSelect','zh-Hans');await p.selectOption('#targetLanguage','zh-Hans');
  await p.waitForFunction(()=>document.querySelector('#tryLocalStatus').textContent && !document.querySelector('#tryLocalStatus').textContent.includes('检查此示例'));
  console.log('extension initial',await p.innerText('#tryLocalStatus'),await p.evaluate(async()=>[await window.Translator?.availability({sourceLanguage:'en',targetLanguage:'zh'}),await window.LanguageDetector?.availability()]));
  await p.locator('#tryLocalBtn').waitFor({state:'visible'});
  {
    await p.click('#tryLocalBtn');
    console.log('clicked',await p.innerText('#tryLocalStatus'));
    await p.waitForFunction(()=>!document.querySelector('#tryLocalBtn').disabled,null,{timeout:130000}).catch(e=>console.log('Download timeout'));
    console.log('extension result',await p.innerText('#tryLocalStatus'),await p.innerText('#tryLocalOutput'),await p.locator('#previewBadge').getAttribute('data-state'));
    await p.locator('.steps > li').first().screenshot({path:dir+'native-package.png'});
  }
  assert.equal(await p.locator('#previewBadge').getAttribute('data-state'),'live');
  const original=ctx.pages().length;
  await p.click('#openYouTube',{noWaitAfter:true});
  await p.waitForURL('https://www.youtube.com/**',{waitUntil:'commit',timeout:15000});
  assert.equal(ctx.pages().length,original);
  console.log('same tab OK');
  const res=await p.goto('https://www.youtube.com/results?search_query=how+to+play+guitar',{waitUntil:'domcontentloaded',timeout:25000});
  assert.equal(res.status(),200);
  await p.locator('.gary-cn-box:visible').first().waitFor({timeout:16000}).catch(()=>{});
  console.log('title states',await p.evaluate(()=>Array.from(document.querySelectorAll('.gary-cn-box')).map(x=>x.dataset.garyState).slice(0,12)));
  if(await p.locator('.gary-cn-box[data-gary-state="download"]:visible').count()){
   const target=p.locator('.gary-cn-box[data-gary-state="download"]:visible').first();
   console.log('prompt',await target.innerText());await target.click();
  }
  await p.locator('.gary-cn-box[data-gary-state="done"]:visible').first().waitFor({timeout:45000}).catch(()=>{});
  console.log('page counts',await p.evaluate(()=>({titles:document.querySelectorAll('a#video-title').length,translations:document.querySelectorAll('.gary-cn-box[data-gary-state=done]').length,errors:document.querySelectorAll('.gary-cn-box[data-gary-state=error]').length,banner:document.querySelector('.gary-setup-banner')?.innerText})));
  const shown=p.locator('.gary-cn-box[data-gary-state="done"]:visible').first();
  assert.ok(await shown.count());
  assert.ok(/[一-龥]/.test(await shown.locator('.gary-cn-title').innerText()));
  console.log('visible Chinese translation verified');
  const debugPage=await ctx.newPage();
  await debugPage.goto(origin+'/popup.html');
  await debugPage.waitForFunction(async()=> (await chrome.storage.local.get('usageStats')).usageStats?.localDisplays>0);
  console.log('local display recorded');
 }finally{await ctx.close()}
})().catch(e=>{console.error(e.message);process.exitCode=1})
