(function (root, factory) {
    const shared = factory();
    if (typeof module !== "undefined" && module.exports) module.exports = shared;
    else root.GaryShared = shared;
})(globalThis, function () {
    const SUPPORTED_TARGET_LANGUAGES = new Set([
        "zh-Hans", "zh-Hant", "en", "ja", "ko", "th", "es", "fr", "de", "pt", "id", "vi"
    ]);
    const SUPPORTED_UI_LANGUAGES = new Set([
        "zh-Hans", "en", "ja", "ko", "th", "es", "fr", "de", "pt", "id", "vi", "ru", "ar", "hi"
    ]);

    // Chrome can leave create() pending indefinitely during component downloads.
    // Let the user retry and release any engine Chrome finishes after the deadline.
    function waitForLocalEngine(creation) {
        return new Promise((resolve, reject) => {
            let expired = false;
            const timer = setTimeout(() => {
                expired = true;
                reject(Object.assign(new Error("Language pack timeout"), { name: "TimeoutError" }));
            }, 120000);
            Promise.resolve(creation).then(engine => {
                clearTimeout(timer);
                if (expired) {
                    try { engine?.destroy?.(); } catch { /* already closed */ }
                } else resolve(engine);
            }, error => {
                clearTimeout(timer);
                reject(error);
            });
        });
    }

    const PRESETS = {
        openai: {
            url: "https://api.openai.com/v1/chat/completions",
            helpUrl: "https://platform.openai.com/api-keys",
            models: [
                { id: "gpt-6-luna", name: "GPT-6 Luna", tier: "tierRecommended" },
                { id: "gpt-6.1-terra", name: "GPT-6.1 Terra", tier: "" },
                { id: "gpt-6.1-sol", name: "GPT-6.1 Sol", tier: "" }
            ]
        },
        anthropic: {
            url: "https://api.anthropic.com/v1/messages",
            helpUrl: "https://console.anthropic.com/settings/keys",
            models: [
                { id: "claude-haiku-5-5", name: "Claude Haiku 5.5", tier: "tierRecommended" },
                { id: "claude-sonnet-5-5", name: "Claude Sonnet 5.5", tier: "" },
                { id: "claude-opus-5-5", name: "Claude Opus 5.5", tier: "" }
            ]
        },
        deepseek: {
            url: "https://api.deepseek.com/chat/completions",
            helpUrl: "https://platform.deepseek.com/api_keys",
            models: [
                { id: "deepseek-flash", name: "DeepSeek V4.1 Flash", tier: "tierRecommended" },
                { id: "deepseek-v4-pro", name: "DeepSeek V4 Pro", tier: "" }
            ]
        },
        custom: {
            url: "",
            helpUrl: "https://github.com/GaryGaryyy/YouTube-AI-Title-Translator#custom-endpoint",
            models: []
        }
    };

    function validateCustomEndpoint(url) {
        let parsed;
        try { parsed = new URL(url); } catch (e) { return { ok: false, key: "endpointInvalid" }; }
        const localHttp = parsed.protocol === "http:" && ["localhost", "127.0.0.1", "[::1]"].includes(parsed.hostname);
        if ((parsed.protocol !== "https:" && !localHttp) || parsed.username || parsed.password) {
            return { ok: false, key: "endpointHttps" };
        }
        return { ok: true, url: parsed };
    }

    function testFailKey(error) {
        const type = error && error.type;
        return { auth:"testFailAuth", quota:"testFailQuota", model:"testFailModel", parameter:"testFailParameter",
            extension:"testFailExtension", parse:"testFailResponse", empty:"testFailEmpty", network:"testFailNetwork", service:"testFailService" }[type] || "testFailed";
    }

    const RETIRED_PROVIDERS = ["google", "minimax", "zhipu", "kimi"];

    // 用户从未保存过语言时，跟随浏览器界面语言；识别不了的语言回落英文。
    function getBrowserDefaultLanguages(browserLanguage) {
        const raw = String(browserLanguage || "").toLowerCase().replace(/_/g, "-");
        const base = raw.split("-")[0];
        if (base === "zh") {
            return { uiLanguage: "zh-Hans", targetLanguage: /-(hant|tw|hk|mo)(-|$)/.test(raw) ? "zh-Hant" : "zh-Hans" };
        }
        return {
            uiLanguage: SUPPORTED_UI_LANGUAGES.has(base) ? base : "en",
            targetLanguage: SUPPORTED_TARGET_LANGUAGES.has(base) ? base : "en"
        };
    }

    function getBrowserLanguage(chromeApi = globalThis.chrome) {
        try { return chromeApi?.i18n?.getUILanguage() || ""; } catch (e) { return ""; }
    }

    function migrateProviderSettings(result) {
        // 只改写明确下线的旧预设 ID；用户手动填写的模型名原样保留。
        const removedModels = {
            openai: { "gpt-6-astra": "gpt-6-luna" },
            anthropic: { "claude-haiku-4-5-20251001": "claude-haiku-5-5", "claude-fable-5-1": "claude-haiku-5-5" }
        };
        const stored = Object.assign({}, result);
        const configs = Object.fromEntries(Object.entries(result.providerConfigs || {}).map(([id, cfg]) => [id, Object.assign({}, cfg)]));
        let provider = result.selectedProvider || "deepseek";
        if (!result.providerConfigs && result.customApiKey) {
            configs[provider] = { apiKey:result.customApiKey, apiUrl:result.customApiUrl, model:result.customModel };
        }
        const updates = {};
        if (RETIRED_PROVIDERS.includes(provider)) {
            if (!Object.prototype.hasOwnProperty.call(configs, "custom")) {
                const old = configs[provider] || {};
                configs.custom = { apiKey:old.apiKey || "", apiUrl:provider === "google" ? "" : old.apiUrl || "", model:old.model || "" };
            }
            provider = "custom";
            Object.assign(updates, { selectedProvider:provider, providerMigrationPending:true,
                customApiKey:configs.custom.apiKey || "", customApiUrl:configs.custom.apiUrl || "", customModel:configs.custom.model || "" });
        }
        // 下线服务商的配置（含 Key）归档保留，不参与翻译，也不丢弃。
        const archived = Object.assign({}, result.retiredProviderConfigs || {});
        let archivedChanged = false;
        for (const id of RETIRED_PROVIDERS) {
            if (configs[id]) { archived[id] = configs[id]; archivedChanged = true; }
            delete configs[id];
        }
        if (archivedChanged) updates.retiredProviderConfigs = archived;
        for (const [id, map] of Object.entries(removedModels)) {
            const next = configs[id] && Object.prototype.hasOwnProperty.call(map, configs[id].model) ? map[configs[id].model] : null;
            if (next) {
                configs[id].model = next;
                delete configs[id].testedAt;
                if (id === provider) updates.customModel = next;
            }
        }
        if (JSON.stringify(configs) !== JSON.stringify(result.providerConfigs || {}) || updates.selectedProvider) updates.providerConfigs = configs;
        Object.assign(stored, updates);
        return { stored, updates };
    }

    function getModelBatchSize(modelId) {
        const model = String(modelId || "").toLowerCase();
        if ((model.includes("m2.7") && !model.includes("highspeed")) ||
            model.includes("thinking") || model.includes("reason")) return 4;
        if (["flash", "highspeed", "turbo", "haiku", "deepseek"].some(part => model.includes(part))) return 8;
        return 6;
    }

    function isChineseLanguage(code) {
        return code === "zh-Hans" || code === "zh-Hant";
    }

    function normalizeSkipLanguages(skipLanguages) {
        if (!Array.isArray(skipLanguages)) return [];
        const codes = new Set(skipLanguages.filter(code => SUPPORTED_TARGET_LANGUAGES.has(code)));
        if (codes.has("zh-Hans") || codes.has("zh-Hant")) {
            codes.add("zh-Hans");
            codes.add("zh-Hant");
        }
        return [...codes].sort();
    }

    function getDisplayPreferences(stored, translationMode) {
        const showTags = translationMode === "local" ? false : stored.showTags !== false;
        return {
            showTags,
            bilingualOrder: stored.bilingualOrder === "original-first" ? "original-first" : "translated-first",
            skipLanguages: normalizeSkipLanguages(stored.skipLanguages)
        };
    }

    function getAiCacheScope(stored, provider, active) {
        const revision = stored.customEndpointCacheRevision?.revision;
        // The initial revision keeps v8.2 cache keys usable. Later endpoints get separate keys.
        return JSON.stringify(provider === "custom" && Number.isSafeInteger(revision) && revision > 0
            ? [provider, active.model, revision] : [provider, active.model]);
    }

    function buildPublicConfig(stored, browserLanguage) {
        const normalized = migrateProviderSettings(stored).stored;
        const provider = normalized.selectedProvider || "deepseek";
        const active = normalized.providerConfigs?.[provider];
        const translationMode = ["local", "ai"].includes(normalized.translationMode)
            ? normalized.translationMode : (active?.apiKey ? "ai" : "local");
        const configured = translationMode === "ai" && !normalized.providerMigrationPending &&
            !!(active?.apiKey && active.apiUrl && active.model);
        const defaults = getBrowserDefaultLanguages(browserLanguage);
        return {
            enabled: normalized.enabled !== false,
            translationMode,
            configured,
            batchSize: getModelBatchSize(active?.model),
            cacheScope: configured ? getAiCacheScope(normalized, provider, active) : "",
            targetLanguage: SUPPORTED_TARGET_LANGUAGES.has(stored.targetLanguage) ? stored.targetLanguage : defaults.targetLanguage,
            uiLanguage: SUPPORTED_UI_LANGUAGES.has(stored.uiLanguage) ? stored.uiLanguage : defaults.uiLanguage,
            ...getDisplayPreferences(stored, translationMode)
        };
    }

    return {
        waitForLocalEngine, PRESETS, validateCustomEndpoint, testFailKey,
        SUPPORTED_TARGET_LANGUAGES, SUPPORTED_UI_LANGUAGES, RETIRED_PROVIDERS,
        isChineseLanguage, normalizeSkipLanguages,
        getBrowserDefaultLanguages, getBrowserLanguage, migrateProviderSettings, getModelBatchSize, getDisplayPreferences, getAiCacheScope, buildPublicConfig
    };
});
