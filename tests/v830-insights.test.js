const {test} = require('node:test');
const assert = require('node:assert/strict');
const {createRuntime, title, aiSettings, plain, settle} = require('./runtime-harness');
const week = 604800000;
const local = {type:'recordLocalMetric',ok:true};
const display = {type:'recordDisplay',engine:'local',cached:true,latency:'medium'};
function service(stored={},request) {
    let current = Date.now();
    const posts = [], urls=[];
    const worker = createRuntime('background.js',{stored,
        chromeOverrides(c){c.runtime.setUninstallURL=url=>urls.push(url);},
        extra:{Date:class extends Date {static now(){return current;}},AbortSignal,AbortController,
            TRANSLATOR_SERVICE:'https://reports.test',
            async fetch(url,options) {
                posts.push({url,body:JSON.parse(options.body),options});
                return request ? request(options) : {ok:true};
            }}});
    return {...worker,posts,urls,advance:ms=>current+=ms,consent:enabled=>worker.send({type:'setSharing',enabled})};
}

test('weekly opt-in excludes history, stale fields, settings clicks and page activity',async()=>{
    const w=service({usageStats:{successCount:100,firstSuccessAt:1,activeDays:['yesterday']}});
    await w.send({type:'recordLocalMetric',ok:false,errorType:'translator'});
    w.advance(week);
    await w.send(display);
    assert.equal(w.posts.length,0);
    await w.consent(true);
    await w.send(local);
    await w.send({type:'recordAction',action:'showTags'});
    w.data.reportQueue.counts.url='private';
    w.advance(week-1);
    await w.send(display);
    assert.equal(w.posts.length,0);
    w.advance(1);
    await Promise.all([w.send({type:'recordAction',action:'verifyOk'}),w.send(local)]);
    assert.equal(w.posts.length,1);
    assert.deepEqual(w.posts[0].body,{version:'8.3.0',counts:{localOk:1,verifyOk:1}});
    assert.equal(w.posts[0].options.credentials,'omit');
    assert.equal(w.posts[0].options.redirect,'error');
    assert.equal(w.data.usageStats.successCount,102);
    assert.equal(w.data.usageStats.actions.showTags,1);
    assert.deepEqual(plain((await w.send({type:'getDiagnostics'})).usageStats.controls),{showTags:1});
    await w.consent(false);
    assert.equal(w.data.reportQueue,null);
    w.advance(week);
    await w.send(local);
    assert.equal(w.posts.length,1);
});
test('revocation aborts an in-flight upload and old batches expire',async()=>{
    const w=service({},opts=>new Promise((_,reject)=>opts.signal.addEventListener('abort',()=>reject(Error()))));
    await w.consent(true); await w.send(local);
    w.advance(5*week); await w.send(local);
    assert.equal(w.posts.length,0);
    w.advance(week); await w.send(local);
    assert.deepEqual(w.posts[0].body.counts,{localOk:2});
    await w.consent(false);
    assert.equal(w.posts[0].options.signal.aborted,true);
});
test('display days, review dismissal and clear counters are independent of engine successes',async()=>{
    const w=service();
    for(let i=0;i<3;i++) {
        await w.send(display); await w.send(display);
        w.advance(86400000);
    }
    assert.equal((await w.send({...display,title:'private'})).ok,false);
    assert.equal(w.data.usageStats.displayDays,3);
    assert.equal(w.data.usageStats.displayCount,6);
    assert.equal(w.data.usageStats.cacheDisplays,6);
    assert.equal(w.data.usageStats.successCount,0);
    await w.send({type:'recordAction',action:'reviewSeen'});
    await w.send({type:'clearUsage'});
    assert.equal(w.data.usageStats.reviewPromptDismissed,true);
    assert.equal(w.data.usageStats.displayCount,0);
    assert.equal(w.data.usageStats.lastDisplayDay,'');
});
test('only extension pages can submit feedback, attach exact preview or opt in',async()=>{
    const w=service(aiSettings());
    const tab={tab:{},url:'https://www.youtube.com/'};
    const page={tab:{},url:'chrome-extension://test/backend/public/feedback.html'};
    assert.equal(await w.send({type:'setSharing',enabled:true},tab),undefined);
    const submit={type:'submitFeedback',payload:{category:'layout'}};
    assert.equal(await w.send(submit,tab),undefined);
    const preview=await w.send({type:'feedbackPreview'},page);
    assert.deepEqual(plain(preview.diagnostics),{version:'8.3.0',mode:'ai',success:0,failure:0,cache:0});
    const diagnostics={...preview.diagnostics,supported:true};
    assert.equal((await w.send({...submit,payload:{category:'api',diagnostics:{...diagnostics,key:'test'}}},page)).ok,false);
    assert.equal(w.posts.length,0);
    await w.send(submit,page);
    assert.deepEqual(w.posts[0].body,{category:'layout'});
    await w.send({...submit,payload:{category:'api',diagnostics}},page);
    assert.deepEqual(w.posts[1].body,{category:'api',diagnostics});
    w.install('update');
    assert.deepEqual(w.urls,['https://reports.test/uninstall']);
    assert.equal(w.opened.length,0);
});
test('endpoint changes invalidate the old scope, including across worker restarts',async()=>{
    const w=service(aiSettings());
    const config=async worker=>(await worker.send({type:'getPageBootstrap'})).config;
    const original=await config(w);
    assert.deepEqual(JSON.parse(original.cacheScope),['custom','test']);
    w.data.providerConfigs.custom.apiUrl='https://second.test/v1';
    const changed=await config(w);
    assert.notEqual(changed.cacheScope,original.cacheScope);
    assert.doesNotMatch(JSON.stringify(changed),/second.test|test-key/);
    assert.equal((await w.send({type:'translateBatch',items:['Sample title'],cacheScope:original.cacheScope})).error.type,'cancelled');
    assert.equal(w.posts.length,0);
    assert.equal((await config(service(w.data))).cacheScope,changed.cacheScope);
});
for(const status of [401,429]) test('automatic requests stop after HTTP '+status+' without exposing the response', async()=>{
    const w=service(aiSettings(),()=>({ok:false,status,headers:{get:()=>'20'},json:async()=>({message:'secret-marker'})}));
    const send=()=>w.send({type:'translateBatch',items:['Sample title']});
    await send(); await send();
    const response=await send();
    assert.doesNotMatch(JSON.stringify(response),/secret-marker|test-key/);
    assert.equal(w.posts.length,status===401?2:1);
    if(status===401) {
        assert.equal(response.error.detail.blocked,true);
        w.data.providerConfigs.custom.apiKey='different';
    } else {
        assert.equal(response.error.detail.retryAfterMs,20000);
        w.advance(20001);
    }
    await send();
    assert.equal(w.posts.length,status===401?3:2);
});
test('offscreen AI titles wait and visible cached cards count once per page',async()=>{
    const page=createRuntime('content.js',{stored:aiSettings('zh-Hans')});
    const item=title('The world of science');
    const rect=item.el.getBoundingClientRect;
    item.el.getBoundingClientRect=()=>({width:100,height:20,top:820,bottom:840});
    page.titles.push(item.el);
    const requests=type=>page.messages.filter(m=>m.type===type);
    await page.api.process(); await settle();
    assert.equal(requests('translateBatch').length,0);
    item.el.getBoundingClientRect=rect;
    await page.api.process(); await settle();
    assert.equal(requests('translateBatch').length,1);
    assert.equal(requests('recordDisplay').length,1);
    page.titles.push(title('The world of science').el);
    const other=title('Another language video');
    page.api.cacheSet(other.el.textContent,{tag:'科技',translatedTitle:'这是译文'},'zh-Hans');
    page.titles.push(other.el);
    await page.api.process(); await settle();
    assert.equal(requests('recordDisplay').length,2);
    assert.equal(requests('recordDisplay')[1].cached,true);
    assert.doesNotMatch(JSON.stringify(requests('recordDisplay')),/science|watch|译文/);
});

