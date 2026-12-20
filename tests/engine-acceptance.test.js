const {test} = require('node:test');
const assert = require('node:assert/strict');
const {webcrypto} = require('node:crypto');
const vm = require('node:vm');
const {createRuntime, aiSettings, title, settle} = require('./runtime-harness');
const {SUPPORTED_UI_LANGUAGES} = require('../shared');

function mockedProvider(session = {}, initial = aiSettings()) {
    let status = 401;
    const requests = [];
    const worker = createRuntime('background.js', {
        stored: initial,
        chromeOverrides(chrome) {
            chrome.storage.session = {
                async get(key) { return {[key]: session[key]}; },
                async set(values) { Object.assign(session, structuredClone(values)); },
                async remove(key) { delete session[key]; }
            };
        },
        extra: {
            crypto: webcrypto, TextEncoder, AbortSignal,
            async fetch(url) {
                requests.push(url);
                if (status === 200) return {ok: true, status, json: async () => ({choices: [{message: {content: JSON.stringify({items: [{i: 0, translatedTitle:'Texto traducido', tag:'科技'}]})}}]})};
                return {ok: false, status, headers: {get: () => null}, json: async () => ({error: 'synthetic provider error'})};
            }
        }
    });
    return {...worker, requests, respondWith(value) { status = value; }};
}

test('authentication breaker survives a worker restart and successful explicit validation recovers the saved credentials', async () => {
    const session = {};
    let worker = mockedProvider(session);
    const request = text => worker.send({type:'translateBatch', items:[text]});
    assert.equal((await request('First')).error.type, 'auth');
    assert.equal((await request('Second')).error.detail.blocked, true);
    assert.equal(worker.requests.length, 2);
    assert.equal(session.aiAuthFailureState.failures, 2);
    worker = mockedProvider(session, worker.data);
    assert.equal((await request('After restart')).error.detail.blocked, true);
    assert.equal(worker.requests.length, 0);
    worker.respondWith(200);
    const reply = await worker.send({type:'testTranslation',text:'Manual verification',config:{...worker.data.providerConfigs.custom,targetLanguage:'es'}});
    assert.equal(reply.ok, true);
    assert.equal(session.aiAuthFailureState.failures, 0);
    assert.equal((await request('After recovery')).ok, true);
    assert.equal(worker.requests.length, 2);
});

test('authentication stop banner text is localized for every supported UI language', () => {
    const page = createRuntime('content.js');
    for (const code of SUPPORTED_UI_LANGUAGES) {
        const text = page.api.CONTENT_TEXT[code].authBlocked;
        assert.equal(typeof text, 'string', `Missing authBlocked copy for ${code}`);
        assert.ok(text.trim() && text !== 'authBlocked', code);
    }
});

test('a hidden title with a layout box does not trigger AI or increase displayed translations', async () => {
    const page = createRuntime('content.js', {
        stored: aiSettings('zh-Hans'),
        extra: {window:{innerHeight:800,innerWidth:800,addEventListener(){},getComputedStyle(element){return {visibility:'visible',display:'block',opacity:element.style.opacity || '1'};}}}
    });
    const item = title('The hidden world of technology');
    item.parent.style.opacity = '0';
    item.el.checkVisibility = () => false;
    // A layout box can intersect the viewport despite an invisible ancestor.
    item.el.getBoundingClientRect = () => ({width:200,height:24,top:0,bottom:24,left:0,right:200});
    page.titles.push(item.el);
    assert.equal(vm.runInContext('isActuallyVisible',page.context)(item.el), false);
    await page.api.process();
    await settle();
    assert.equal(page.messages.filter(message => message.type === 'translateBatch').length, 0);
    assert.equal(page.messages.filter(message => message.type === 'recordDisplay').length, 0);
});

test('a newly discovered card waiting on another card’s cooldown gets its first request and one automatic retry', async () => {
    let now = Date.now();
    const page = createRuntime('content.js', {
        stored: aiSettings('zh-Hans'),
        extra: {Date:class extends Date {static now(){return now;}}}
    });
    const original = page.chrome.runtime.sendMessage;
    const requests = [];
    page.chrome.runtime.sendMessage = (message, callback) => {
        if (message.type !== 'translateBatch') return original(message, callback);
        requests.push([...message.items]);
        return Promise.resolve({results:message.items.map(() => null),error:{type:'quota',detail:{status:429,retryAfterMs:5000}}});
    };
    const first = title('First title about music');
    const waiting = title('Second title about science');
    page.titles.push(first.el);
    await page.api.process(); await settle();
    assert.deepEqual(requests, [[first.el.textContent]]);
    page.titles.push(waiting.el);
    await page.api.process(); await settle();
    assert.equal(requests.length,1);
    now += 5001;
    await page.api.process(); await settle();
    assert.deepEqual(requests, [[first.el.textContent],[first.el.textContent,waiting.el.textContent]]);
    now += 5001;
    await page.api.process(); await settle();
    assert.deepEqual(requests, [[first.el.textContent],[first.el.textContent,waiting.el.textContent],[waiting.el.textContent]]);
    now += 5001;
    await page.api.process(); await settle();
    assert.equal(requests.length,3);
    assert.equal(first.parent.children[0].dataset.garyState,'error');
    assert.equal(waiting.parent.children[0].dataset.garyState,'error');
});

test('a visible translation placeholder can be translated when it pushes the original title beyond the visible area', async () => {
    const page = createRuntime('content.js', {stored: aiSettings('zh-Hans')});
    const item = title('A visible title about a narrow card');
    item.el.getBoundingClientRect = () => item.parent.children.some(child => child.className === 'gary-cn-box')
        ? {width:120,height:20,top:850,bottom:870,left:0,right:120}
        : {width:120,height:20,top:10,bottom:30,left:0,right:120};
    page.titles.push(item.el);
    await page.api.process(); await settle();
    assert.equal(page.messages.filter(message => message.type === 'translateBatch').length,1);
    assert.equal(page.messages.filter(message => message.type === 'recordDisplay').length,1);
});
