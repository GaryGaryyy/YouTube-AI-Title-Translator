const { waitForLocalEngine, getBrowserDefaultLanguages, getBrowserLanguage, SUPPORTED_TARGET_LANGUAGES, SUPPORTED_UI_LANGUAGES } =
    typeof require === "function" ? require("./shared.js") : globalThis.GaryShared;
const welcomeLocalePack = typeof require === "function" ? require("./welcome-locales.js") : null;
const SAMPLE_PREVIEWS = typeof WELCOME_SAMPLE_PREVIEWS !== "undefined"
    ? WELCOME_SAMPLE_PREVIEWS
    : (welcomeLocalePack?.WELCOME_SAMPLE_PREVIEWS || globalThis.WELCOME_SAMPLE_PREVIEWS || {});

const WELCOME_UI_LANGUAGES = [
    ["zh-Hans", "简体中文"], ["en", "English"], ["ja", "日本語"], ["ko", "한국어"],
    ["th", "ไทย"], ["es", "Español"], ["fr", "Français"], ["de", "Deutsch"],
    ["pt", "Português"], ["id", "Bahasa Indonesia"], ["vi", "Tiếng Việt"],
    ["ru", "Русский"], ["ar", "العربية"], ["hi", "हिन्दी"]
];

const WELCOME_TARGET_LANGUAGES = [
    ["zh-Hans", "简体中文"], ["zh-Hant", "繁體中文"], ["en", "English"], ["ja", "日本語"],
    ["ko", "한국어"], ["th", "ไทย"], ["es", "Español"], ["fr", "Français"],
    ["de", "Deutsch"], ["pt", "Português"], ["id", "Bahasa Indonesia"], ["vi", "Tiếng Việt"]
];

function getSampleForTarget(targetLanguage, copy) {
    const entry = SAMPLE_PREVIEWS[targetLanguage];
    if (entry) return entry;
    return {
        source: copy.exampleOriginal || "How global creators explain AI tools",
        translated: copy.exampleTranslated || "",
        channel: "Creator Lab · 1.2M views"
    };
}

function renderSampleCards(doc, targetLanguage, copy, liveTranslation) {
    const sample = getSampleForTarget(targetLanguage, copy);
    const setText = (id, text) => { const el = doc.getElementById(id); if (el) el.textContent = text; };
    setText("exampleOriginal", sample.source);
    setText("exampleOriginalAfter", sample.source);
    setText("exampleTranslated", liveTranslation || sample.translated);
    setText("exampleChannelBefore", sample.channel);
    setText("exampleChannelAfter", sample.channel);
    const badge = doc.getElementById("previewBadge");
    if (badge) {
        badge.textContent = liveTranslation ? copy.previewBadgeLive : copy.previewBadgeExample;
        badge.dataset.state = liveTranslation ? "live" : "example";
    }
    const afterCard = doc.getElementById("afterCard");
    if (afterCard) afterCard.dataset.live = liveTranslation ? "ready" : "";
}

