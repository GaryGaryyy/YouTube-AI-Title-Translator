// Opt-in test. Isolated installed Chrome, up to 12 real on-device language packs.
const {chromium}=require('playwright');
const path=require('node:path');
const fs=require('node:fs');
const assert=require('node:assert/strict');
(async()=>{
 const dir='output/playwright/acceptance';
 fs.mkdirSync(dir,{recursive:true});
 const ctx=await chromium.launchPersistentContext('',{channel:'chrome',headless:true,locale:'zh-CN',ignoreDefaultArgs:['--disable-extensions','--disable-component-update','--disable-background-networking'],args:['--enable-unsafe-extension-debugging']});
 try{
  const session=await ctx.browser().newBrowserCDPSession();
  const {id}=await session.send('Extensions.loadUnpacked',{path:path.resolve(process.argv[2]||'dist')});
  const url='chrome-extension://'+id+'/welcome.html';
  const worker=ctx.serviceWorkers()[0]||await ctx.waitForEvent('serviceworker');
  assert.equal(await worker.evaluate(()=>globalThis.TRANSLATOR_SERVICE),'');
  const pg=ctx.pages().find(t=>t.url()===url)||await ctx.waitForEvent('page',{predicate:t=>t.url()===url});
  await pg.selectOption('#uiLanguageSelect','zh-Hans');
  const langs=await pg.locator('#targetLanguage option').evaluateAll(items=>items.map(i=>i.value));
  assert.equal(langs.length,12);
  const results=[];
  for(const code of langs){
   await pg.selectOption('#targetLanguage',code);
   await pg.waitForFunction(()=>!document.querySelector('#tryLocalStatus').textContent.includes('检查此示例'));
   const btn=pg.locator('#tryLocalBtn');
   if(await btn.isVisible()){
     await btn.click();
     await pg.waitForFunction(()=>!document.querySelector('#tryLocalBtn').disabled,null,{timeout:130000});
   }
   const row=await pg.evaluate(code=>({code,kind:document.querySelector('#previewBadge').dataset.state,status:document.querySelector('#tryLocalStatus').textContent,result:document.querySelector('#tryLocalOutput').textContent}),code);
   results.push(row);console.log(row);
   fs.writeFileSync(dir+'/language-pairs.json',JSON.stringify(results,null,2));
  }
 }finally{await ctx.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
