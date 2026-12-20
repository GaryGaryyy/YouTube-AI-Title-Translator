const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { chromium } = require('playwright');
const { FORM_TEXT, FORM_KEYS, FORM_TRANSLATIONS } = require('node:vm').runInNewContext(
    fs.readFileSync(path.join(__dirname,'../backend/public/forms-locales.js'),'utf8') + '\n({FORM_TEXT, FORM_KEYS, FORM_TRANSLATIONS})');

// A disposable extension and a loop-free web fixture exercise the shipped forms.
// The only submission handler is in-memory and no live backend is contacted.
const root = path.resolve(__dirname, '..');
const assets = path.join(root, 'backend', 'public');
const output = path.join(root, 'output', 'playwright', 'acceptance');
const host = 'https://forms-fixture.invalid';
const languages = Object.keys(FORM_TEXT);
const sizes = [280, 375, 820];
const localeTags = { 'zh-Hans': 'zh-CN' };
const widgetFiles = ['feedback.html', 'uninstall.html', 'forms.js', 'forms-locales.js', 'forms.css', 'icon128.png'];
const publicOptions = ['no_result', 'quality', 'slow', 'layout', 'api', 'idea', 'other'];
const uninstallOptions = ['no_result', 'quality', 'slow', 'layout', 'api', 'privacy', 'alternative', 'unused', 'other'];
const sample = { version: '8.3.0', mode: 'ai', success: 123, failure: 4, cache: 567 };
const made = fs.mkdtempSync(path.join(os.tmpdir(), 'forms-acceptance-'));
const ext = fs.realpathSync(made);
const problems = [];
const requests = [];

for (const file of widgetFiles) fs.copyFileSync(path.join(assets, file), path.join(ext, file));
fs.writeFileSync(path.join(ext, 'manifest.json'), JSON.stringify({ manifest_version: 3, name: 'Isolated forms QA', version: '1.0.0', permissions: ['storage'], background: { service_worker: 'worker.js' } }));
fs.writeFileSync(path.join(ext, 'worker.js'), `chrome.runtime.onMessage.addListener((msg, sender, respond) => { if (msg.type === 'feedbackPreview') respond({ok:true,diagnostics:${JSON.stringify(sample)}}); else if (msg.type === 'submitFeedback') respond({ok:true}); });`);
fs.mkdirSync(output, { recursive: true });

async function inspect(page, lang, kind, options, pack) {
    await page.locator('#form').waitFor();
    assert.equal(await page.locator('html').getAttribute('lang'), lang);
    assert.equal(await page.locator('html').getAttribute('dir'), lang === 'ar' ? 'rtl' : 'ltr');
    const actual = await page.locator('#options label').evaluateAll(labels => labels.map(label => [label.querySelector('input').value, label.querySelector('span').textContent]));
    assert.deepEqual(actual, options.map(key => [key, pack[key]]));
    assert.equal(await page.locator('#send').isDisabled(), true);
    const noticeKey = kind === 'extension' ? 'extensionPrivacy' : kind === 'uninstall' ? 'uninstallPrivacy' : 'feedbackPrivacy';
    assert.equal(await page.locator('.notice').textContent(), pack[noticeKey]);
    for (const [key, text] of await page.locator('[data-copy]').evaluateAll(nodes => nodes.map(node => [node.dataset.copy, node.textContent]))) {
        if (kind === 'extension' && key === 'feedbackPrivacy') continue;
        assert.equal(text, pack[key], `${lang} ${kind} ${key}`);
    }
    if (kind === 'extension') {
        assert.equal(await page.isChecked('#includeDiagnostics'), false);
        await page.click('#previewButton');
        await page.locator('#diagnosticsValues dd').last().waitFor();
        assert.deepEqual(await page.locator('#diagnosticsValues dt').allTextContents(), ['version', 'mode', 'success', 'failure', 'cache', 'supported'].map(key => pack[key]));
        const values = await page.locator('#diagnosticsValues dd').allTextContents();
        assert.deepEqual(values.slice(0, 5), [sample.version, pack.ai, '123', '4', '567']);
        assert.ok([pack.yes, pack.no].includes(values[5]));
        assert.equal(await page.isChecked('#includeDiagnostics'), false);
    } else if (kind === 'feedback') {
        assert.equal(await page.locator('#diagnostics').isVisible(), false);
    }
    for (const width of sizes) {
        await page.setViewportSize({ width, height: 850 });
        const layout = await page.evaluate(() => {
            const visible = node => node.getClientRects().length > 0 && getComputedStyle(node).visibility !== 'hidden';
            const candidates = [...document.querySelectorAll('.option, .option span, .brand span, .diagnostics-checkbox span, .diagnostic-values dt, .diagnostic-values dd, .primary, .secondary, footer a, .notice, .message-meta p')].filter(visible);
            return { document: document.documentElement.scrollWidth, viewport: innerWidth, overflowing: candidates.filter(node => node.scrollWidth > node.clientWidth + 1).map(node => ({ text: node.textContent, width: node.clientWidth, content: node.scrollWidth })) };
        });
        if (layout.document > layout.viewport || layout.overflowing.length) problems.push({ lang, kind, width, ...layout });
        if (width === 375 || layout.document > layout.viewport || layout.overflowing.length) await page.screenshot({ path: path.join(output, `form-${lang}-${kind}-${width}.png`), fullPage: true });
    }
    if (kind === 'uninstall') {
        await page.click('#skip');
        assert.equal(await page.locator('#doneTitle').textContent(), pack.skipped);
        assert.equal(await page.locator('#doneText').textContent(), pack.skipText);
    }
}

