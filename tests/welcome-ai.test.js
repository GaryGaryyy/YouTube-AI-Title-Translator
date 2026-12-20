const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const { Element, source, plain, createRuntime } = require('./runtime-harness');
const { WELCOME_TEXT } = require('../welcome-locales.js');
const POPUP_TEXT = require('../popup-locales.js');
const { PRESETS } = require('../shared.js');

const nextTurn = () => new Promise(resolve => setImmediate(resolve));
const deferred = () => {
    let resolve;
    const promise = new Promise(r => { resolve = r; });
    return { promise, resolve };
};

// Use the IDs and actual script order of the welcome document. The small DOM
// adapter models native select options and click dispatch without a browser dependency.
function makeDocument() {
    const doc = { documentElement:{}, activeElement:null, ids:{} };
    class WelcomeElement extends Element {
        constructor(tag) { super(tag); this._value = ''; this.hidden = false; this.disabled = false; }
        get textContent() { return this._text; }
        set textContent(value) { this._text = String(value); this.children = []; }
        get value() { return this._value; }
        set value(value) { this._value = value; }
        appendChild(child) {
            super.appendChild(child);
            if (this.tagName === 'SELECT' && this.children.length === 1) this.value = child.value;
        }
        replaceChildren(...children) {
            this.children = [];
            this.value = '';
            children.forEach(child => this.appendChild(child));
        }
        get selectedOptions() { return this.children.filter(child => child.value === this.value); }
        toggleAttribute(name, value) {
            if (value) this.setAttribute(name, '');
            else this.removeAttribute(name);
        }
        focus() { doc.activeElement = this; }
        click() { if (!this.disabled) this.pendingClick = this.fire('click'); }
    }
    const Option = function(text, value) {
        const element = new WelcomeElement('option');
        element.textContent = text;
        element.value = value;
        return element;
    };
    const html = source('welcome.html');
    for (const [, tag, attrs, id] of html.matchAll(/<([\w-]+)([^<>]*\sid="([^"]+)"[^<>]*)>/g)) {
        const el = doc.ids[id] = new WelcomeElement(tag);
        el.hidden = /\shidden(?:\s|$)/.test(attrs);
        el.disabled = /\sdisabled(?:\s|$)/.test(attrs);
    }
    const vendor = doc.ids.vendor;
    const vendorHtml = html.match(/<select id="vendor">([\s\S]*?)<\/select>/)[1];
    for (const [, value, label] of vendorHtml.matchAll(/<option[^>]*value="([^"]+)">([^<]*)<\/option>/g)) {
        vendor.appendChild(new Option(label, value));
    }
    const launchNotes = new WelcomeElement('div');
    launchNotes.appendChild(doc.ids.localNote);
    launchNotes.appendChild(doc.ids.localUnsupported);
    doc.getElementById = id => doc.ids[id];
    doc.createElement = tag => new WelcomeElement(tag);
    return { doc, Option };
}

async function welcome({ stored = {}, translator, detector, testReply, permission = true, storageSet } = {}) {
    const { doc, Option } = makeDocument();
    const data = { uiLanguage:'en', targetLanguage:'zh-Hans', ...structuredClone(stored) };
    const calls = [], writes = [], permissions = [], reads = [];
    const chrome = {
        i18n: { getUILanguage: () => 'en' },
        runtime: { id: 'test-extension', async sendMessage(message) {
            calls.push(plain(message));
            if (message.type === 'testTranslation') return testReply?.(message) ?? {ok:true,result:{translatedTitle:'示例实时译文'}};
            return { ok:true };
        } },
        permissions: { async request(options) {
            permissions.push(plain(options));
            return typeof permission === 'function' ? permission(options) : permission;
        } },
        storage: { local: {
            get(keys, callback) {
                reads.push([...keys]);
                const result = Object.fromEntries(keys.filter(key => Object.hasOwn(data, key)).map(key => [key, data[key]]));
                if (callback) callback(result);
                else return Promise.resolve(result);
            },
            set(values, callback) {
                writes.push(plain(values));
                if (storageSet) return storageSet(values, callback, data);
                Object.assign(data, plain(values));
                if (callback) callback();
                else return Promise.resolve();
            }
        } }
    };
    const context = vm.createContext({ Option, URL, Date, console, setTimeout, clearTimeout });
    for (const file of ['welcome-locales.js', 'shared.js', 'popup-locales.js', 'welcome-ai.js', 'welcome.js']) {
        vm.runInContext(source(file), context, { filename:file });
    }
    await context.initWelcome(doc, chrome, WELCOME_TEXT, !!(translator && detector), translator, detector);
    await nextTurn();
    const change = async (id,value) => { doc.ids[id].value = value; await doc.ids[id].fire('change'); };
    const input = async (id,value) => { doc.ids[id].value = value; await doc.ids[id].fire('input'); };
    const click = id => doc.ids[id].fire('click');
    const tests = () => calls.filter(call => call.type === 'testTranslation');
    return { ui:doc.ids, doc, data, calls, writes, permissions, reads, change, input, click, tests };
}

