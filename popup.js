const { PRESETS, validateCustomEndpoint, testFailKey, getBrowserDefaultLanguages, getBrowserLanguage, SUPPORTED_TARGET_LANGUAGES, SUPPORTED_UI_LANGUAGES,
    isChineseLanguage, normalizeSkipLanguages, migrateProviderSettings, getDisplayPreferences } =
    typeof require === "function" ? require("./shared.js") : globalThis.GaryShared;

const sharingCopy = typeof require === "function" ? require("./sharing.js") : globalThis.SharingText;
const isStaticPreview = !globalThis.chrome?.storage?.local;
if (isStaticPreview) {
    const previewStore = {};
    globalThis.chrome = {
        storage: {
            local: {
                get(keys, callback) {
                    const result = {};
                    if (Array.isArray(keys)) {
                        keys.forEach(key => {
                            if (Object.prototype.hasOwnProperty.call(previewStore, key)) result[key] = previewStore[key];
                        });
                    } else if (keys && typeof keys === "object") {
                        Object.keys(keys).forEach(key => {
                            result[key] = Object.prototype.hasOwnProperty.call(previewStore, key)
                                ? previewStore[key]
                                : keys[key];
                        });
                    }
                    callback(result);
                },
                set(values, callback) {
                    Object.assign(previewStore, values);
                    if (callback) callback();
                },
                remove(keys, callback) {
                    (Array.isArray(keys) ? keys : [keys]).forEach(key => { delete previewStore[key]; });
                    if (callback) callback();
                }
            }
        },
        permissions: {
            request() {
                return Promise.resolve(true);
            }
        },
        runtime: {
            lastError: null,
            sendMessage(message, callback) {
                if (callback) callback({ ok: false, errorCode: "preview" });
            }
        }
    };
}

const CUSTOM_MODEL_VALUE = "__custom_model__";
const DEFAULT_UI_LANGUAGE = getBrowserDefaultLanguages(getBrowserLanguage()).uiLanguage;
const DEFAULT_TARGET_LANGUAGE = getBrowserDefaultLanguages(getBrowserLanguage()).targetLanguage;

const UI_LANGUAGES = [
    { code: "zh-Hans", nativeName: "简体中文", shortName: "ZH", htmlLang: "zh-CN", dir: "ltr" },
    { code: "en", nativeName: "English", shortName: "EN", htmlLang: "en", dir: "ltr" },
    { code: "ja", nativeName: "日本語", shortName: "JA", htmlLang: "ja", dir: "ltr" },
    { code: "ko", nativeName: "한국어", shortName: "KO", htmlLang: "ko", dir: "ltr" },
    { code: "th", nativeName: "ไทย", shortName: "TH", htmlLang: "th", dir: "ltr" },
    { code: "es", nativeName: "Español", shortName: "ES", htmlLang: "es", dir: "ltr" },
    { code: "fr", nativeName: "Français", shortName: "FR", htmlLang: "fr", dir: "ltr" },
    { code: "de", nativeName: "Deutsch", shortName: "DE", htmlLang: "de", dir: "ltr" },
    { code: "pt", nativeName: "Português", shortName: "PT", htmlLang: "pt", dir: "ltr" },
    { code: "id", nativeName: "Bahasa Indonesia", shortName: "ID", htmlLang: "id", dir: "ltr" },
    { code: "vi", nativeName: "Tiếng Việt", shortName: "VI", htmlLang: "vi", dir: "ltr" },
    { code: "ru", nativeName: "Русский", shortName: "RU", htmlLang: "ru", dir: "ltr" },
    { code: "ar", nativeName: "العربية", shortName: "AR", htmlLang: "ar", dir: "rtl" },
    { code: "hi", nativeName: "हिन्दी", shortName: "HI", htmlLang: "hi", dir: "ltr" }
];

const TARGET_LANGUAGES = [
    { code: "zh-Hans", nativeName: "简体中文", englishName: "Simplified Chinese" },
    { code: "zh-Hant", nativeName: "繁體中文", englishName: "Traditional Chinese" },
    { code: "en", nativeName: "English", englishName: "English" },
    { code: "ja", nativeName: "日本語", englishName: "Japanese" },
    { code: "ko", nativeName: "한국어", englishName: "Korean" },
    { code: "th", nativeName: "ไทย", englishName: "Thai" },
    { code: "es", nativeName: "Español", englishName: "Spanish" },
    { code: "fr", nativeName: "Français", englishName: "French" },
    { code: "de", nativeName: "Deutsch", englishName: "German" },
    { code: "pt", nativeName: "Português", englishName: "Portuguese" },
    { code: "id", nativeName: "Bahasa Indonesia", englishName: "Indonesian" },
    { code: "vi", nativeName: "Tiếng Việt", englishName: "Vietnamese" }
];

const UI_TEXT = typeof require === "function" ? require("./popup-locales.js") : globalThis.POPUP_REVIEW_TEXT;

