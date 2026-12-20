// Run after npm run build. Use a fresh profile and intercept provider requests in the test worker.
const {chromium} = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const base = fs.mkdtempSync(path.join(os.tmpdir(), 'welcome-qa-'));
const extension = path.join(base, 'extension');
fs.cpSync('dist', extension, {recursive:true});
async function run(){
 const ctx = await chromium.launchPersistentContext(path.join(base,'profile'), {channel:'chromium',headless:true,locale:'zh-CN',args:['--disable-extensions-except='+extension,'--load-extension='+extension,'--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost','--disable-background-networking']});
 try {
  const worker=ctx.serviceWorkers()[0]||await ctx.waitForEvent('serviceworker');
  const origin=worker.url().split('/background')[0];
  assert.equal(await worker.evaluate(()=>globalThis.TRANSLATOR_SERVICE),'');
  await worker.evaluate(async()=>{
   globalThis.__calls=[]; globalThis.__outcome='auth';
   globalThis.fetch=async(url,options)=>{
    globalThis.__calls.push({url,body:JSON.parse(options.body),headers:options.headers});
    if (globalThis.__outcome==='auth') return Response.json({error:{message:'invalid_api_key'}},{status:401});
    return Response.json({choices:[{message:{content:JSON.stringify({items:[{i:0,translatedTitle:'自动化测试专用译文',tag:'科技'}]})}}]});
   };
   await chrome.storage.local.set({uiLanguage:'zh-Hans',targetLanguage:'zh-Hans',translationMode:'local',providerConfigs:{anthropic:{apiKey:'fixture-previous',model:'claude-haiku-5-5',apiUrl:'https://api.anthropic.com/v1/messages'}},retiredProviderConfigs:{google:{apiKey:'fixture-archive',model:'test'}}});
  });
  await ctx.addInitScript(()=>{
   Object.defineProperty(globalThis,'Translator',{value:undefined,configurable:true});
   Object.defineProperty(globalThis,'LanguageDetector',{value:undefined,configurable:true});
  });
  const page=await ctx.newPage(); page.setDefaultTimeout(5000);
  const errors=[]; page.on('pageerror',e=>errors.push(e.message));
  await page.goto(origin+'/welcome.html');
  await page.waitForFunction(()=>document.querySelector('#title').textContent.length>0 && document.querySelector('#saveAi').textContent.length>0);
  await page.locator('#quick summary').click();
  const clickSave=()=>page.locator('#saveAi').click();
  const status=()=>page.locator('#aiStatus').textContent();
  const calls=()=>worker.evaluate(()=>globalThis.__calls);
  const stored=()=>worker.evaluate(()=>chrome.storage.local.get(null));
  await clickSave(); assert.match(await status(),/必须填写 API Key/); assert.equal((await calls()).length,0);
  await page.selectOption('#vendor','custom');
  assert.equal(await page.inputValue('#manualModel'),''); assert.match(await page.locator('#manualModel').getAttribute('placeholder'),/qwen3.8/);
  await clickSave(); assert.match(await status(),/填写模型 ID/);
  await page.fill('#manualModel','qa-model'); await page.fill('#endpoint','http://not-local.invalid/v1/chat/completions'); await page.fill('#quickKey','fixture-key');
  await clickSave(); assert.match(await status(),/必须使用 HTTPS/); assert.equal((await calls()).length,0);
  await page.selectOption('#vendor','deepseek'); await page.fill('#quickKey','fixture-invalid'); await clickSave();
  await page.waitForFunction(()=>document.querySelector('#aiStatus').textContent.includes('Key 无效'));
  assert.equal((await stored()).translationMode,'local'); assert.equal((await stored()).providerConfigs.anthropic.apiKey,'fixture-previous');
  let req=(await calls()).at(-1); assert.equal(req.url,'https://api.deepseek.com/chat/completions'); assert.equal(req.headers.Authorization,'Bearer fixture-invalid');
  await worker.evaluate(()=>globalThis.__outcome='ok'); await page.fill('#quickKey','fixture-valid'); await clickSave();
  await page.waitForFunction(()=>document.querySelector('#aiStatus').textContent.includes('已验证并保存'));
  const after=await stored(); assert.equal(after.translationMode,'ai'); assert.equal(after.selectedProvider,'deepseek'); assert.equal(after.providerConfigs.deepseek.apiKey,'fixture-valid'); assert.equal(after.providerConfigs.anthropic.apiKey,'fixture-previous'); assert.equal(after.retiredProviderConfigs.google.apiKey,'fixture-archive');
  assert.equal(await page.inputValue('#quickKey'),''); assert.equal(await page.locator('#exampleTranslated').textContent(),'自动化测试专用译文'); assert.equal(await page.locator('#previewBadge').getAttribute('data-state'),'live');
  console.log('actual welcome -> chrome.runtime.sendMessage -> real service worker testTranslation -> mocked provider HTTP/parsing -> real Chrome storage verified');
  await page.selectOption('#targetLanguage','ja');
  const wrongTarget={badge:await page.locator('#previewBadge').getAttribute('data-state'),translation:await page.locator('#exampleTranslated').textContent(),lang:(await stored()).targetLanguage};
  console.log('AI target switch actual',JSON.stringify(wrongTarget));
  await page.locator('#useLocal').click(); await page.waitForFunction(()=>document.querySelector('#aiStatus').textContent.includes('本机翻译'));
  assert.equal((await stored()).translationMode,'local'); assert.equal((await stored()).providerConfigs.deepseek.apiKey,'fixture-valid'); assert.ok(await page.locator('#localTrialRow').isVisible());
  await page.locator('#modeComparison').evaluate(el=>el.open=true); await page.locator('#quick').evaluate(el=>el.open=true); await page.locator('#pinGuide').evaluate(el=>el.open=true);
  const langs=await page.locator('#uiLanguageSelect option').evaluateAll(options=>options.map(x=>x.value));
  assert.equal(langs.length,14);
  const layouts=[];
  for(const lang of langs){
    await page.selectOption('#uiLanguageSelect',lang); await page.selectOption('#vendor','custom');
    for(const width of [1100,390,320]){
      await page.setViewportSize({width,height:900});
      layouts.push(await page.evaluate(({lang,width})=>{
       const required=['title','subtitle','providerLabel','manualLabel','endpointLabel','tipTitle','tipBody','aiNote','saveAi','useLocal','previewBadge','compareHeading','setupTitle','pinTitle','readyTitle'];
       const missing=required.filter(id=>!document.getElementById(id).textContent.trim()||document.getElementById(id).textContent.includes('undefined'));
       const overflowing = [...document.querySelectorAll('main *')].filter(e=>e.getClientRects().length && !(e instanceof SVGElement) && e.tagName !== 'OPTION' && e.tagName !== 'SELECT' && e.tagName !== 'INPUT').map(e=>[e,e.getBoundingClientRect()]).filter(([e,r])=>r.left < -1 || r.right > innerWidth+1).map(([e])=>e.id||e.className||e.tagName);
       const badge=document.querySelector('#previewBadge');
       return {lang,width,dir:document.documentElement.dir,docWidth:document.documentElement.scrollWidth,missing,overflowing,badgeTextClipped:badge.scrollWidth>badge.clientWidth+1};
      },{lang,width}));
    }
  }
  const layoutFailures=layouts.filter(row=>row.missing.length||row.overflowing.length||row.docWidth>row.width||row.badgeTextClipped||row.dir!==(row.lang==='ar'?'rtl':'ltr'));
  console.log('layout matrix', layouts.length, JSON.stringify(layoutFailures));
  assert.deepEqual(layoutFailures,[]);
  console.log('JS page errors',errors);
  assert.equal(wrongTarget.badge,'example');
  assert.equal(wrongTarget.lang,'ja');
  assert.notEqual(wrongTarget.translation,'自动化测试专用译文');
  const count=ctx.pages().length;
  await ctx.route('https://www.youtube.com/**',r=>r.fulfill({status:200,body:'<html><body>Test page</body></html>',contentType:'text/html'}));
  await page.click('#openYouTube');
  await page.waitForURL('https://www.youtube.com/');
  assert.equal(ctx.pages().length,count);
  console.log('same tab OK');
  assert.deepEqual(errors,[]);
 } finally {await ctx.close();}
}
run().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>fs.rmSync(base,{recursive:true,force:true}));