const oldSettings = {
    selectedProvider:'anthropic', translationMode:'ai',
    customApiKey:'fixture-prior-key', customApiUrl:'https://api.anthropic.com/v1/messages', customModel:'claude-haiku-5-5',
    providerConfigs:{anthropic:{apiKey:'fixture-prior-key',apiUrl:'https://api.anthropic.com/v1/messages',model:'claude-haiku-5-5',testedAt:5}},
    retiredProviderConfigs:{google:{apiKey:'fixture-retired-key',model:'test'}}
};
const custom = async (w, {url='https://qa.invalid/v1/chat/completions',model='fixture-model',key='fixture-key'}={}) => {
    await w.change('vendor','custom');
    await w.input('manualModel',model);
    await w.input('endpoint',url);
    await w.input('quickKey',key);
};
const expectError = (w, key, invalidField) => {
    assert.equal(w.ui.aiStatus.textContent,POPUP_TEXT.en[key]);
    assert.equal(w.ui.aiStatus.hasAttribute('data-error'),true);
    if (invalidField) {
        assert.equal(w.ui[invalidField].getAttribute('aria-invalid'),'true');
        assert.equal(w.doc.activeElement,w.ui[invalidField]);
    }
};

test('welcome AI form does not hydrate saved keys and custom model/endpoint examples are placeholders', async () => {
    const w = await welcome({stored:oldSettings});
    assert.equal(w.ui.quickKey.value,'');
    assert.equal(w.ui.vendor.value,'openai');
    assert.deepEqual(w.ui.models.children.map(o=>o.value),PRESETS.openai.models.map(m=>m.id));
    assert.equal(w.ui.modelField.hidden,true);
    assert.deepEqual(w.writes,[]);
    await w.click('saveAi');
    expectError(w,'keyRequired','quickKey');
    await w.change('vendor','custom');
    assert.equal(w.ui.presetField.hidden,true);
    assert.equal(w.ui.modelField.hidden,false);
    assert.equal(w.ui.urlField.hidden,false);
    assert.equal(w.ui.manualModel.value,'');
    assert.equal(w.ui.endpoint.value,'');
    assert.match(w.ui.manualModel.placeholder,/qwen3\.8/);
    assert.match(source('welcome.html'), /<input[^>]+id="endpoint"[^>]+placeholder="http:\/\/localhost:11434\/v1\/chat\/completions"/);
    await w.click('saveAi');
    expectError(w,'modelRequired','manualModel');
    await w.input('manualModel','fixture');
    await w.click('saveAi');
    expectError(w,'endpointInvalid','endpoint');
    await w.input('endpoint','https://qa.invalid/v1');
    await w.click('saveAi');
    expectError(w,'keyRequired','quickKey');
    assert.deepEqual(w.tests(),[]);
    assert.deepEqual(w.permissions,[]);
    assert.deepEqual(w.writes,[]);
});