function renderWelcome(doc, stored, locales, browserLanguage, localSupported) {
    const defaults = getBrowserDefaultLanguages(browserLanguage);
    const uiLanguage = SUPPORTED_UI_LANGUAGES.has(stored.uiLanguage) ? stored.uiLanguage : defaults.uiLanguage;
    const targetLanguage = SUPPORTED_TARGET_LANGUAGES.has(stored.targetLanguage) ? stored.targetLanguage : defaults.targetLanguage;
    const copy = locales[uiLanguage];
    doc.documentElement.lang = uiLanguage;
    doc.documentElement.dir = uiLanguage === "ar" ? "rtl" : "ltr";
    doc.title = copy.title;
    for (const key of ["title", "subtitle", "targetLabel", "localNote", "localUnsupported", "aiNote", "pinTip", "openYouTube", "privacy",
        "beforeLabel", "afterLabel", "chooseLanguage", "pinTitle", "readyTitle", "pinExtName", "pinStep1", "pinStep2",
        "compareHeading", "compareOrigLabel", "compareOrig", "compareLocalLabel", "compareLocalResult",
        "compareAiLabel", "compareAiTag", "compareAiResult", "setupTitle", "optional", "closeNote"]) {
        const el = doc.getElementById(key);
        if (el) el.textContent = copy[key];
    }
    const tryBtn = doc.getElementById("tryLocalBtn");
    if (tryBtn) tryBtn.textContent = copy.tryLocal;
    doc.getElementById("localNote").hidden = !localSupported;
    doc.getElementById("localUnsupported").hidden = localSupported;

    const uiSelect = doc.getElementById("uiLanguageSelect");
    if (uiSelect) {
        uiSelect.textContent = "";
        uiSelect.setAttribute?.("aria-label", copy.uiLanguageLabel);
        uiSelect.title = copy.uiLanguageLabel;
        for (const [code, name] of WELCOME_UI_LANGUAGES) {
            const option = doc.createElement("option");
            option.value = code;
            option.textContent = name;
            uiSelect.appendChild(option);
        }
        uiSelect.value = uiLanguage;
    }

    const select = doc.getElementById("targetLanguage");
    select.textContent = "";
    for (const [code, name] of WELCOME_TARGET_LANGUAGES) {
        const option = doc.createElement("option");
        option.value = code;
        option.textContent = name;
        select.appendChild(option);
    }
    select.value = targetLanguage;
    renderSampleCards(doc, targetLanguage, copy, "");
    return { copy, uiLanguage, targetLanguage };
}

function recordWelcomeAction(chromeApi, action) {
    try {
        chromeApi?.runtime?.sendMessage?.({ type: "recordAction", action })?.catch?.(() => {});
    } catch (e) { /* Onboarding works even if the worker is unavailable. */ }
}