test('a persistent quota error waits for a manual retry after one automatic retry',async()=>{
    let now=Date.now(), calls=0;
    const page=createRuntime('content.js',{stored:aiSettings('zh-Hans'),extra:{Date:class extends Date {static now(){return now;}}}});
    const original=page.chrome.runtime.sendMessage;
    page.chrome.runtime.sendMessage=(msg,cb)=>{
        if(msg.type!=='translateBatch') return original(msg,cb);
        calls++;
        return Promise.resolve({results:[null],error:{type:'quota',detail:{status:429,retryAfterMs:5000}}});
    };
    const item=title('A new title about technology');
    page.titles.push(item.el);
    for(let step=0;step<4;step++) {await page.api.process();await settle();now+=5001;}
    assert.equal(calls,2);
    assert.equal(item.parent.children[0].dataset.garyState,'error');
});

test('store-only service config and complete localized sharing and feedback strings',()=>{
    const vm=require('node:vm'), {source}=require('./runtime-harness');
    const config=id=>vm.runInNewContext(source('service-config.js')+';TRANSLATOR_SERVICE',{chrome:{runtime:{id}}});
    assert.equal(config('unpacked'),'');
    assert.match(config('bhajnflcikmidmdalnjhknillnkaojhk'),/^https:\/\/[a-z0-9.-]+\.workers\.dev$/);
    const forms=vm.runInNewContext(source('backend/public/forms-locales.js')+';FORM_TEXT');
    const share=require('../sharing.js');
    const {SUPPORTED_UI_LANGUAGES}=require('../shared.js');
    for (const code of SUPPORTED_UI_LANGUAGES) {
        for(const pack of [forms[code],share[code]]) {
            assert.ok(Object.values(pack).every(value=>typeof value==='string' && value.trim()),code);
        }
    }
});

test('welcome comparison is optional, before launch and uses compact illustrative translations',()=>{
    const {source}=require('./runtime-harness');
    const {WELCOME_TEXT}=require('../welcome-locales.js');
    const html=source('welcome.html');
    assert.match(html,/<details id="modeComparison">[\s\S]*id="setupTitle"[\s\S]*<details id="pinGuide">[\s\S]*id="openYouTube"/);
    assert.doesNotMatch(html,/id="compare(?:Local|Ai)(?:Meta|Note)"|id="openYouTube"[^>]*target=/);
    const zh=WELCOME_TEXT['zh-Hans'];
    assert.deepEqual([zh.compareOrig,zh.compareLocalResult,zh.compareAiTag,zh.compareAiResult],
        ['TOP 80 GREATEST GUITAR INTROS','八十大吉他前奏','音乐','史上最伟大的 80 段吉他前奏']);
    assert.match(zh.aiNote,/API Key.*验证并保存/);
});
test('feedback and uninstall use the actual extension logo, shortcut remains functional without a badge',()=>{
    const {source}=require('./runtime-harness');
    for (const name of ['feedback','uninstall']) {
        const html=source('backend/public/'+name+'.html');
        assert.match(html,/<img class="brand-mark" src="icon128.png"/);
        assert.doesNotMatch(html,/<span class="brand-mark"/);
    }
    assert.doesNotMatch(source('popup.html'),/shortcut-badge|Alt\+Shift\+T/);
    assert.equal(JSON.parse(source('manifest.json')).commands['toggle-translation'].suggested_key.default,'Alt+Shift+T');
});
