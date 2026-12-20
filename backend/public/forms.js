(async function () {
    const $ = id => document.getElementById(id);
    const uninstall = document.body.dataset.page === 'uninstall';
    const extension = !uninstall && location.protocol === 'chrome-extension:';
    let language = navigator.language.split('-')[0];
    if (language === 'zh') language = 'zh-Hans';
    if (extension) {
        try { language = (await chrome.storage.local.get('uiLanguage')).uiLanguage || language; }
        catch { /* Browser language remains available. */ }
    }
    if (!Object.hasOwn(FORM_TEXT,language)) language = 'en';
    const t = FORM_TEXT[language];
    document.documentElement.lang = language;
    document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
    document.title = (uninstall ? t.uninstallTitle : t.feedbackTitle) + ' · ' + t.brand;
    for (const node of document.querySelectorAll('[data-copy]')) node.textContent = t[node.dataset.copy];
    const choices = ['no_result','quality','slow','layout','api',...(uninstall ? ['privacy','alternative','unused'] : ['idea']),'other'];
    for (const choice of choices) {
        const label = document.createElement('label');
        label.className = 'option';
        const radio = document.createElement('input');
        Object.assign(radio,{type:'radio',name:'choice',value:choice,required:true});
        const span = document.createElement('span');
        span.textContent = t[choice];
        label.append(radio,span);
        $('options').append(label);
    }
    const form = $('form');
    let diagnostics, loading = false, sending = false;
    const include = () => extension && $('includeDiagnostics').checked;
    function ready() {
        $('send').disabled = sending || !form.elements.choice.value || (include() && !diagnostics);
    }
    form.addEventListener('change',ready);
    if (!uninstall) $('message').addEventListener('input', () => {
        $('count').textContent = $('message').value.length + ' / 1000';
    });
    if (extension) {
        $('diagnostics').hidden = false;
        document.querySelector('.notice').textContent = t.extensionPrivacy;
        $('includeDiagnostics').checked = false;
        async function preview(open) {
            $('diagnosticsPreview').hidden = !open;
            $('previewButton').textContent = open ? t.hidePreview : t.preview;
            $('previewButton').setAttribute('aria-expanded', String(open));
            if (!open || diagnostics || loading) return;
            loading = true;
            $('diagnosticsStatus').textContent = t.loading;
            try {
                const result = await chrome.runtime.sendMessage({type:'feedbackPreview'});
                if (!result?.ok || !result.diagnostics) throw Error();
                const {version,mode,success,failure,cache} = result.diagnostics;
                const supported = !!(globalThis.Translator && globalThis.LanguageDetector);
                diagnostics = {version,mode,success,failure,cache,supported};
                for (const [key,value] of Object.entries(diagnostics)) {
                    const term = document.createElement('dt'), entry = document.createElement('dd');
                    term.textContent = t[key];
                    entry.textContent = key === 'mode' ? t[value] : key === 'supported' ? t[value ? 'yes':'no'] : String(value);
                    $('diagnosticsValues').append(term,entry);
                }
                $('diagnosticsStatus').textContent = '';
            } catch { $('diagnosticsStatus').textContent = t.diagnosticsError; }
            finally { loading = false; ready(); }
        }
        $('previewButton').onclick = () => preview($('diagnosticsPreview').hidden);
        $('includeDiagnostics').onchange = () => preview(include());
    }
    function done(choice) {
        form.hidden = true;
        $('done').hidden = false;
        $('doneTitle').textContent = choice ? t.sent : t.skipped;
        $('doneText').textContent = choice ? t.feedbackThanks : t.skipText;
        if (uninstall) {
            $('advice').textContent = choice ? t['advice_'+choice] || t.advice_general : '';
            if (choice === 'privacy') {
                $('adviceLink').href = document.querySelector('footer a:last-child').href;
                $('adviceLink').textContent = t.privacyPolicy;
            }
        }
        $('doneTitle').focus();
    }
    if (uninstall) $('skip').onclick = () => { if (!sending) done(null); };
    form.onsubmit = async event => {
        event.preventDefault();
        if ($('send').disabled) return;
        const choice = form.elements.choice.value;
        const payload = uninstall ? {reason:choice} : {category:choice};
        if (!uninstall && $('message').value.trim()) payload.message = $('message').value.trim();
        if (include()) payload.diagnostics = diagnostics;
        $('fields').disabled = sending = true;
        if (uninstall) $('skip').disabled = true;
        $('status').textContent = t.sending;
        ready();
        try {
            const response = extension ? await chrome.runtime.sendMessage({type:'submitFeedback',payload}) :
                await fetch('/api/'+document.body.dataset.page,{method:'POST',headers:{'Content-Type':'application/json'},
                    credentials:'omit',redirect:'error',signal:AbortSignal.timeout(12000),body:JSON.stringify(payload)});
            if (!response?.ok) throw Error();
            done(choice);
        } catch {
            $('status').textContent = t.error;
            $('fields').disabled = sending = false;
            if (uninstall) $('skip').disabled = false;
            ready();
        }
    };
    form.hidden = false;
    ready();
})();