test('welcome custom endpoints enforce HTTPS or loopback HTTP and reject URL credentials before testing', async () => {
    const w = await welcome();
    for (const url of ['http://qa.invalid/v1', 'https://name:pass@qa.invalid/v1', 'ftp://qa.invalid/v1']) {
        await custom(w,{url});
        await w.click('saveAi');
        expectError(w,'endpointHttps','endpoint');
    }
    assert.deepEqual(w.tests(),[]);
    assert.deepEqual(w.permissions,[]);
    for (const [url,origin] of [
        ['https://qa.invalid:9443/v1','https://qa.invalid/*'],
        ['http://localhost:11434/v1','http://localhost/*'],
        ['http://127.0.0.1:11434/v1','http://127.0.0.1/*'],
        ['http://[::1]:11434/v1','http://[::1]/*']
    ]) {
        await custom(w,{url});
        await w.click('saveAi');
        assert.deepEqual(w.permissions.at(-1),{origins:[origin]});
        assert.equal(w.tests().at(-1).config.apiUrl,url);
        assert.equal(w.data.providerConfigs.custom.apiUrl,url);
    }
    await w.input('quickKey','draft-fixture');
    await w.input('endpoint','https://different.invalid/v1');
    assert.equal(w.ui.quickKey.value,'');
    await w.input('quickKey','draft-fixture');
    await w.change('vendor','anthropic');
    assert.equal(w.ui.quickKey.value,'');
});

test('welcome denied or rejected custom permission never sends a test or changes old settings', async () => {
    for (const permission of [false, () => Promise.reject(Error('denied'))]) {
        const w = await welcome({stored:oldSettings,permission});
        const before = structuredClone(w.data);
        await custom(w);
        await w.click('saveAi');
        expectError(w,'permissionDenied');
        assert.deepEqual(w.permissions,[{origins:['https://qa.invalid/*']}]);
        assert.deepEqual(w.tests(),[]);
        assert.deepEqual(w.data,before);
        assert.deepEqual(w.writes,[]);
        assert.equal(w.ui.saveAi.disabled,false);
    }
});

test('welcome actual AI test message reaches the background worker and only a valid result is saved', async () => {
    const requests = [];
    let providerFails = true;
    const worker = createRuntime('background.js',{extra:{AbortSignal,fetch:async (url,options) => {
        requests.push({url, headers:plain(options.headers), body:JSON.parse(options.body)});
        return providerFails ? {ok:false,status:401,json:async()=>({error:{message:'invalid key'}})}
            : {ok:true,json:async()=>({choices:[{message:{content:JSON.stringify({items:[{i:0,tag:'科技',translatedTitle:'后台解析的真实测试译文'}]})}}]})};
    }}});
    const w = await welcome({stored:oldSettings,testReply:msg=>worker.send(msg)});
    const before = structuredClone(w.data);
    await w.change('vendor','deepseek');
    await w.input('quickKey','fixture-invalid');
    await w.click('saveAi');
    expectError(w,'testFailAuth');
    assert.deepEqual(w.data,before);
    assert.deepEqual(w.writes,[]);
    assert.deepEqual(w.tests()[0],{type:'testTranslation',text:'How global creators explain AI tools',config:{
        apiUrl:PRESETS.deepseek.url,apiKey:'fixture-invalid',model:PRESETS.deepseek.models[0].id,targetLanguage:'zh-Hans'}});
    assert.equal(requests[0].url,PRESETS.deepseek.url);
    assert.equal(requests[0].headers.Authorization,'Bearer fixture-invalid');
    assert.match(JSON.stringify(requests[0].body),/How global creators explain AI tools/);
    assert.match(JSON.stringify(requests[0].body),/Simplified Chinese/);
    providerFails=false;
    await w.input('quickKey','fixture-valid');
    await w.click('saveAi');
    assert.equal(w.ui.aiStatus.textContent,POPUP_TEXT.en.verifiedSaved);
    assert.equal(w.data.translationMode,'ai');
    assert.equal(w.data.selectedProvider,'deepseek');
    assert.equal(w.data.customApiKey,'fixture-valid');
    assert.equal(w.data.providerConfigs.deepseek.apiKey,'fixture-valid');
    assert.ok(w.data.providerConfigs.deepseek.testedAt > 0);
    assert.deepEqual(w.data.providerConfigs.anthropic,oldSettings.providerConfigs.anthropic);
    assert.deepEqual(w.data.retiredProviderConfigs,oldSettings.retiredProviderConfigs);
    assert.equal(w.ui.quickKey.value,'');
    assert.equal(w.ui.exampleTranslated.textContent,'后台解析的真实测试译文');
    assert.equal(w.ui.previewBadge.dataset.state,'live');
    assert.equal(w.ui.afterCard.dataset.live,'ready');
    assert.equal(w.ui.localTrialRow.hidden,true);
    assert.equal(requests[1].headers.Authorization,'Bearer fixture-valid');
});