// Only these fields may reach visible diagnostic details. Provider bodies can echo credentials.
function getSafeDiagnostic(error) {
    const knownTypes = ["extension", "auth", "quota", "model", "parameter", "empty", "parse", "network", "service", "cancelled"];
    const type = error && knownTypes.includes(error.type) ? error.type : "unknown";
    const status = error && error.detail && error.detail.status;
    return { type, status:Number.isInteger(status) && status >= 100 && status <= 599 ? status : null };
}

let currentProvider = "deepseek";
let uiLanguage = DEFAULT_UI_LANGUAGE;
let targetLanguage = DEFAULT_TARGET_LANGUAGE;

function buildUrl(provider, modelId) {
    const tpl = PRESETS[provider].url;
    return tpl.includes("{MODEL}") ? tpl.replace("{MODEL}", modelId) : tpl;
}

function getLocale() {
    return UI_TEXT[uiLanguage] || UI_TEXT.en;
}

function t(key, replacements) {
    let value = getLocale()[key] || UI_TEXT.en[key] || key;
    if (replacements) {
        Object.keys(replacements).forEach(name => {
            value = value.replace(`{${name}}`, replacements[name]);
        });
    }
    return value;
}

function getLanguageMeta(code) {
    return UI_LANGUAGES.find(item => item.code === code) || UI_LANGUAGES.find(item => item.code === DEFAULT_UI_LANGUAGE);
}

function populateLanguageSelect(select, languages, selectedCode, useShortName) {
    select.innerHTML = "";
    languages.forEach(language => {
        const option = document.createElement("option");
        option.value = language.code;
        option.textContent = useShortName ? language.shortName : language.nativeName;
        option.title = language.nativeName;
        option.selected = language.code === selectedCode;
        select.appendChild(option);
    });
}

function getModelLabel(model) {
    const name = model.name || model.id;
    if (!model.tier) return name;
    return uiLanguage === "zh-Hans" ? `${name}（${t(model.tier)}）` : `${name} (${t(model.tier)})`;
}

function sameProviderConfig(a, b) {
    return ["apiKey", "apiUrl", "model"].every(key => String((a || {})[key] || "").trim() === String((b || {})[key] || "").trim());
}

function normalizeStoredSettings(result) {
    const { stored: normalized, updates } = migrateProviderSettings(result);
    const provider = Object.hasOwn(PRESETS, normalized.selectedProvider) ? normalized.selectedProvider : "deepseek";
    const configs = normalized.providerConfigs || {};
    const mode = ["local", "ai"].includes(normalized.translationMode)
        ? normalized.translationMode : (configs[provider]?.apiKey ? "ai" : "local");
    return { provider, mode, configs, migrationPending: normalized.providerMigrationPending,
        needsMigration: Object.keys(updates).length > 0 };
}

function createProviderDrafts(configs) {
    const saved = Object.fromEntries(Object.entries(configs || {}).map(([key, cfg]) => [key, Object.assign({}, cfg)]));
    const drafts = {};
    const defaults = provider => {
        const cfg = saved[provider] || {};
        const model = provider === "custom" ? cfg.model || "" :
            (cfg.model || PRESETS[provider].models[0].id);   // 非预设 ID 视为手动模型，原样保留
        return { apiKey: cfg.apiKey || "", apiUrl: cfg.apiUrl || buildUrl(provider, model), model,
            manual: provider === "custom" || !PRESETS[provider].models.some(item => item.id === model) };
    };
    return {
        get(provider) { return Object.assign({}, drafts[provider] || defaults(provider)); },
        capture(provider, cfg) { drafts[provider] = Object.assign({}, cfg); },
        isDirty(provider) { return !sameProviderConfig(this.get(provider), defaults(provider)); },
        saved(provider) { return Object.assign({}, saved[provider]); },
        snapshot() { return Object.fromEntries(Object.entries(saved).map(([key, cfg]) => [key, Object.assign({}, cfg)])); },
        commit(provider, cfg) {
            saved[provider] = Object.assign({}, cfg);
            delete drafts[provider];
        }
    };
}

function makeSavedProviderConfig(cfg, previous, testedAt) {
    const saved = { apiKey: cfg.apiKey, apiUrl: cfg.apiUrl, model: cfg.model };
    if (testedAt) saved.testedAt = testedAt;
    else if (sameProviderConfig(cfg, previous) && previous && previous.testedAt) saved.testedAt = previous.testedAt;
    return saved;
}

