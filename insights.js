// No network dependency on the translation path. Local counters and the opt-in
// queue have different allowlists. Never derive the latter from historical totals.
(function (root) {
    const WEEK = 7 * 86400000;
    const REPORT_KEYS = [
        "localOk","aiOk","localFail","aiFail","probeReady","probeNeedsDownload","probeUnavailable","probeError",
        "downloadStart","downloadOk","downloadFail","verifyStart","verifyOk","verifyFail",
        "auth","quota","model","network","parse","other","recovered"
    ];
    const ACTIONS = ["welcome","showTags","bilingualOrder","skipLanguages","pause","resume","advanced",
        "reviewSeen","reviewOpened", ...REPORT_KEYS.filter(k => /^(probe|download|verify)/.test(k))];
    const ERRORS = ["local","detector","translator","notAllowed","auth","quota","model","parameter","service","empty","parse","network","unknown"];
    const TOTALS = ["successCount","failureCount","localSuccessCount","aiSuccessCount","displayCount",
        "localDisplays","aiDisplays","cacheDisplays","displayDays","recovered"];
    const count = n => Number.isSafeInteger(n) && n > 0 ? n : 0;
    const pickCounts = (input, keys) => Object.fromEntries(keys.filter(k => count(input?.[k])).map(k => [k,input[k]]));
    const increment = (obj,k) => { obj[k] = Math.min(count(obj[k])+1, Number.MAX_SAFE_INTEGER); };
    const exact = (v, keys) => v && typeof v === "object" && !Array.isArray(v) && Object.keys(v).every(k=>keys.includes(k));
    const dayKey = date => [date.getFullYear(), date.getMonth()+1, date.getDate()].map(n => String(n).padStart(2,"0")).join("-");
    const latencyBuckets = ["fast","medium","slow"];
    function sanitize(s = {}) {
        return {
            ...Object.fromEntries(TOTALS.map(k => [k,count(s[k])])),
            errorCounts: pickCounts(s.errorCounts, ERRORS), actions: pickCounts(s.actions, ACTIONS),
            lastDisplayDay: /^\d{4}-\d{2}-\d{2}$/.test(s.lastDisplayDay) ? s.lastDisplayDay : "",
            firstLatency: latencyBuckets.includes(s.firstLatency) ? s.firstLatency : "",
            localFault: s.localFault === true, aiFault: s.aiFault === true,
            reviewPromptDismissed: s.reviewPromptDismissed === true
        };
    }
    function feedbackBody(payload) {
        if (!exact(payload, ["category","message","diagnostics"]) ||
            !["no_result","quality","slow","layout","api","idea","other"].includes(payload.category)) return null;
        const body = { category:payload.category };
        if (payload.message !== undefined) {
            if (typeof payload.message !== "string" || [...payload.message].length > 1000) return null;
            body.message = payload.message.trim();
        }
        if (payload.diagnostics !== undefined) {
            const d = payload.diagnostics;
            if (!exact(d,["version","mode","success","failure","cache","supported"]) ||
                d.version !== chrome.runtime.getManifest().version || !["ai","local"].includes(d.mode) ||
                !["success","failure","cache"].every(k => Number.isInteger(d[k]) && d[k]>=0 && d[k]<=1000000) ||
                typeof d.supported !== "boolean") return null;
            body.diagnostics = d;
        }
        return body;
    }
    function create({storageCall, getConfig, cacheStats, origin = "", now = Date.now}) {
        const version = chrome.runtime.getManifest?.().version || "";
        const service = /^https:\/\/[a-z0-9.-]+$/.test(origin) || /^http:\/\/127\.0\.0\.1:\d+$/.test(origin) ? origin : "";
        let chain = Promise.resolve();
        let sending = null;
        function enqueue(task) {
            const operation = chain.then(task);
            chain = operation.catch(() => {});
            return operation;
        }
        async function post(path, data, signal) {
            const response = await fetch(service + path, {method:"POST",credentials:"omit",redirect:"error",
                cache:"no-store",referrerPolicy:"no-referrer",signal,
                headers:{"Content-Type":"application/json","X-Extension-Report":"1"},body:JSON.stringify(data)});
            return { ok: response.ok };
        }
        // At most one attempt per week, on the next extension use. Drop failed
        // batches rather than linking users via retry IDs or persisting a history.
        async function sendReport(counts) {
            const controller = new AbortController();
            sending = controller;
            const timer = setTimeout(() => controller.abort(), 8000);
            try { await post("/api/metrics", {version,counts},controller.signal); }
            catch { /* optional and best effort */ }
            finally { clearTimeout(timer); if (sending === controller) sending = null; }
        }
        function update(fn, operation) {
            if (operation === "disable" || operation === "clear") sending?.abort();
            return enqueue(async () => {
                const stored = await storageCall("get",["usageStats","sharingEnabled","reportQueue"]);
                const old = sanitize(stored.usageStats || {});
                const stats = operation === "clear" ? sanitize({ reviewPromptDismissed:old.reviewPromptDismissed }) : old;
                const enabled = !!service && (operation === "enable" || (operation !== "disable" && stored.sharingEnabled === true));
                const previous = stored.reportQueue;
                const time = now();
                const fresh = operation || !enabled || previous?.version !== version ||
                    !count(previous?.since) || previous.since > time || previous.since < time-4*WEEK;
                const queue = fresh ? {since:time,version,counts:{}} :
                    {since:previous.since,version,counts:pickCounts(previous.counts,REPORT_KEYS)};
                // A recovery report must only refer to failures in this consent window.
                queue.faults = fresh ? {} : {local:previous.faults?.local === true, ai:previous.faults?.ai === true};
                const add = key => {
                    if (!enabled || !REPORT_KEYS.includes(key)) return;
                    queue.counts[key] = Math.min(count(queue.counts[key])+1,100000);
                };
                fn(stats,add,new Date(time),queue.faults);
                const due = enabled && !operation && time-queue.since >= WEEK && Object.keys(queue.counts).length > 0;
                const patch = {usageStats:stats};
                if (operation || enabled || previous) {
                    patch.sharingEnabled = enabled;
                    patch.reportQueue = !enabled ? null : due ? {since:time,version,counts:{}} : queue;
                }
                await storageCall("set",patch);
                if (operation === "disable" || operation === "clear") sending?.abort();
                if (due) void sendReport(queue.counts);
                return {ok:true,enabled};
            });
        }
        // A returning user can open settings or a page without generating any
        // new translation counts. Never send startup as a usage event.
        function flushIfDue() {
            if (!service) return;
            return enqueue(async () => {
                const { sharingEnabled, reportQueue:q } = await storageCall("get",["sharingEnabled","reportQueue"]);
                const time = now();
                if (sharingEnabled !== true || !q || !count(q.since) || q.version !== version ||
                    q.since > time-WEEK || q.since < time-4*WEEK) return;
                const counts = pickCounts(q.counts, REPORT_KEYS);
                if (!Object.keys(counts).length) return;
                await storageCall("set", {reportQueue:{since:time, version, counts:{}}});
                void sendReport(counts);
            }).catch(() => {});
        }
        function recordUsage(engine, metrics) {
            if (!metrics.length) return Promise.resolve();
            return update((s,add,date,faults) => {
                for (const {ok,errorType} of metrics) {
                    const key = engine === "ai" ? "ai" : "local";
                    if (ok) {
                        increment(s,"successCount"); increment(s,key+"SuccessCount"); add(key+"Ok");
                        if (s[key+"Fault"]) increment(s,"recovered");
                        if (faults[key]) add("recovered");
                        faults[key] = false;
                        s[key+"Fault"] = false;
                    } else {
                        const error = ERRORS.includes(errorType) ? errorType : "unknown";
                        s[key+"Fault"] = true;
                        faults[key] = true;
                        increment(s,"failureCount"); increment(s.errorCounts,error); add(key+"Fail");
                        add(["auth","quota","model","network","parse"].includes(error) ? error : "other");
                    }
                }
            });
        }
        async function diagnostic(feedback) {
            await chain;
            const [config,cache,stored] = await Promise.all([getConfig(),cacheStats(),storageCall("get",["usageStats"])]);
            const stats = sanitize(stored.usageStats || {});
            if (feedback) return {ok:true,diagnostics:{version,mode:config.translationMode,
                success:Math.min(1000000,stats.successCount),failure:Math.min(1000000,stats.failureCount),cache:cache.totalEntries}};
            const usageStats = { ...pickCounts(stats,TOTALS),successCount:stats.successCount,failureCount:stats.failureCount,
                errorCounts:stats.errorCounts,firstLatency:stats.firstLatency,displayDays:stats.displayDays,
                controls:pickCounts(stats.actions,["showTags","bilingualOrder","skipLanguages","advanced","pause","resume"]) };
            return {ok:true,version,config:{enabled:config.enabled,translationMode:config.translationMode,configured:config.configured},
                cacheEntries:cache.totalEntries,usageStats};
        }
        function action(name) {
            return update((stats,add) => {
                increment(stats.actions,name);
                add(name);
                if (name === "reviewOpened" || name === "reviewSeen") stats.reviewPromptDismissed = true;
            });
        }
        function handle(msg,sender) {
            const reject = () => Promise.resolve({ok:false});
            if (msg?.type === "recordDisplay") {
                if (!exact(msg,["type","engine","cached","latency"]) || !["ai","local"].includes(msg.engine) ||
                    typeof msg.cached !== "boolean" || (msg.latency !== undefined && !latencyBuckets.includes(msg.latency))) return reject();
                return update((s,add,date) => {
                    increment(s,"displayCount"); increment(s,msg.engine+"Displays");
                    if (msg.cached) increment(s,"cacheDisplays");
                    if (s.displayCount === 1) s.firstLatency = msg.latency || "";
                    const today = dayKey(date);
                    if (s.lastDisplayDay !== today) { increment(s,"displayDays"); s.lastDisplayDay = today; }
                });
            }
            // A tab may be an extension page (welcome, feedback) or a YouTube content script.
            const internal = sender?.url ? sender.url.startsWith(chrome.runtime.getURL("")) : !sender?.tab;
            if (!internal) return;
            switch (msg?.type) {
            case "recordAction":
                return exact(msg,["type","action"]) && ACTIONS.includes(msg.action) ? action(msg.action) : reject();
            case "setSharing":
                if (typeof msg.enabled !== "boolean" || (msg.enabled && !service)) return reject();
                return update(()=>{},msg.enabled ? "enable" : "disable");
            case "clearUsage": return update(()=>{},"clear");
            case "dismissReviewPrompt": return update(s=>{s.reviewPromptDismissed=true;});
            case "getDiagnostics": return diagnostic(false);
            case "feedbackPreview": return diagnostic(true);
            case "submitFeedback": {
                const body = feedbackBody(msg.payload);
                return body && service ? post("/api/feedback", body, AbortSignal.timeout(12000)) : reject();
            }
            }
        }
        function registerUninstall() {
            try { chrome.runtime.setUninstallURL?.(service ? service+"/uninstall" : "")?.catch?.(()=>{}); }
            catch { /* unsupported browser */ }
        }
        return {recordUsage,action,handle,registerUninstall,flushIfDue};
    }
    root.TitleInsights = {create,sanitize};
    if (typeof module !== "undefined" && module.exports) module.exports = root.TitleInsights;
})(globalThis);