test('welcome AI pending verification locks mutable controls and merges latest provider changes at completion', async () => {
    const pending = deferred();
    const w = await welcome({stored:oldSettings,testReply:()=>pending.promise});
    await custom(w);
    const saving = w.click('saveAi');
    await nextTurn();
    for (const id of ['vendor','models','manualModel','endpoint','quickKey','saveAi','useLocal','targetLanguage','uiLanguageSelect']) {
        assert.equal(w.ui[id].disabled,true,id);
    }
    assert.deepEqual(w.writes,[]);
    w.data.providerConfigs.deepseek={apiKey:'fixture-concurrent',model:'other',apiUrl:PRESETS.deepseek.url};
    pending.resolve({ok:true,result:{translatedTitle:'测试成功'}});
    await saving;
    assert.equal(w.data.providerConfigs.deepseek.apiKey,'fixture-concurrent');
    assert.equal(w.data.providerConfigs.custom.apiKey,'fixture-key');
    assert.equal(w.data.providerConfigs.anthropic.apiKey,'fixture-prior-key');
    assert.equal(w.ui.saveAi.disabled,false);
    assert.equal(w.ui.targetLanguage.disabled,false);
});

test('welcome empty, identical or failed AI replies never overwrite current provider settings', async () => {
    for (const reply of [
        {ok:true,result:{translatedTitle:' '}},
        {ok:true,result:{translatedTitle:'How global creators explain AI tools'}},
        {ok:false,error:{type:'quota'}},
        {ok:false,error:{type:'model'}},
        {ok:false,error:{type:'network'}}
    ]) {
        const w = await welcome({stored:oldSettings,testReply:()=>reply});
        const before=structuredClone(w.data);
        await w.input('quickKey','fixture-key');
        await w.click('saveAi');
        assert.equal(w.ui.aiStatus.hasAttribute('data-error'),true);
        assert.deepEqual(w.data,before);
        assert.deepEqual(w.writes,[]);
        assert.notEqual(w.ui.previewBadge.dataset.state,'live');
        assert.equal(w.ui.saveAi.disabled,false);
    }
});

test('welcome verifies before saving and surfaces storage write failure without displaying uncommitted AI output', async () => {
    const w = await welcome({stored:oldSettings,storageSet:()=>Promise.reject(Error('storage failure'))});
    const before=structuredClone(w.data);
    await w.input('quickKey','fixture-key');
    await w.click('saveAi');
    assert.equal(w.tests().length,1);
    expectError(w,'saveFailed');
    assert.deepEqual(w.data,before);
    assert.notEqual(w.ui.previewBadge.dataset.state,'live');
    assert.equal(w.ui.saveAi.disabled,false);
});

test('welcome AI live example is never shown for wrong target; choosing local retains saved provider keys', async () => {
    // The unsupported-browser case has no later async probe to repair a stale render.
    const w = await welcome();
    await w.input('quickKey','fixture-key');
    await w.click('saveAi');
    assert.equal(w.ui.previewBadge.dataset.state,'live');
    await w.change('targetLanguage','ja');
    assert.equal(w.data.targetLanguage,'ja');
    assert.equal(w.ui.previewBadge.dataset.state,'example');
    assert.notEqual(w.ui.exampleTranslated.textContent,'示例实时译文');
    await w.change('targetLanguage','zh-Hans');
    assert.equal(w.ui.previewBadge.dataset.state,'live');
    assert.equal(w.ui.exampleTranslated.textContent,'示例实时译文');
    await w.click('useLocal');
    assert.equal(w.data.translationMode,'local');
    assert.equal(w.data.providerConfigs.openai.apiKey,'fixture-key');
    assert.equal(w.ui.localTrialRow.hidden,false);
    assert.notEqual(w.ui.previewBadge.dataset.state,'live');
});

