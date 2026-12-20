// The welcome page and popup share provider metadata, endpoint rules, and the
// service worker's testTranslation path. Never hydrate a draft with a saved key.
(function (root) {
    const { PRESETS, validateCustomEndpoint, testFailKey, migrateProviderSettings } = root.GaryShared;
    const hints = {
        "zh-Hans":["自定义","如何选择模型？","翻译视频标题建议使用轻量模型，如 GPT-6 Luna 或 DeepSeek-V4.1 Flash，响应快、费用低。"],
        en:["Custom","Which model should I use?","For fast, low-cost title translation, choose a lightweight model such as GPT-6 Luna or DeepSeek-V4.1 Flash."],
        ja:["カスタム","モデルの選び方","動画タイトルの翻訳には、高速で低コストな GPT-6 Luna や DeepSeek-V4.1 Flash などの軽量モデルがおすすめです。"],
        ko:["사용자 지정","모델을 어떻게 선택하나요?","동영상 제목 번역에는 빠르고 저렴한 GPT-6 Luna 또는 DeepSeek-V4.1 Flash 같은 경량 모델을 권장합니다."],
        th:["กำหนดเอง","เลือกโมเดลอย่างไร","แนะนำโมเดลขนาดเล็ก เช่น GPT-6 Luna หรือ DeepSeek-V4.1 Flash ที่แปลชื่อวิดีโอได้เร็วและประหยัด"],
        es:["Personalizado","¿Qué modelo elegir?","Para traducir títulos de forma rápida y económica, usa un modelo ligero como GPT-6 Luna o DeepSeek-V4.1 Flash."],
        fr:["Personnalisé","Quel modèle choisir ?","Pour traduire les titres rapidement et à moindre coût, choisissez un modèle léger comme GPT-6 Luna ou DeepSeek-V4.1 Flash."],
        de:["Benutzerdefiniert","Welches Modell wählen?","Für schnelle, günstige Titelübersetzungen empfehlen wir ein kleines Modell wie GPT-6 Luna oder DeepSeek-V4.1 Flash."],
        pt:["Personalizado","Qual modelo escolher?","Para traduzir títulos com rapidez e baixo custo, use um modelo leve como GPT-6 Luna ou DeepSeek-V4.1 Flash."],
        id:["Kustom","Bagaimana memilih model?","Untuk menerjemahkan judul dengan cepat dan hemat, gunakan model ringan seperti GPT-6 Luna atau DeepSeek-V4.1 Flash."],
        vi:["Tùy chỉnh","Nên chọn mô hình nào?","Để dịch tiêu đề nhanh với chi phí thấp, hãy chọn mô hình nhẹ như GPT-6 Luna hoặc DeepSeek-V4.1 Flash."],
        ru:["Свой сервер","Как выбрать модель?","Для быстрого и недорогого перевода заголовков подойдёт лёгкая модель, например GPT-6 Luna или DeepSeek-V4.1 Flash."],
        ar:["مخصص","كيف تختار النموذج؟","لترجمة عناوين الفيديو بسرعة وتكلفة منخفضة، اختر نموذجًا خفيفًا مثل GPT-6 Luna أو DeepSeek-V4.1 Flash."],
        hi:["कस्टम","मॉडल कैसे चुनें?","वीडियो शीर्षकों के तेज़ और कम खर्च वाले अनुवाद के लिए GPT-6 Luna या DeepSeek-V4.1 Flash जैसा हल्का मॉडल चुनें।"]
    };
    root.bindWelcomeAi = function (doc, api, getState, sampleFor, action, refreshTrial) {
        const el = id => doc.getElementById(id);
        const vendor = el("vendor"), models = el("models"), manual = el("manualModel");
        const endpoint = el("endpoint"), key = el("quickKey"), status = el("aiStatus");
        const save = el("saveAi"), local = el("useLocal");
        const controls = [vendor, models, manual, endpoint, key, save, local, el("targetLanguage"), el("uiLanguageSelect")];
        const available = !!(api?.runtime?.id && api?.storage?.local);
        let busy = false;
        let verified = null;
        function displayMode() {
            const ai = !!verified;
            el("localTrialRow").hidden = ai;
            el("localNote").parentElement.hidden = ai;
            if (ai) {
                el("packLine").hidden = true;
                el("exampleTranslated").hidden = false;
                el("afterLabel").textContent = getState().copy.afterLabel;
                const sameTarget = verified.targetLanguage === getState().targetLanguage;
                el("previewBadge").textContent = copy().modeAi + " · " + (sameTarget ? verified.model : getState().copy.previewBadgeExample);
                el("previewBadge").dataset.state = sameTarget ? "live" : "example";
                el("afterCard").dataset.live = sameTarget ? "ready" : "";
                if (sameTarget) el("exampleTranslated").textContent = verified.translation;
            }
        }
        const copy = () => root.POPUP_REVIEW_TEXT[getState().uiLanguage];
        function show(message = "", error = false, field) {
            status.textContent = message;
            status.toggleAttribute("data-error", error);
            for (const input of [key, manual, endpoint]) input.removeAttribute("aria-invalid");
            if (field) {
                field.setAttribute("aria-invalid","true");
                field.focus();
            }
        }
        function lock(value) {
            busy = value;
            for (const control of controls) control.disabled = value;
            if (!available) key.disabled = save.disabled = local.disabled = true;
        }
        function render() {
            const t = copy(), {uiLanguage, copy: welcome} = getState();
            const [customName, title, body] = hints[uiLanguage];
            const custom = vendor.value === "custom";
            const previous = models.value;
            const options = PRESETS[vendor.value].models.map(m =>
                new Option(m.tier ? m.name + " · " + t[m.tier] : m.name, m.id));
            models.replaceChildren(...options);
            if (options.some(o => o.value === previous)) models.value = previous;
            el("presetField").hidden = custom;
            el("modelField").hidden = el("urlField").hidden = !custom;
            for (const [id, value] of Object.entries({
                customOption:customName, providerLabel:t.providerTitle, modelLabel:t.modelVersionLabel,
                manualLabel:t.modelIdLabel, endpointLabel:t.apiEndpointLabel, tipTitle:title, tipBody:body,
                aiNote:welcome.aiNote,
                saveAi:t.testAndSave, useLocal:uiLanguage === "zh-Hans" ? "使用本机翻译" : t.modeLocal
            })) el(id).textContent = value;
            manual.placeholder = t.examplePlaceholder.replace("{value}", "qwen3.8");
            key.placeholder = t.apiKeyPlaceholder;
            lock(busy);
            show();
            displayMode();
        }
        vendor.addEventListener("change", () => { key.value = ""; render(); });
        endpoint.addEventListener("input", () => { key.value = ""; show(); });
        for (const control of [models, manual, key]) control.addEventListener("input", () => show());
        local.addEventListener("click", async () => {
            if (busy || !available) return;
            lock(true);
            try {
                await api.storage.local.set({translationMode:"local"});
                key.value = "";
                verified = null;
                displayMode();
                refreshTrial();
                show(copy().modeLocal + " · " + getState().copy.saved);
            } catch { show(copy().saveFailed, true); }
            finally { lock(false); }
        });
        save.addEventListener("click", async () => {
            if (busy || !available) return;
            const provider = vendor.value, custom = provider === "custom", t = copy();
            const model = custom ? manual.value.trim() : models.value;
            if (!model) return show(t.modelRequired, true, custom ? manual : models);
            const apiUrl = custom ? endpoint.value.trim() : PRESETS[provider].url;
            const check = validateCustomEndpoint(apiUrl);
            if (!check.ok) return show(t[check.key], true, endpoint);
            if (!key.value.trim()) return show(t.keyRequired, true, key);
            const {targetLanguage, copy: welcome} = getState();
            const text = sampleFor(targetLanguage, welcome).source;
            const config = { apiUrl, apiKey:key.value.trim(), model };
            lock(true);
            show(t.testingConfig);
            try {
                if (custom) {
                    const origin = check.url.protocol + "//" + check.url.hostname + "/*";
                    const granted = await api.permissions.request({origins:[origin]}).catch(() => false);
                    if (!granted) return show(t.permissionDenied, true);
                }
                action("verifyStart");
                const reply = await api.runtime.sendMessage({
                    type:"testTranslation", text, config:{...config, targetLanguage}
                }).catch(() => ({ok:false, error:{type:"extension"}}));
                const translated = reply?.result?.translatedTitle;
                if (!reply?.ok || typeof translated !== "string" || !translated.trim() || translated.trim() === text.trim()) {
                    action("verifyFail");
                    return show(t[testFailKey(reply?.error || {type:"parse"})], true);
                }
                action("verifyOk");
                // Merge the latest settings after the test so other providers and archived keys survive.
                const stored = await api.storage.local.get(["providerConfigs","selectedProvider","customApiKey",
                    "customApiUrl","customModel","retiredProviderConfigs"]);
                const {stored: normalized, updates} = migrateProviderSettings(stored);
                const providerConfigs = {...normalized.providerConfigs, [provider]:{...config, testedAt:Date.now()}};
                await api.storage.local.set({...updates, providerConfigs, selectedProvider:provider, translationMode:"ai",
                    customApiUrl:config.apiUrl, customApiKey:config.apiKey, customModel:model, providerMigrationPending:false});
                key.value = "";
                verified = {targetLanguage, model:custom ? model : models.selectedOptions[0].textContent.split(" · ")[0],
                    translation:translated.trim()};
                displayMode();
                show(t.verifiedSaved);
            } catch { show(t.saveFailed, true); }
            finally { lock(false); }
        });
        render();
        return { render, displayMode, clearStatus: () => show() };
    };
})(globalThis);