function bindLocalTrial(doc, select, getCopy, translatorApi, detectorApi, recordAction, onTrialRendered) {
    const row = doc.getElementById("localTrialRow");
    const button = doc.getElementById("tryLocalBtn");
    const status = doc.getElementById("tryLocalStatus");
    const output = doc.getElementById("tryLocalOutput");
    const packLine = doc.getElementById("packLine");
    packLine?.addEventListener("click", () => button.click());
    const supported = !!(translatorApi && detectorApi);
    const view = {
        unsupported: ["tryLocalUnsupported", null, "error"],
        checking: ["tryLocalChecking", null, ""],
        checkFailed: ["tryLocalCheckFailed", "tryLocalRetryCheck", "error"],
        unavailable: ["tryLocalUnavailable", null, "error"],
        ready: ["tryLocalCanTranslate", "tryLocalTranslate", "ready"],
        needsDownload: ["tryLocalNeedsDownload", "tryLocal", ""],
        downloading: ["tryLocalDownloading", "tryLocal", ""],
        translating: ["tryLocalWorking", "tryLocalTranslate", ""],
        downloadFailed: ["tryLocalFailed", "tryLocalRetry", "error"],
        translationFailed: ["tryLocalTranslationFailed", "tryLocalRetry", "error"],
        translated: ["tryLocalReady", null, "ready"]
    };
    let probe;

    function render() {
        const current = probe;
        const copy = getCopy();
        const [statusKey, buttonKey, kind] = view[current.state];
        row.hidden = false;
        const comparison = doc.getElementById("modeComparison");
        if (comparison && !current.autoOpened && ["unsupported", "unavailable"].includes(current.state)) {
            comparison.open = true;
            current.autoOpened = true;
        }
        if (supported) doc.getElementById("localNote").hidden = ["unavailable", "checkFailed"].includes(current.state);
        status.textContent = copy[statusKey];
        status.dataset.kind = kind;
        button.hidden = !buttonKey;
        button.disabled = current.state === "downloading" || current.state === "translating";
        button.textContent = buttonKey ? copy[buttonKey] : "";
        renderSampleCards(doc, current.selectedTarget, copy, current.translation);
        if (packLine) {
            const needsPack = ["needsDownload","downloadFailed","downloading"].includes(current.state);
            packLine.hidden = !needsPack;
            packLine.disabled = button.disabled;
            doc.getElementById("exampleTranslated").hidden = needsPack;
            doc.getElementById("afterLabel").textContent = needsPack ? "YouTube" : copy.afterLabel;
            const zh = doc.documentElement.lang === "zh-Hans";
            const source = current.selectedTarget === "en" ? "日语" : "英语";
            doc.getElementById("packTag").textContent = zh ? "本机" : copy.compareLocalLabel;
            doc.getElementById("packText").textContent = button.disabled ? copy.tryLocalWorking :
                zh ? "点击下载" + source + "语言包" : copy.tryLocal;
        }
        if (button.disabled) {
            const badge = doc.getElementById("previewBadge");
            if (badge) {
                badge.textContent = copy.previewBadgeWorking;
                badge.dataset.state = "working";
            }
        }
        output.textContent = current.translation
            ? `${getSampleForTarget(current.selectedTarget, copy).source} → ${current.translation}` : "";
        onTrialRendered?.();
    }

    function refreshAvailability() {
        const selectedTarget = select.value;
        const options = {
            sourceLanguage: selectedTarget === "en" ? "ja" : "en",
            targetLanguage: selectedTarget === "zh-Hans" ? "zh" : selectedTarget
        };
        const current = { options, selectedTarget, state: supported ? "checking" : "unsupported" };
        probe = current;
        render();
        if (!supported) {
            recordAction("probeUnavailable");
            return;
        }
        Promise.resolve().then(() => Promise.all([
            detectorApi.availability(), translatorApi.availability(options)
        ])).then(states => {
            if (probe !== current) return;
            // The example's source language is known. Some Chrome installations
            // offer the translator even when the separate detector is unavailable.
            current.skipDetector = states[0] === "unavailable";
            const required = current.skipDetector ? states.slice(1) : states;
            if (required.includes("unavailable")) {
                current.state = "unavailable";
                recordAction("probeUnavailable");
            } else if (required.some(state => !["available", "downloadable", "downloading"].includes(state))) {
                throw new Error("Unexpected availability state");
            } else if (required.some(state => state !== "available")) {
                current.state = "needsDownload";
                recordAction("probeNeedsDownload");
            } else {
                current.state = "ready";
                recordAction("probeReady");
            }
            render();
        }).catch(() => {
            if (probe !== current) return;
            current.state = "checkFailed";
            recordAction("probeError");
            render();
        });
    }


    button.addEventListener("click", async () => {
        if (button.hidden || button.disabled) return;
        const current = probe;
        if (current.state === "checkFailed") {
            refreshAvailability();
            return;
        }
        const download = current.state === "needsDownload" || current.state === "downloadFailed";
        if (!download && !["ready", "translationFailed"].includes(current.state)) return;

        current.state = download ? "downloading" : "translating";
        render();
        if (download) recordAction("downloadStart");

        // Start both engines in the click's activation window, including when a
        // language model needs downloading. Never create engines during a probe.
        const start = create => {
            try { return waitForLocalEngine(create()); }
            catch (error) { return Promise.reject(error); }
        };
        const sessions = [
            current.skipDetector ? Promise.resolve(null) : start(() => detectorApi.create()),
            start(() => translatorApi.create(current.options))
        ];
        let created = false;
        try {
            const [detector, translator] = await Promise.all(sessions);
            if ((!current.skipDetector && !detector) || !translator) throw new Error("Creation failed");
            created = true;
            if (download) recordAction("downloadOk");
            if (probe !== current) return;
            current.state = "translating";
            render();
            const sample = getSampleForTarget(current.selectedTarget, getCopy()).source;
            const translated = (await translator.translate(sample))?.trim();
            if (!translated || translated === sample) throw new Error("No translation");
            if (probe !== current) return;
            current.state = "translated";
            current.translation = translated;
            render();
        } catch (e) {
            const downloadFailed = download && !created;
            if (downloadFailed) recordAction("downloadFail");
            if (probe !== current) return;
            current.state = downloadFailed ? "downloadFailed" : "translationFailed";
            render();
        } finally {
            for (const session of sessions) session.then(instance => instance?.destroy?.()).catch(() => {});
        }
    });
    refreshAvailability();
    return { render, refreshAvailability };
}

