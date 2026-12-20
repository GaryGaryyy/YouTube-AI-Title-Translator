const { chromium } = require('playwright');
const assert=require('node:assert/strict'), fs=require('node:fs');
// Use a disposable unpacked copy. Never test against the production D1 instance.
const path=require('node:path'), os=require('node:os'), crypto=require('node:crypto');
const {spawn,execFileSync}=require('node:child_process');
const base=fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(),'yt830-')));
const dir=path.join(base,'extension'), server='http://127.0.0.1:8788';
const database=path.join(base,'data');
const testId=crypto.createHash('sha256').update(dir).digest('hex').slice(0,32).replace(/./g,x=>String.fromCharCode(97+parseInt(x,16)));
const wrangler=path.resolve('backend/node_modules/.bin/wrangler');
const options={cwd:path.resolve('backend'),env:{...process.env,WRANGLER_SEND_METRICS:'false',WRANGLER_HIDE_BANNER:'true'}};
let service;
async function start(){
    fs.cpSync('dist',dir,{recursive:true});
    fs.writeFileSync(path.join(dir,'service-config.js'),'globalThis.TRANSLATOR_SERVICE = '+JSON.stringify(server)+';');
    execFileSync(wrangler,['d1','migrations','apply','DB','--local','--persist-to',database],options);
    service=spawn(wrangler,['dev','--local','--persist-to',database,'--ip','127.0.0.1','--port','8788',
       '--var','DASHBOARD_SECRET:localtest830','--var','ALLOWED_METRICS_ORIGINS:chrome-extension://'+testId],
       {...options,stdio:['ignore','ignore','inherit']});
    for(let i=0;i<80;i++){
        if(service.exitCode!==null) throw Error('Local Worker exited');
        await new Promise(r=>setTimeout(r,150));
        if(await fetch(server+'/dashboard').then(r=>r.ok,()=>false)) return;
    }
    throw Error('Local Worker did not start');
}
fs.mkdirSync('output/playwright',{recursive:true});
const capture=(p,name)=>p.screenshot({path:'output/playwright/'+name+'.png',fullPage:true});
(async()=>{
await start();
const ctx=await chromium.launchPersistentContext('',{headless:true,channel:'chromium',locale:'zh-CN',args:['--disable-extensions-except='+dir,'--load-extension='+dir]});
ctx.setDefaultTimeout(4500);
const errors=[],posts=[];
ctx.on('page',p=>{p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')console.log('console',m.text().slice(0,168))})});
ctx.on('request',r=>{if(r.method()==='POST'&&r.url().startsWith(server))posts.push([r.url().slice(server.length),r.postDataJSON()])});
try{
const worker=ctx.serviceWorkers()[0]||await ctx.waitForEvent('serviceworker');
const origin=worker.url().split('/background')[0];console.log(origin);
assert.equal(origin,'chrome-extension://'+testId);
assert.equal(await worker.evaluate(()=>globalThis.TRANSLATOR_SERVICE),server);
const page=await ctx.newPage();
await page.goto(origin+'/welcome.html');
await page.locator('#sharingConsent button').first().waitFor();
await page.selectOption('#uiLanguageSelect','zh-Hans');
await page.setViewportSize({width:1040,height:1520});
assert.deepEqual(await page.locator('#sharingConsent button').allTextContents(),['暂不开启','允许']);
assert.equal(await page.locator('#sharingConsent p').count(),1);
assert.equal(await page.locator('#sharingConsent .allow-sharing').evaluate(e=>getComputedStyle(e).backgroundColor),'rgb(11, 87, 208)');
await capture(page,'welcome');
await page.locator('#sharingConsent button').first().click();
assert.equal(posts.length,0);
await page.reload();
await page.locator('#sharingConsent .allow-sharing').click();
await page.locator('#sharingConsent[data-confirmed]').waitFor();
assert.equal(await page.locator('#sharingConsent button').count(),0);
assert.match(await page.innerText('#sharingConsent'),/更多设置/);
assert.equal(posts.length,0);
await page.goto(origin+'/popup.html');
await page.locator('#advancedSettings summary').click();
await page.locator('#sharingConsent button').click();
await page.waitForFunction(async()=> (await chrome.storage.local.get('sharingEnabled')).sharingEnabled===false);
assert.equal(posts.length,0);
await worker.evaluate(()=>chrome.storage.local.set({uiLanguage:'zh-Hans',usageStats:{displayCount:50,displayDays:3,successCount:20}}));
await page.setViewportSize({width:390,height:605});
await page.goto(origin+'/popup.html');
await page.locator('#reviewPrompt').waitFor();
await page.waitForFunction(async()=> (await chrome.storage.local.get('usageStats')).usageStats.reviewPromptDismissed===true);
await capture(page,'popup-review');
await page.reload(); await page.locator('#modeLocal:enabled').waitFor();
assert.equal(await page.locator('#reviewPrompt').isVisible(),false);
await page.locator('#advancedSettings summary').first().click();
await page.locator('#sharingConsent button').click();
await page.waitForFunction(async()=> (await chrome.storage.local.get('sharingEnabled')).sharingEnabled===true);
await worker.evaluate(async()=>{const {reportQueue:q}=await chrome.storage.local.get('reportQueue');q.since-=8*86400000;q.counts={aiOk:11,localOk:8,localFail:2,other:2,verifyStart:1,verifyOk:1};await chrome.storage.local.set({reportQueue:q})});
const sent=ctx.waitForEvent('response',r=>r.url()===server+'/api/metrics'&&r.request().method()==='POST');
await page.evaluate(()=>chrome.runtime.sendMessage({type:'recordLocalMetric',ok:true}));
assert.equal((await sent).status(),204);console.log('consent and metrics ok');
await page.locator('#sharingConsent button').click();
await page.waitForFunction(async()=> (await chrome.storage.local.get('reportQueue')).reportQueue===null);
const link=await page.locator('#feedbackLink').getAttribute('href');
await page.goto(link);
await page.setViewportSize({width:820,height:930});
await page.locator('input[value=layout]').check();
assert.equal(await page.isChecked('#includeDiagnostics'),false);
await page.check('#includeDiagnostics');
await page.locator('#diagnosticsValues dd').first().waitFor();
await page.fill('#message','希望可以继续优化小屏幕上的标题排版。');
await capture(page,'feedback');
await page.click('#send'); await page.locator('#done').waitFor();
assert.equal(posts.at(-1)[1].diagnostics.success,21);
await page.goto(server+'/uninstall');
await page.setViewportSize({width:375,height:800});
await page.locator('#skip').waitFor();
assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
await capture(page,'uninstall-mobile');
await page.setViewportSize({width:820,height:930});
await capture(page,'uninstall');
const before=posts.length;
await page.click('#skip');
assert.equal(posts.length,before);
await page.reload(); await page.check('[value=privacy]');await page.click('#send');await page.locator('#done').waitFor();
assert.deepEqual(posts.at(-1)[1],{reason:'privacy'});
await page.goto(server+'/feedback');await page.check('[value=idea]');
assert.equal(await page.isVisible('#diagnostics'),false);
await page.click('#send');await page.locator('#done').waitFor();
assert.deepEqual(posts.at(-1)[1],{category:'idea'});
console.log('forms ok');
await page.setViewportSize({width:1440,height:960});
await page.goto(server+'/dashboard');await page.fill('#secret','localtest830');await page.press('#secret','Enter');
await page.waitForFunction(()=>Number(document.querySelector('#kpi-reports').textContent)>0);
await page.locator('#feedback-list select').first().waitFor();
const patch=page.waitForResponse(r=>r.request().method()==='PATCH');
await page.locator('#feedback-list select').first().selectOption('reviewing');assert.equal((await patch).status(),204);
await capture(page,'dashboard');
await page.selectOption('#version','8.3.0');
await page.waitForFunction(()=>Number(document.querySelector('#kpi-feedback').textContent)===1);
assert.equal(await page.locator('#kpi-uninstall').innerText(),'1');
const download=page.waitForEvent('download');await page.click('#export');assert.match((await download).suggestedFilename(),/metrics.+csv/);
await page.click('#logout');await page.locator('#login-view').waitFor();
console.log('dashboard ok',posts.map(p=>p[0]));
// All YouTube documents and provider calls are synthetic, including the API credential.
await ctx.route('https://www.youtube.com/**',route=>route.fulfill({contentType:'text/html',body:
    '<html><body><h3><a id="video-title" href="/watch?v=sample">The history of electric guitars</a></h3></body></html>'}));
await worker.evaluate(async()=>{
    const actual=globalThis.fetch;
    globalThis.fetch=async(url,...args)=>String(url).startsWith('https://provider.invalid/')
        ? Response.json({choices:[{message:{content:JSON.stringify({items:[{i:0,translatedTitle:'电吉他的历史',tag:'音乐'}]})}}]})
        : actual(url,...args);
    await chrome.storage.local.set({translationMode:'ai',targetLanguage:'zh-Hans',selectedProvider:'custom',
        providerConfigs:{custom:{apiKey:'fixture',apiUrl:'https://provider.invalid/v1/chat/completions',model:'test'}}});
});
await page.goto('https://www.youtube.com/');
await page.locator('.gary-cn-box[data-gary-state=done]').waitFor();
assert.match(await page.locator('.gary-cn-box').innerText(),/电吉他的历史/);
await page.waitForFunction(()=>document.querySelectorAll('.gary-cn-box').length===1);
const popup=await ctx.newPage();
await popup.goto(origin+'/popup.html');
await popup.locator('#modeLocal:enabled').click();
await popup.waitForFunction(async()=> (await chrome.storage.local.get('translationMode')).translationMode==='local');
await popup.click('#modeAi');
assert.equal(await worker.evaluate(async()=> (await chrome.storage.local.get('translationMode')).translationMode),'local');
await popup.click('#advancedSettings summary');
popup.once('dialog',dialog=>dialog.accept());
await popup.click('#deleteKeysBtn');
await popup.waitForFunction(async()=> !(await chrome.storage.local.get('providerConfigs')).providerConfigs.custom?.apiKey);
console.log('YouTube fixture, immediate local mode, AI draft and key removal ok');
await popup.setViewportSize({width:390,height:605});
await popup.selectOption('#uiLanguageSelect','ar');
await popup.waitForFunction(()=>document.documentElement.dir==='rtl');
await popup.goto(origin+'/backend/public/feedback.html');
await popup.locator('#form').waitFor();
assert.equal(await popup.evaluate(()=>document.documentElement.dir),'rtl');
assert.ok(await popup.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
await capture(popup,'feedback-rtl');
assert.deepEqual(errors,[]);
}finally{console.log('errors',errors);await ctx.close()}
})().catch(e=>{console.error(e);process.exitCode=1}).finally(async()=>{
    if(service && service.exitCode===null) {
        const stopped=new Promise(resolve=>service.once('exit',resolve));
        service.kill();
        await stopped;
    }
    fs.rmSync(base,{recursive:true,force:true});
});