test('welcome detects pack status without creating engines, title click starts both and download failure is retryable', async () => {
    const creations=[], destroyed=[];
    let fail=true;
    const translator={ availability:async()=> 'downloadable', create(options) {
        creations.push(['translator',plain(options)]);
        if (fail) return Promise.reject(Error('download failed'));
        return Promise.resolve({translate:async()=> '真实本机译文',destroy(){destroyed.push('translator');}});
    } };
    const detector={ availability:async()=> 'available', create() {
        creations.push(['detector']);
        return Promise.resolve({destroy(){destroyed.push('detector');}});
    } };
    const w = await welcome({translator,detector});
    assert.equal(creations.length,0);
    assert.equal(w.ui.packLine.hidden,false);
    assert.equal(w.ui.exampleTranslated.hidden,true);
    assert.equal(w.ui.tryLocalStatus.textContent,WELCOME_TEXT.en.tryLocalNeedsDownload);
    await w.click('packLine');
    await w.ui.tryLocalBtn.pendingClick;
    assert.deepEqual(creations,[['detector'],['translator',{sourceLanguage:'en',targetLanguage:'zh'}]]);
    assert.equal(w.ui.tryLocalStatus.textContent,WELCOME_TEXT.en.tryLocalFailed);
    assert.equal(w.ui.packLine.hidden,false);
    assert.equal(w.ui.packLine.disabled,false);
    fail=false;
    await w.click('packLine');
    await w.ui.tryLocalBtn.pendingClick;
    await nextTurn();
    assert.equal(w.ui.packLine.hidden,true);
    assert.equal(w.ui.exampleTranslated.hidden,false);
    assert.equal(w.ui.exampleTranslated.textContent,'真实本机译文');
    assert.equal(w.ui.previewBadge.dataset.state,'live');
    assert.equal(w.ui.tryLocalStatus.textContent,WELCOME_TEXT.en.tryLocalReady);
    assert.deepEqual(destroyed.sort(),['detector','detector','translator']);
});

test('welcome retries an availability failure and discards stale availability on target change', async () => {
    const outdated=deferred();
    let attempts=0;
    const translator={ availability:async options=>{
        if (++attempts===1) throw Error('probe failure');
        if (options.targetLanguage==='zh') return outdated.promise;
        return 'available';
    },create:()=>assert.fail('availability should not create translator') };
    const detector={availability:async()=> 'available',create:()=>assert.fail('availability should not create detector')};
    const w = await welcome({translator,detector});
    assert.equal(w.ui.tryLocalStatus.textContent,WELCOME_TEXT.en.tryLocalCheckFailed);
    await w.click('tryLocalBtn');
    assert.equal(w.ui.tryLocalStatus.textContent,WELCOME_TEXT.en.tryLocalChecking);
    await w.change('targetLanguage','ja');
    await nextTurn();
    assert.equal(w.ui.tryLocalStatus.textContent,WELCOME_TEXT.en.tryLocalCanTranslate);
    outdated.resolve('unavailable');
    await nextTurn();
    assert.equal(w.ui.tryLocalStatus.textContent,WELCOME_TEXT.en.tryLocalCanTranslate);
});

test('welcome AI controls have localized content for all 14 interface languages and match direction', async () => {
    const w = await welcome();
    for (const [language,popup] of Object.entries(POPUP_TEXT)) {
        await w.change('uiLanguageSelect',language);
        for (const [id,key] of Object.entries({providerLabel:'providerTitle',modelLabel:'modelVersionLabel',manualLabel:'modelIdLabel',endpointLabel:'apiEndpointLabel',saveAi:'testAndSave'})) {
            assert.equal(w.ui[id].textContent,popup[key],`${language}.${id}`);
            assert.ok(popup[key]?.trim(),`${language}.${id}`);
        }
        assert.match(w.ui.manualModel.placeholder,/qwen3\.8/,language);
        assert.ok(w.ui.tipTitle.textContent.trim(),language);
        assert.ok(w.ui.tipBody.textContent.trim(),language);
        assert.equal(w.doc.documentElement.lang,language);
        assert.equal(w.doc.documentElement.dir,language==='ar'?'rtl':'ltr');
    }
});
