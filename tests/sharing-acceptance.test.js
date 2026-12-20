const { test } = require('node:test');
const assert = require('node:assert/strict');
const { createRuntime } = require('./runtime-harness');

const WEEK = 7 * 24 * 60 * 60 * 1000;
const recordFailure = { type: 'recordLocalMetric', ok: false, errorType: 'translator' };
const recordSuccess = { type: 'recordLocalMetric', ok: true };
const consent = enabled => ({ type: 'setSharing', enabled });

function fixture() {
    let time = Date.now();
    const reports = [];
    const worker = createRuntime('background.js', {
        extra: {
            Date: class extends Date { static now() { return time; } },
            AbortSignal, AbortController,
            TRANSLATOR_SERVICE: 'https://sharing-qa.invalid',
            fetch: async (url, options) => {
                reports.push({ url, body: JSON.parse(options.body) });
                return { ok: true };
            }
        }
    });
    return { ...worker, reports, advance: ms => { time += ms; } };
}

test('declining and later enabling sharing never backfill prior failures or settings actions', async () => {
    const worker = fixture();
    await worker.send(consent(false));
    await worker.send(recordFailure);
    await worker.send({ type: 'recordAction', action: 'showTags' });
    worker.advance(WEEK);
    await worker.send(recordFailure);
    assert.equal(worker.reports.length, 0);
    assert.equal(worker.data.reportQueue, null);

    await worker.send(consent(true));
    await worker.send(recordSuccess);
    worker.advance(WEEK);
    await worker.send(recordSuccess);
    const [report] = worker.reports.filter(report => report.url.endsWith('/api/metrics'));
    assert.ok(report);
    assert.equal(report.body.counts.localFail ?? 0, 0);
    assert.equal(report.body.counts.recovered ?? 0, 0);
    assert.equal(report.body.counts.showTags ?? 0, 0);
});

test('clearing local stats discards pending report, keeps consent and review dismissal', async () => {
    const worker = fixture();
    await worker.send(consent(true));
    await worker.send(recordFailure);
    await worker.send({ type: 'dismissReviewPrompt' });
    worker.advance(WEEK - 1);
    await worker.send({ type: 'clearUsage' });
    assert.equal(worker.data.sharingEnabled, true);
    assert.equal(worker.data.usageStats.failureCount, 0);
    assert.equal(worker.data.usageStats.reviewPromptDismissed, true);
    assert.equal(worker.data.reportQueue.counts.localFail ?? 0, 0);
    assert.equal(worker.reports.length, 0);

    worker.advance(WEEK);
    await worker.send(recordSuccess);
    const [report] = worker.reports.filter(report => report.url.endsWith('/api/metrics'));
    assert.ok(report);
    assert.equal(report.body.counts.localOk, 1);
    assert.equal(report.body.counts.localFail ?? 0, 0);
    assert.equal(report.body.counts.recovered ?? 0, 0);
    await worker.send(consent(false));
    assert.equal(worker.data.reportQueue, null);
});

test('feedback requires its own explicit submission and is independent of reliability sharing', async () => {
    const worker = fixture();
    const extension = { tab: {}, url: 'chrome-extension://test/backend/public/feedback.html' };
    await worker.send(consent(false));
    const preview = await worker.send({ type: 'feedbackPreview' }, extension);
    assert.equal(preview.ok, true);
    assert.equal(worker.reports.length, 0);

    const result = await worker.send({ type: 'submitFeedback', payload: { category: 'layout' } }, extension);
    assert.equal(result.ok, true);
    const [report] = worker.reports;
    assert.ok(report.url.endsWith('/api/feedback'));
    assert.deepEqual(report.body, { category: 'layout' });
    assert.equal(worker.data.sharingEnabled, false);
    assert.equal(worker.data.reportQueue, null);
});

test('returning via the popup or a YouTube page flushes a due opt-in report only once without a visit event', async () => {
    for (const type of ['getPageBootstrap','migrateSettings']) {
        const w = fixture();
        await w.send(consent(true));
        await w.send(recordSuccess);
        w.data.reportQueue.counts.url = 'must-not-leave-device';
        w.advance(WEEK - 1);
        await w.send({type});
        assert.equal(w.reports.length,0);
        w.advance(1);
        await Promise.all([w.send({type}),w.send({type})]);
        await w.send({type:'getDiagnostics'});
        assert.deepEqual(w.reports.map(r=>r.body.counts),[{localOk:1}]);
        await w.send(consent(false));
        w.advance(WEEK);
        await w.send({type});
        assert.equal(w.reports.length,1);
    }
});