document.addEventListener("DOMContentLoaded", () => {
    const byId = id => document.getElementById(id);
    const apiUrlInput = byId("apiUrl"), apiKeyInput = byId("apiKey"), modelNameInput = byId("modelName");
    const modelSelect = byId("modelSelect"), saveBtn = byId("saveBtn"), testBtn = byId("testBtn");
    const status = byId("status"), configState = byId("configState"), helpLink = byId("help-link");
    const masterToggle = byId("masterToggle"), uiLanguageSelect = byId("uiLanguageSelect"), targetLanguageSelect = byId("targetLanguageSelect");
    const aiSettings = byId("aiSettings"), modelSection = byId("modelSection"), manualModelSection = byId("manualModelSection");
    const apiUrlGroup = byId("apiUrlGroup"), apiKeyVisibility = byId("apiKeyVisibility"), clearCacheBtn = byId("clearCacheBtn");
    const modeLocal = byId("modeLocal"), modeAi = byId("modeAi"), localNotice = byId("localNotice");
    const showTagsToggle = byId("showTagsToggle"), showTagsRow = byId("showTagsRow"), orderSelect = byId("bilingualOrderSelect");
    const orderTranslatedBtn = byId("orderTranslatedBtn"), orderOriginalBtn = byId("orderOriginalBtn");
    const skipLanguagesGroup = byId("skipLanguagesGroup"), skipChoices = byId("skipLanguageChoices");
    const reviewPrompt = byId("reviewPrompt"), dismissReviewBtn = byId("dismissReviewBtn");
    const cards = Object.fromEntries(Object.keys(PRESETS).map(provider => [provider, byId("card-" + provider)]));
    const providerNames = { openai:"OpenAI", anthropic:"Claude", deepseek:"DeepSeek", custom:"Custom" };
    const manualModels = {};
    let drafts = createProviderDrafts({});
    let translationMode = "local", savedMode = "local", savedProvider = "deepseek";
    let busy = "", ready = false, cacheEntryCount = 0, statusState = null;
    let cacheCountRevision = 0;
    let providerMigrationRequired = false;
    const copy = () => sharingCopy[uiLanguage] || sharingCopy.en;
    const action = name => requestWorker({type:"recordAction",action:name},()=>{});
    if (globalThis.TRANSLATOR_SERVICE) {
        for (const link of [byId("feedbackLink"),byId("reviewFeedback")]) link.href = chrome.runtime.getURL("backend/public/feedback.html");
    }
    let latestStats, invitationVisible = false, invitationClosed = false;
    const exposure = typeof IntersectionObserver === "function" ? new IntersectionObserver(entries => {
        if (entries.some(e => e.intersectionRatio >= .6) && !reviewPrompt.hidden && !invitationVisible) {
            invitationVisible = true;
            exposure.disconnect();
            action("reviewSeen");
        }
    },{threshold:.6}) : null;
    exposure?.observe(reviewPrompt);
    let preferences = getDisplayPreferences({});
    let showAiTags = true;
    const orderOptions = ["translated-first", "original-first"].map(value => {
        const option = document.createElement("option");
        option.value = value;
        orderSelect.appendChild(option);
        return option;
    });
    const skipItems = TARGET_LANGUAGES.map(({ code, nativeName }) => {
        const label = document.createElement("label");
        const checkbox = document.createElement("input");
        const name = document.createElement("bdi");
        checkbox.type = "checkbox";
        checkbox.value = code;
        name.lang = code;
        name.textContent = nativeName;
        label.appendChild(checkbox);
        label.appendChild(name);
        skipChoices.appendChild(label);
        return { label, checkbox };
    });

    function isAutoSkippedLanguage(code) {
        return code === targetLanguage || (isChineseLanguage(code) && isChineseLanguage(targetLanguage));
    }

    function renderPreferences() {
        showTagsRow.hidden = translationMode !== "ai";
        showTagsToggle.checked = showAiTags;
        orderSelect.value = preferences.bilingualOrder;
        orderTranslatedBtn.setAttribute("aria-pressed", preferences.bilingualOrder !== "original-first" ? "true" : "false");
        orderOriginalBtn.setAttribute("aria-pressed", preferences.bilingualOrder === "original-first" ? "true" : "false");
        for (const { label, checkbox } of skipItems) {
            const autoSkipped = isAutoSkippedLanguage(checkbox.value);
            label.hidden = autoSkipped;
            checkbox.checked = !autoSkipped && preferences.skipLanguages.includes(checkbox.value);
            label.classList.toggle("active", checkbox.checked);
        }
    }

    async function savePreference(key, value) {
        try {
            await saveStorage({ [key]: value });
            action(key);
            if (key === "showTags") showAiTags = value;
            else preferences[key] = value;
            renderPreferences();
        } catch (e) {
            renderPreferences();
            setStatus("saveFailed", "error");
        }
    }

    function renderReviewPrompt(stats = latestStats) {
        latestStats = stats;
        reviewPrompt.hidden = invitationClosed || !!busy || statusState?.kind === "error" ||
            hasUnsavedChanges() || !masterToggle.checked ||
            !(stats?.displayCount >= 50 && stats.displayDays >= 3 &&
            (invitationVisible || !stats.reviewPromptDismissed));
    }

    function setStatus(key, kind, extra, error, retained = false) {
        statusState = key ? { key, kind: kind || "info", extra: extra || "",
            diagnostic:error ? getSafeDiagnostic(error) : null, retained } : null;
        byId("statusDetails").open = false;
        renderStatus();
        if (key && byId("statusPanel").scrollIntoView) byId("statusPanel").scrollIntoView({ block:"nearest" });
    }
    function renderStatus() {
        renderReviewPrompt();
        status.hidden = !statusState;
        byId("statusPanel").hidden = !statusState;
        status.textContent = statusState ? t(statusState.key) + (statusState.extra ? "\n" + statusState.extra : "")
            + (statusState.retained ? "\n" + t("changesNotSaved") : "") : "";
        status.dataset.kind = statusState ? statusState.kind : "info";
        byId("statusPanel").dataset.kind = status.dataset.kind;
        const diagnostic = statusState && statusState.diagnostic;
        byId("statusDetails").hidden = !diagnostic;
        byId("diagnosticType").textContent = diagnostic ? diagnostic.type : "";
        byId("diagnosticHttp").textContent = diagnostic ? (diagnostic.status === null ? "—" : String(diagnostic.status)) : "";
    }
    function renderPrivacy() {
        document.querySelectorAll(".privacy-note").forEach(el => { el.textContent = t(savedMode === "ai" ? "privacyNote" : "privacyLocalNote"); });
        byId("privacyBody").textContent = t(savedMode === "ai" ? "privacyDetailsAi" : "privacyDetailsLocal") +
            (globalThis.TRANSLATOR_SERVICE ? " " + copy().details : "");
    }
    function buildCurrentConfig() {
        const model = modelNameInput.value.trim();
        return { apiUrl: currentProvider === "custom" ? apiUrlInput.value.trim() : buildUrl(currentProvider, model),
            apiKey: apiKeyInput.value.trim(), model, targetLanguage };
    }
    function captureForm() {
        const cfg = buildCurrentConfig();
        cfg.manual = currentProvider === "custom" || modelSelect.value === CUSTOM_MODEL_VALUE;
        if (cfg.manual) manualModels[currentProvider] = cfg.model;
        drafts.capture(currentProvider, cfg);
    }
    function hasUnsavedChanges() {
        return translationMode !== savedMode ||
            (translationMode === "ai" && (currentProvider !== savedProvider || drafts.isDirty(currentProvider)));
    }
    function refreshConfiguredIndicators() {
        Object.entries(cards).forEach(([provider, card]) => {
            const saved = drafts.saved(provider);
            const configured = !!(saved.apiKey && saved.apiUrl && saved.model);
            const dirty = drafts.isDirty(provider);
            const verified = configured && !!saved.testedAt && !dirty;
            card.classList.toggle("provider-configured", configured);
            card.classList.toggle("provider-verified", verified);
            card.classList.toggle("provider-draft", dirty);
            const description = dirty ? t("draftStatus") : verified
                ? t("verifiedProvider", { date: new Date(saved.testedAt).toLocaleString() })
                : t(configured ? "savedStatus" : "unconfiguredStatus");
            card.title = providerNames[provider] + " · " + description;
            card.setAttribute("aria-label", card.title);
        });
    }
    function renderState() {
        renderReviewPrompt();
        byId("activeMode").textContent = hasUnsavedChanges() ?
            copy().current + " " + (savedMode === "ai" ? providerNames[savedProvider] : t("modeLocal")) : "";
        let key, kind = "info";
        if (hasUnsavedChanges()) { key = "draftStatus"; kind = "draft"; }
        else if (translationMode === "local") key = "modeLocalDesc";
        else {
            const cfg = drafts.saved(currentProvider);
            const configured = !!(cfg.apiKey && cfg.apiUrl && cfg.model);
            key = configured ? (cfg.testedAt ? "verifiedStatus" : "savedStatus") : "unconfiguredStatus";
            if (configured && cfg.testedAt) kind = "success";
        }
        configState.textContent = (translationMode === "ai" ? providerNames[currentProvider] + " · " : "") + t(key);
        configState.dataset.kind = kind;
        byId("stateIcon").hidden = kind !== "success";
        testBtn.textContent = busy ? t(busy === "test" ? "testingConfig" : "savingSettings")
            : t(translationMode === "local" ? "saveSettings" : "testAndSave");
        saveBtn.textContent = t("saveOnly");
        saveBtn.hidden = translationMode === "local";
        byId("skipSaveSection").hidden = translationMode === "local";
        refreshConfiguredIndicators();
    }
    function setBusy(value) {
        busy = value;
        masterToggle.disabled = !ready;
        uiLanguageSelect.disabled = !ready;
        showTagsToggle.disabled = orderSelect.disabled = orderTranslatedBtn.disabled = orderOriginalBtn.disabled = skipLanguagesGroup.disabled = !ready;
        aiSettings.disabled = !!value || !ready;
        [testBtn, saveBtn, modeLocal, modeAi, targetLanguageSelect, clearCacheBtn].forEach(el => { el.disabled = !!value || !ready; });
        for (const id of ["deleteKeysBtn","resetSettingsBtn","clearStatsBtn"]) byId(id).disabled = !!value || !ready;
        testBtn.setAttribute("aria-busy", value ? "true" : "false");
        renderState();
    }
    function rebuildModelSelect(provider, model, manual) {
        modelSelect.replaceChildren();
        PRESETS[provider].models.forEach(item => {
            const opt = document.createElement("option");
            opt.value = item.id; opt.textContent = getModelLabel(item);
            modelSelect.appendChild(opt);
        });
        if (provider !== "custom") {
            const other = document.createElement("option");
            other.value = CUSTOM_MODEL_VALUE; other.textContent = t("customModelOption");
            modelSelect.appendChild(other);
            modelSelect.value = manual ? CUSTOM_MODEL_VALUE : model;
        }
    }
    function renderModelFields() {
        const custom = currentProvider === "custom";
        const manual = custom || modelSelect.value === CUSTOM_MODEL_VALUE;
        apiUrlGroup.hidden = !custom;
        modelSection.hidden = custom;
        manualModelSection.hidden = !manual;
        apiUrlInput.placeholder = t("apiUrlPlaceholder");
        modelNameInput.placeholder = t(custom ? "customModelPlaceholder" : "manualModelPlaceholder");
        byId("modelIdValue").textContent = modelNameInput.value || "—";
        const info = PRESETS[currentProvider];
        helpLink.href = info.helpUrl;
        helpLink.textContent = t(custom ? "helpCustom" : "getApiKey", { provider:providerNames[currentProvider] });
    }
    function hydrateForm(provider) {
        currentProvider = provider;
        const cfg = drafts.get(provider);
        modelNameInput.value = cfg.model;
        apiKeyInput.value = cfg.apiKey;
        apiUrlInput.value = cfg.apiUrl;
        apiKeyInput.type = "password";
        apiKeyVisibility.setAttribute("aria-pressed", "false");
        if (cfg.manual) manualModels[provider] = cfg.model;
        rebuildModelSelect(provider, cfg.model, cfg.manual);
        Object.entries(cards).forEach(([key, card]) => {
            card.classList.toggle("active", key === provider);
            card.setAttribute("aria-pressed", key === provider ? "true" : "false");
        });
        renderModelFields();
        renderState();
    }
    function renderMode() {
        aiSettings.hidden = translationMode !== "ai";
        localNotice.hidden = translationMode !== "local";
        modeLocal.setAttribute("aria-pressed", translationMode === "local" ? "true" : "false");
        modeAi.setAttribute("aria-pressed", translationMode === "ai" ? "true" : "false");
        byId("modelIdRow").hidden = translationMode !== "ai";
        renderPreferences();
        renderPrivacy();
        renderState();
    }
    function renderClearCacheBtn() { clearCacheBtn.textContent = t("clearCache") + " (" + cacheEntryCount + ")"; }
    function applyI18n() {
        const meta = getLanguageMeta(uiLanguage);
        const texts = copy();
        byId("inviteText").textContent = texts.invite;
        byId("rateLink").textContent = texts.review;
        byId("clearStatsBtn").textContent = texts.clearStats;
        byId("deleteKeysBtn").textContent = texts.deleteKeys;
        byId("resetSettingsBtn").textContent = texts.reset;
        document.documentElement.lang = meta.htmlLang;
        document.documentElement.dir = meta.dir;
        document.querySelectorAll("[data-i18n]").forEach(el => { el.textContent = t(el.dataset.i18n); });
        orderOptions[0].textContent = t("translatedFirst");
        orderOptions[1].textContent = t("originalFirst");
        document.querySelectorAll("[data-i18n-attr]").forEach(el => {
            el.dataset.i18nAttr.split(";").forEach(pair => {
                const [attr, key] = pair.split(":");
                if (attr && key) el.setAttribute(attr, t(key));
            });
        });
        const cfg = drafts.get(currentProvider);
        rebuildModelSelect(currentProvider, modelNameInput.value || cfg.model, cfg.manual);
        renderModelFields();
        const version = chrome.runtime.getManifest ? chrome.runtime.getManifest().version : "";
        byId("versionLabel").textContent = version ? "v" + version : "";
        renderPrivacy();
        renderClearCacheBtn(); renderState(); renderStatus();
    }
    function validateCurrentConfig() {
        const cfg = buildCurrentConfig();
        if (!cfg.apiKey) { setStatus("keyRequired", "error"); apiKeyInput.focus(); return null; }
        if (!cfg.model) { setStatus("modelRequired", "error"); modelNameInput.focus(); return null; }
        if (currentProvider === "custom") {
            const endpoint = validateCustomEndpoint(cfg.apiUrl);
            if (!endpoint.ok) { setStatus(endpoint.key, "error"); apiUrlInput.focus(); return null; }
        }
        return cfg;
    }
    function saveStorage(values) {
        return new Promise((resolve, reject) => {
            chrome.storage.local.set(values, () => {
                if (chrome.runtime.lastError) reject(new Error(chrome.runtime.lastError.message));
                else resolve();
            });
        });
    }
    async function saveConfiguration(shouldTest) {
        if (busy || !ready) return;
        // SW 不可用时仍可预览归一化结果，避免保存草稿时覆盖尚未归档的配置。
        if (providerMigrationRequired) { setStatus("saveFailed", "error"); return; }
        captureForm();
        const provider = currentProvider, mode = translationMode;
        const cfg = mode === "ai" ? validateCurrentConfig() : { apiKey:"", apiUrl:"", model:"" };
        if (!cfg) return;
        setBusy(shouldTest && mode === "ai" ? "test" : "save");
        let sample = "";
        try {
            if (mode === "ai" && provider === "custom") {
                const endpoint = validateCustomEndpoint(cfg.apiUrl).url;
                const origin = endpoint.protocol + "//" + endpoint.hostname + "/*";
                const granted = await chrome.permissions.request({ origins:[origin] });
                if (!granted) { setStatus("permissionDenied", "error"); return; }
            }
            let testedAt;
            if (shouldTest && mode === "ai") {
                action("verifyStart");
                setStatus("testingConfig");
                const reply = await new Promise(resolve => {
                    try {
                        chrome.runtime.sendMessage({ type:"testTranslation", text:"How global creators explain AI tools", config:cfg }, result => {
                            resolve(chrome.runtime.lastError || !result ? { ok:false, error:{ type:"extension" } } : result);
                        });
                    } catch (_) {
                        resolve({ ok:false, error:{ type:"extension" } });
                    }
                });
                if (!reply || !reply.ok || !reply.result || !reply.result.translatedTitle) {
                    action("verifyFail");
                    const error = reply && reply.error ? reply.error : { type:"parse" };
                    setStatus(reply && reply.errorCode === "preview" ? "previewTestUnavailable" : testFailKey(error), "error", "", error, true);
                    return;
                }
                action("verifyOk");
                testedAt = Date.now();
                sample = "How global creators explain AI tools → " + reply.result.translatedTitle;
            }
            const providerConfigs = drafts.snapshot();
            const saved = mode === "ai" ? makeSavedProviderConfig(cfg, drafts.saved(provider), testedAt) : null;
            if (saved) providerConfigs[provider] = saved;
            setBusy("save");
            await saveStorage({ providerConfigs, selectedProvider:provider, translationMode:mode, targetLanguage, uiLanguage,
                customApiUrl:cfg.apiUrl, customApiKey:cfg.apiKey, customModel:cfg.model,
                providerMigrationPending:false });
            if (saved) drafts.commit(provider, saved);
            savedMode = mode; savedProvider = provider; renderPrivacy();
            setStatus(shouldTest && mode === "ai" ? "verifiedSaved" : "savedRefresh", "success", sample);
        } catch (e) {
            setStatus("saveFailed", "error");
        } finally { setBusy(""); }
    }

    populateLanguageSelect(uiLanguageSelect, UI_LANGUAGES, uiLanguage);
    populateLanguageSelect(targetLanguageSelect, TARGET_LANGUAGES, targetLanguage);
    setBusy("");
    function loadSettings() {
        chrome.storage.local.get({ enabled:true, retiredProviderConfigs:null, providerConfigs:null, selectedProvider:"deepseek", translationMode:null,
            customApiUrl:"", customApiKey:"", customModel:"", uiLanguage:DEFAULT_UI_LANGUAGE, targetLanguage:DEFAULT_TARGET_LANGUAGE,
            providerMigrationPending:false, showTags:true, bilingualOrder:"translated-first", skipLanguages:[], usageStats:null }, result => {
            if (chrome.runtime.lastError) { setStatus("saveFailed", "error"); return; }
            const stored = normalizeStoredSettings(result);
            providerMigrationRequired = stored.needsMigration;
            drafts = createProviderDrafts(stored.configs);
            translationMode = savedMode = stored.mode; savedProvider = stored.provider;
            uiLanguage = SUPPORTED_UI_LANGUAGES.has(result.uiLanguage) ? result.uiLanguage : DEFAULT_UI_LANGUAGE;
            targetLanguage = SUPPORTED_TARGET_LANGUAGES.has(result.targetLanguage) ? result.targetLanguage : DEFAULT_TARGET_LANGUAGE;
            masterToggle.checked = result.enabled !== false;
            showAiTags = result.showTags !== false;
            preferences = getDisplayPreferences(result, translationMode);
            renderPreferences();
            renderReviewPrompt(result.usageStats);
            populateLanguageSelect(uiLanguageSelect, UI_LANGUAGES, uiLanguage);
            populateLanguageSelect(targetLanguageSelect, TARGET_LANGUAGES, targetLanguage);
            hydrateForm(stored.provider); applyI18n(); renderMode();
            ready = true; setBusy("");
            if (stored.migrationPending) setStatus("providerRetired", "");
        });
    }

    function requestWorker(message, callback) {
        try {
            chrome.runtime.sendMessage(message, reply => callback(chrome.runtime.lastError ? null : reply));
        } catch (e) { callback(null); }
    }

    requestWorker({ type: "migrateSettings" }, loadSettings);
    const statsRevision = cacheCountRevision;
    const applyCacheCount = count => {
        if (statsRevision !== cacheCountRevision) return;
        cacheEntryCount = count;
        renderClearCacheBtn();
    };
    requestWorker({ type: "getCacheStats" }, reply => {
        if (reply?.ok && Number.isInteger(reply.totalEntries)) {
            applyCacheCount(reply.totalEntries);
            return;
        }
        chrome.storage.local.get(["translationCacheMeta"], result => {
            if (chrome.runtime.lastError) return;
            if (result.translationCacheMeta?.v === 3 && Number.isInteger(result.translationCacheMeta.totalEntries)) {
                applyCacheCount(result.translationCacheMeta.totalEntries);
            }
            else chrome.storage.local.get(["translationCache"], legacy => {
                if (chrome.runtime.lastError) return;
                const raw = legacy.translationCache;
                applyCacheCount(Array.isArray(raw) ? raw.length : Array.isArray(raw?.entries) ? raw.entries.length : 0);
            });
        });
    });

    masterToggle.addEventListener("change", async () => {
        try { await saveStorage({ enabled:masterToggle.checked }); action(masterToggle.checked ? "resume" : "pause"); if (!busy) setStatus(masterToggle.checked ? "enabled" : "paused", "success"); }
        catch (e) { setStatus("saveFailed", "error"); masterToggle.checked = !masterToggle.checked; }
    });
    chrome.storage.onChanged?.addListener((changes, area) => {
        if (area !== "local") return;
        if (changes.enabled) { masterToggle.checked = changes.enabled.newValue !== false; renderReviewPrompt(); }
        if (changes.usageStats) renderReviewPrompt(changes.usageStats.newValue);
    });
    showTagsToggle.addEventListener("change", () => savePreference("showTags", showTagsToggle.checked));
    orderSelect.addEventListener("change", () => savePreference("bilingualOrder", orderSelect.value));
    orderTranslatedBtn.addEventListener("click", () => {
        if (orderSelect.value !== "translated-first") { orderSelect.value = "translated-first"; savePreference("bilingualOrder", "translated-first"); }
    });
    orderOriginalBtn.addEventListener("click", () => {
        if (orderSelect.value !== "original-first") { orderSelect.value = "original-first"; savePreference("bilingualOrder", "original-first"); }
    });
    for (const { checkbox } of skipItems) checkbox.addEventListener("change", () => {
        if (isChineseLanguage(checkbox.value)) {
            for (const item of skipItems) {
                if (isChineseLanguage(item.checkbox.value)) item.checkbox.checked = checkbox.checked;
            }
        }
        savePreference("skipLanguages", normalizeSkipLanguages(
            skipItems.filter(item => !isAutoSkippedLanguage(item.checkbox.value) && item.checkbox.checked).map(item => item.checkbox.value)
        ));
    });
    byId("advancedSettings").addEventListener("toggle", () => {
        if (byId("advancedSettings").open) action("advanced");
    });
    for (const id of ["reviewLink","rateLink"]) byId(id).addEventListener("click", () => {
        invitationClosed = true;
        action("reviewOpened");
        renderReviewPrompt();
    });
    byId("clearStatsBtn").addEventListener("click", () => {
        if (!confirm(copy().clearStats + "\n" + copy().confirm)) return;
        requestWorker({type:"clearUsage"},result => {
            if (!result?.ok) { setStatus("saveFailed","error"); return; }
            latestStats = {};
            setStatus("");
            byId("clearStatsBtn").textContent = copy().done;
        });
    });
    for (const id of ["deleteKeysBtn","resetSettingsBtn"]) byId(id).addEventListener("click", async () => {
        if (!ready || busy || !confirm(byId(id).textContent + "\n" + copy().confirm)) return;
        setBusy("save");
        try {
            const reset = id === "resetSettingsBtn";
            const providerConfigs = reset ? {} : drafts.snapshot();
            for (const cfg of Object.values(providerConfigs)) {
                delete cfg.apiKey;
                delete cfg.testedAt;
            }
            // Also forget legacy and retired credentials; never restore a draft on the next save.
            const values = {translationMode:"local",providerConfigs,retiredProviderConfigs:{},
                customApiKey:"",customModel:"",customApiUrl:"",providerMigrationPending:false};
            if (reset) {
                const reply = await new Promise(resolve=>requestWorker({type:"setSharing",enabled:false},resolve));
                if (!reply?.ok) throw new Error("Reset failed");
                Object.assign(values,{selectedProvider:"deepseek",targetLanguage:DEFAULT_TARGET_LANGUAGE,uiLanguage:DEFAULT_UI_LANGUAGE,
                    enabled:true,showTags:true,bilingualOrder:"translated-first",skipLanguages:[]});
            }
            await saveStorage(values);
            for (const key of Object.keys(manualModels)) delete manualModels[key];
            loadSettings();
            setStatus("savedRefresh","success");
        } catch { setStatus("saveFailed","error"); }
        finally { setBusy(""); }
    });
    dismissReviewBtn.addEventListener("click", () => {
        dismissReviewBtn.disabled = true;
        requestWorker({ type: "dismissReviewPrompt" }, reply => {
            dismissReviewBtn.disabled = false;
            if (reply?.ok) { invitationClosed = true; reviewPrompt.hidden = true; }
            else setStatus("saveFailed", "error");
        });
    });
    byId("copyDiagnosticsBtn").addEventListener("click", async () => {
        try {
            const reply = await new Promise(resolve => requestWorker({ type: "getDiagnostics" }, resolve));
            if (!reply?.ok) throw new Error("Diagnostics unavailable");
            const { version, config, cacheEntries, usageStats } = reply;
            const localApiSupported = typeof Translator !== "undefined" && typeof LanguageDetector !== "undefined";
            await navigator.clipboard.writeText(JSON.stringify({ version, config, cacheEntries, usageStats, localApiSupported }, null, 2));
            setStatus("diagnosticsCopied", "success");
        } catch (e) { setStatus("diagnosticsCopyFailed", "error"); }
    });
    uiLanguageSelect.addEventListener("change", async () => {
        captureForm();
        uiLanguage = SUPPORTED_UI_LANGUAGES.has(uiLanguageSelect.value) ? uiLanguageSelect.value : DEFAULT_UI_LANGUAGE;
        applyI18n();
        try { await saveStorage({ uiLanguage }); } catch (e) { setStatus("saveFailed", "error"); }
    });
    targetLanguageSelect.addEventListener("change", async () => {
        targetLanguage = SUPPORTED_TARGET_LANGUAGES.has(targetLanguageSelect.value) ? targetLanguageSelect.value : DEFAULT_TARGET_LANGUAGE;
        renderPreferences();
        try { await saveStorage({ targetLanguage }); } catch (e) { setStatus("saveFailed", "error"); }
    });
    Object.entries(cards).forEach(([provider, card]) => card.addEventListener("click", () => {
        if (busy) return; captureForm(); hydrateForm(provider); setStatus("");
    }));
    [[modeLocal,"local"],[modeAi,"ai"]].forEach(([button, mode]) => button.addEventListener("click", async () => {
        if (busy || !ready) return;
        captureForm();
        if (mode === "local" && savedMode === "ai") {
            setBusy("save");
            try {
                await saveStorage({translationMode:"local"});
                savedMode = "local";
            } catch { setStatus("saveFailed","error"); return; }
            finally { setBusy(""); }
        }
        translationMode = mode; renderMode(); setStatus("");
    }));
    apiKeyVisibility.addEventListener("click", () => {
        const show = apiKeyInput.type === "password";
        apiKeyInput.type = show ? "text" : "password"; apiKeyVisibility.setAttribute("aria-pressed", show ? "true" : "false");
    });
    modelSelect.addEventListener("change", () => {
        const manual = modelSelect.value === CUSTOM_MODEL_VALUE;
        modelNameInput.value = manual ? (manualModels[currentProvider] || "") : modelSelect.value;
        apiUrlInput.value = buildUrl(currentProvider, modelNameInput.value);
        captureForm(); renderModelFields(); renderState(); setStatus("");
        if (manual) modelNameInput.focus();
    });
    [modelNameInput,apiKeyInput,apiUrlInput].forEach(el => el.addEventListener("input", () => {
        if (currentProvider !== "custom") apiUrlInput.value = buildUrl(currentProvider, modelNameInput.value.trim());
        captureForm(); renderModelFields(); renderState(); setStatus("");
    }));
    testBtn.addEventListener("click", () => saveConfiguration(true));
    saveBtn.addEventListener("click", () => saveConfiguration(false));
    clearCacheBtn.addEventListener("click", () => {
        cacheCountRevision++;
        requestWorker({ type: "cacheClear" }, reply => {
            if (reply?.ok || isStaticPreview) {
                cacheEntryCount = 0;
                renderClearCacheBtn();
                setStatus("cacheCleared", "success");
            } else setStatus("saveFailed", "error");
        });
    });
});

if (typeof module !== "undefined" && module.exports) {
    module.exports = { migrateProviderSettings, getBrowserDefaultLanguages, getBrowserLanguage, DEFAULT_UI_LANGUAGE, DEFAULT_TARGET_LANGUAGE, UI_TEXT, UI_LANGUAGES, TARGET_LANGUAGES, PRESETS, ...globalThis.POPUP_SETTINGS,
        sameProviderConfig, normalizeStoredSettings, createProviderDrafts, makeSavedProviderConfig, validateCustomEndpoint, getSafeDiagnostic };
}