async function initWelcome(doc, chromeApi, locales, localSupported, translatorApi = globalThis.Translator,
    detectorApi = globalThis.LanguageDetector) {
    let stored = {};
    if (chromeApi && chromeApi.storage && chromeApi.storage.local) {
        stored = await new Promise(resolve => {
            try {
                const pending = chromeApi.storage.local.get(["uiLanguage", "targetLanguage"], result => {
                    resolve(chromeApi.runtime && chromeApi.runtime.lastError ? {} : result || {});
                });
                if (pending && typeof pending.then === "function") pending.then(result => resolve(result || {}), () => resolve({}));
            } catch (e) { resolve({}); }
        });
    }
    const browserLanguage = getBrowserLanguage(chromeApi);
    let state = renderWelcome(doc, stored, locales, browserLanguage, localSupported);
    const select = doc.getElementById("targetLanguage");
    const uiSelect = doc.getElementById("uiLanguageSelect");
    const status = doc.getElementById("saveStatus");
    const recordAction = action => recordWelcomeAction(chromeApi, action);
    recordAction("welcome");
    let ai;
    const { render:renderTrial, refreshAvailability } = bindLocalTrial(doc, select, () => state.copy, translatorApi, detectorApi, recordAction, () => ai?.displayMode());

    ai = globalThis.bindWelcomeAi?.(doc, chromeApi, () => state, getSampleForTarget, recordAction, renderTrial);

    const persist = values => new Promise((resolve, reject) => {
        const pending = chromeApi.storage.local.set(values, () => {
            if (chromeApi.runtime && chromeApi.runtime.lastError) reject(new Error("Save failed"));
            else resolve();
        });
        if (pending && typeof pending.then === "function") pending.then(resolve, reject);
    });

    if (uiSelect) {
        uiSelect.addEventListener("change", async () => {
            if (!SUPPORTED_UI_LANGUAGES.has(uiSelect.value)) return;
            state = renderWelcome(doc, { uiLanguage: uiSelect.value, targetLanguage: select.value }, locales, browserLanguage, localSupported);
            renderTrial();
            ai?.render();
            if (!chromeApi?.storage?.local) return;
            try { await persist({ uiLanguage: uiSelect.value }); } catch (e) { /* keep rendered UI */ }
        });
    }

    select.addEventListener("change", async () => {
        state.targetLanguage = select.value;
        refreshAvailability();
        ai?.clearStatus();
        if (!chromeApi || !chromeApi.storage || !chromeApi.storage.local) return;
        if (!SUPPORTED_TARGET_LANGUAGES.has(select.value)) return;
        try {
            await persist({ targetLanguage: select.value });
            status.className = "";
            status.textContent = state.copy.saved;
        } catch (e) {
            status.className = "error";
            status.textContent = state.copy.saveFailed;
        }
    });
}

if (typeof document !== "undefined") {
    initWelcome(document, typeof chrome !== "undefined" ? chrome : null, WELCOME_TEXT,
        typeof Translator !== "undefined" && typeof LanguageDetector !== "undefined");
}

if (typeof module !== "undefined" && module.exports) {
    module.exports = { getBrowserDefaultLanguages, getBrowserLanguage, WELCOME_TARGET_LANGUAGES, WELCOME_UI_LANGUAGES, renderWelcome, initWelcome };
}