(async () => {
    for (const lang of languages) {
        assert.equal(FORM_TRANSLATIONS[lang].length, FORM_KEYS.length, lang);
        assert.ok(FORM_KEYS.every(key => typeof FORM_TEXT[lang][key] === 'string' && FORM_TEXT[lang][key].trim()), lang);
    }
    const context = await chromium.launchPersistentContext('', { headless: true, channel: 'chromium', args: ['--disable-extensions-except=' + ext, '--load-extension=' + ext] });
    try {
        await context.route('https://**/*', async route => {
            const request = route.request();
            const url = new URL(request.url());
            if (url.origin !== host || request.method() !== 'GET') {
                requests.push({ origin: url.origin, method: request.method() });
                return route.abort();
            }
            const file = url.pathname.slice(1);
            if (!widgetFiles.includes(file)) return route.abort();
            return route.fulfill({ path: path.join(assets, file) });
        });
        const worker = context.serviceWorkers()[0] || await context.waitForEvent('serviceworker');
        const extensionOrigin = worker.url().split('/worker.js')[0];
        const extensionPage = await context.newPage();
        for (const lang of languages) {
            const pack = FORM_TEXT[lang];
            const web = await context.newPage();
            await web.addInitScript(value => Object.defineProperty(navigator, 'language', { configurable: true, get: () => value }), localeTags[lang] || lang);
            try {
                await web.goto(host + '/feedback.html');
                await inspect(web, lang, 'feedback', publicOptions, pack);
                await web.goto(host + '/uninstall.html');
                await inspect(web, lang, 'uninstall', uninstallOptions, pack);
                await worker.evaluate(value => chrome.storage.local.set({ uiLanguage: value }), lang);
                await extensionPage.goto(extensionOrigin + '/feedback.html');
                await inspect(extensionPage, lang, 'extension', publicOptions, pack);
                process.stdout.write(`PASS ${lang}: public feedback, uninstall, diagnostic preview (${sizes.join('/')}px)\n`);
            } finally { await web.close(); }
        }
        assert.equal(requests.filter(request => request.method !== 'GET').length, 0);
    } finally { await context.close(); }
    fs.writeFileSync(path.join(output, 'forms-layout-report.json'), JSON.stringify({ languages, widths: sizes, problems, requests }, null, 2));
    console.log('Layout findings:', JSON.stringify(problems));
    assert.deepEqual(problems, []);
})().catch(error => { console.error(error); process.exitCode = 1; }).finally(() => fs.rmSync(made, { recursive: true, force: true }));
