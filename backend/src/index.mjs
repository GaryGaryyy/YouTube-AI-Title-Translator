const EXTENSION_ORIGIN = 'chrome-extension://bhajnflcikmidmdalnjhknillnkaojhk';
export const METRIC_KEYS = Object.freeze([
  'localOk', 'aiOk', 'localFail', 'aiFail',
  'probeReady', 'probeNeedsDownload', 'probeUnavailable', 'probeError',
  'downloadStart', 'downloadOk', 'downloadFail', 'verifyStart', 'verifyOk', 'verifyFail',
  'auth', 'quota', 'model', 'network', 'parse', 'other', 'recovered',
]);
const FEEDBACK_CATEGORIES = new Set(['no_result', 'quality', 'slow', 'layout', 'api', 'idea', 'other']);
const UNINSTALL_REASONS = new Set(['no_result', 'quality', 'slow', 'layout', 'api', 'privacy', 'alternative', 'unused', 'other']);
const STATUSES = new Set(['new', 'reviewing', 'resolved']);
const PAGE_SIZE = 50;
const DAY_MS = 86_400_000;
const SECURITY_HEADERS = {
  'Content-Security-Policy': "default-src 'self'; script-src 'self'; style-src 'self'; connect-src 'self'; img-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'",
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'no-referrer',
  'X-Frame-Options': 'DENY',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
};

class HttpError extends Error {
  constructor(status, code) {
    super(code);
    this.status = status;
    this.code = code;
  }
}

function demand(condition, status = 400, code = 'invalid_payload') {
  if (!condition) throw new HttpError(status, code);
}

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
}

function isObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function onlyKeys(value, permitted) {
  return isObject(value) && Object.keys(value).every(key => permitted.includes(key));
}

function isVersion(value) {
  // The Chrome extension manifest uses one to four unpadded numeric components.
  return typeof value === 'string' && /^(?:0|[1-9]\d{0,4})(?:\.(?:0|[1-9]\d{0,4})){0,3}$/.test(value)
    && value.split('.').every(part => Number(part) <= 65535);
}

async function readJson(request, maxBytes = 8192) {
  demand(request.headers.get('Content-Type')?.split(';')[0].trim().toLowerCase() === 'application/json', 415, 'json_required');
  const declaredLength = request.headers.get('Content-Length');
  demand(declaredLength === null || /^\d+$/.test(declaredLength) && Number(declaredLength) <= maxBytes, 413, 'payload_too_large');
  demand(request.body, 400, 'invalid_json');

  const reader = request.body.getReader();
  const decoder = new TextDecoder('utf-8', { fatal: true });
  let length = 0;
  let body = '';
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      length += value.byteLength;
      if (length > maxBytes) {
        await reader.cancel().catch(() => {});
        throw new HttpError(413, 'payload_too_large');
      }
      body += decoder.decode(value, { stream: true });
    }
    body += decoder.decode();
    return JSON.parse(body);
  } catch (error) {
    if (error instanceof HttpError) throw error;
    throw new HttpError(400, 'invalid_json');
  } finally {
    reader.releaseLock();
  }
}

function validateMetrics(payload) {
  demand(onlyKeys(payload, ['version', 'counts']) && isVersion(payload.version));
  demand(onlyKeys(payload.counts, METRIC_KEYS));
  const counts = METRIC_KEYS.map(key => Object.hasOwn(payload.counts, key) ? payload.counts[key] : 0);
  demand(counts.every(count => Number.isInteger(count) && count >= 0 && count <= 100_000));
  const total = counts.reduce((sum, count) => sum + count, 0);
  demand(total > 0 && total <= 1_000_000);
  return counts;
}

function validateFeedback(payload) {
  demand(onlyKeys(payload, ['category', 'message', 'version', 'diagnostics']) && FEEDBACK_CATEGORIES.has(payload.category));
  const message = Object.hasOwn(payload, 'message') ? payload.message : '';
  demand(typeof message === 'string' && [...message].length <= 1000 && !/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/.test(message));
  let version = null;
  if (Object.hasOwn(payload, 'version')) {
    demand(isVersion(payload.version));
    version = payload.version;
  }
  const diagnostics = Object.hasOwn(payload, 'diagnostics') ? payload.diagnostics : null;
  if (Object.hasOwn(payload, 'diagnostics')) {
    demand(onlyKeys(diagnostics, ['version', 'mode', 'success', 'failure', 'cache', 'supported']));
    if (Object.hasOwn(diagnostics, 'version')) {
      demand(isVersion(diagnostics.version) && (!version || diagnostics.version === version));
      version = diagnostics.version;
    }
    if (Object.hasOwn(diagnostics, 'mode')) demand(['local', 'ai'].includes(diagnostics.mode));
    for (const key of ['success', 'failure', 'cache']) {
      if (Object.hasOwn(diagnostics, key)) {
        demand(Number.isInteger(diagnostics[key]) && diagnostics[key] >= 0 && diagnostics[key] <= 1_000_000);
      }
    }
    if (Object.hasOwn(diagnostics, 'supported')) demand(typeof diagnostics.supported === 'boolean');
  }
  return { version, message: message.trim(), diagnostics: diagnostics && JSON.stringify(diagnostics) };
}

function dateString(timestamp) {
  return new Date(timestamp).toISOString().slice(0, 10);
}

function windowStart(now, days) {
  return dateString(now - (days - 1) * DAY_MS);
}

function approvedOrigin(request, env, pathname) {
  const origin = request.headers.get('Origin');
  const ownOrigin = new URL(request.url).origin;
  const acceptsExtension = pathname === '/api/metrics' || pathname === '/api/feedback';
  const configured = typeof env.ALLOWED_METRICS_ORIGINS === 'string'
    ? env.ALLOWED_METRICS_ORIGINS.split(',').map(value => value.trim()).filter(Boolean) : [];
  if (pathname !== '/api/metrics' && origin === ownOrigin) return true;
  if (acceptsExtension && origin && [EXTENSION_ORIGIN, ...configured].includes(origin)) return true;
  // Some Chrome versions omit Origin for a privileged extension request. The
  // explicit custom header prevents ordinary cross-site form submissions.
  return acceptsExtension && origin === null && request.method === 'POST'
    && request.headers.get('X-Extension-Report') === '1';
}

async function rateLimit(binding, key) {
  demand(binding, 503, 'service_unavailable');
  const { success } = await binding.limit({ key });
  demand(success, 429, 'rate_limited');
}

async function requireAdmin(request, env) {
  demand(typeof env.DASHBOARD_SECRET === 'string' && env.DASHBOARD_SECRET.trim().length > 0, 503, 'admin_unavailable');
  const origin = request.headers.get('Origin');
  demand(!origin || origin === new URL(request.url).origin, 403, 'origin_not_allowed');
  await rateLimit(env.ADMIN_LIMIT, 'admin');
  const auth = request.headers.get('Authorization') || '';
  demand(auth.startsWith('Bearer ') && auth.length <= 4096, 401, 'unauthorized');
  const encoder = new TextEncoder();
  const [actual, expected] = await Promise.all([
    crypto.subtle.digest('SHA-256', encoder.encode(auth.slice(7))),
    crypto.subtle.digest('SHA-256', encoder.encode(env.DASHBOARD_SECRET)),
  ]);
  const actualBytes = new Uint8Array(actual);
  const expectedBytes = new Uint8Array(expected);
  let difference = 0;
  for (let i = 0; i < actualBytes.length; i++) difference |= actualBytes[i] ^ expectedBytes[i];
  demand(difference === 0, 401, 'unauthorized');
}

const METRIC_COLUMNS = METRIC_KEYS.join(', ');
const METRIC_SUMS = METRIC_KEYS.map(key => `SUM(${key}) AS ${key}`).join(', ');
const UPSERT_METRICS = `
  INSERT INTO daily_metrics (day, version, reports, ${METRIC_COLUMNS})
  VALUES (?, ?, 1, ${METRIC_KEYS.map(() => '?').join(', ')})
  ON CONFLICT (day, version) DO UPDATE SET reports = reports + 1,
  ${METRIC_KEYS.map(key => `${key} = ${key} + excluded.${key}`).join(', ')}
`;

async function ingest(request, env, pathname, now) {
  demand(approvedOrigin(request, env, pathname), 403, 'origin_not_allowed');
  if (request.method === 'OPTIONS') {
    demand(request.headers.get('Access-Control-Request-Method') === 'POST', 405, 'method_not_allowed');
    const requestedHeaders = (request.headers.get('Access-Control-Request-Headers') || '').toLowerCase().split(',').map(value => value.trim()).filter(Boolean);
    demand(requestedHeaders.every(value => ['content-type', 'x-extension-report'].includes(value)), 403, 'header_not_allowed');
    return new Response(null, { status: 204, headers: {
      'Access-Control-Allow-Methods': 'POST',
      'Access-Control-Allow-Headers': 'Content-Type, X-Extension-Report',
      'Access-Control-Max-Age': '600',
    } });
  }
  demand(request.method === 'POST', 405, 'method_not_allowed');
  await rateLimit(pathname === '/api/metrics' ? env.METRICS_LIMIT : env.FORMS_LIMIT, pathname);
  const payload = await readJson(request, pathname === '/api/metrics' ? 4096 : 8192);
  const day = dateString(now);
  if (pathname === '/api/metrics') {
    const values = validateMetrics(payload);
    await env.DB.prepare(UPSERT_METRICS).bind(day, payload.version, ...values).run();
  } else if (pathname === '/api/feedback') {
    const { version, message, diagnostics } = validateFeedback(payload);
    await env.DB.prepare('INSERT INTO feedback (day, version, category, message, diagnostics) VALUES (?, ?, ?, ?, ?)')
      .bind(day, version, payload.category, message, diagnostics).run();
  } else {
    demand(onlyKeys(payload, ['reason']) && UNINSTALL_REASONS.has(payload.reason));
    await env.DB.prepare(`INSERT INTO uninstall_reasons (day, reason, reports) VALUES (?, ?, 1)
      ON CONFLICT (day, reason) DO UPDATE SET reports = reports + 1`).bind(day, payload.reason).run();
  }
  return new Response(null, { status: 204 });
}

function readFilters(url, now) {
  const daysRaw = url.searchParams.get('days') ?? '30';
  demand(['7', '30', '90'].includes(daysRaw), 400, 'invalid_filter');
  const days = Number(daysRaw);
  const version = url.searchParams.get('version') || null;
  demand(version === null || isVersion(version), 400, 'invalid_filter');
  const start = windowStart(now, days);
  const end = dateString(now);
  const dayFilter = 'day >= ? AND day <= ?';
  const versionFilter = `${dayFilter}${version ? ' AND version = ?' : ''}`;
  return { days, version, start, end, dayFilter, versionFilter, dayParams: [start, end], params: version ? [start, end, version] : [start, end] };
}

function select(db, sql, params) {
  return db.prepare(sql).bind(...params);
}

async function dashboard(db, filters, now) {
  const { days, version, start, end, dayFilter, versionFilter, dayParams, params } = filters;
  const retainedStart = windowStart(now, 90);
  const statements = [
    select(db, `SELECT day, SUM(reports) AS reports, ${METRIC_SUMS} FROM daily_metrics WHERE ${versionFilter} GROUP BY day ORDER BY day`, params),
    select(db, `SELECT category, status, COUNT(*) AS reports FROM feedback WHERE ${versionFilter} GROUP BY category, status`, params),
    select(db, `SELECT reason, SUM(reports) AS reports FROM uninstall_reasons WHERE ${dayFilter} GROUP BY reason`, dayParams),
    select(db, `SELECT version FROM daily_metrics WHERE day >= ? AND day <= ?
      UNION SELECT version FROM feedback WHERE day >= ? AND day <= ? AND version IS NOT NULL ORDER BY version DESC`, [retainedStart, end, retainedStart, end]),
  ];
  const [daily, feedback, uninstall, versions] = await db.batch(statements);
  return json({ days, version, start, end, daily: daily.results, feedback: feedback.results, uninstall: uninstall.results, versions: versions.results.map(row => row.version) });
}

async function listFeedback(db, filters, url) {
  const pageRaw = url.searchParams.get('page') ?? '1';
  const status = url.searchParams.get('status') || null;
  demand(/^\d{1,6}$/.test(pageRaw) && Number(pageRaw) >= 1 && (!status || STATUSES.has(status)), 400, 'invalid_filter');
  const page = Number(pageRaw);
  const where = filters.versionFilter + (status ? ' AND status = ?' : '');
  const params = status ? [...filters.params, status] : filters.params;
  const [count, list] = await db.batch([
    select(db, `SELECT COUNT(*) AS total FROM feedback WHERE ${where}`, params),
    select(db, `SELECT id, day, version, category, message, diagnostics, status FROM feedback WHERE ${where}
      ORDER BY day DESC, id DESC LIMIT ? OFFSET ?`, [...params, PAGE_SIZE, (page - 1) * PAGE_SIZE]),
  ]);
  return json({ total: count.results[0].total, page, pageSize: PAGE_SIZE, items: list.results.map(row => ({ ...row, diagnostics: row.diagnostics && JSON.parse(row.diagnostics) })) });
}

function csvCell(value) {
  let text = String(value ?? '');
  if (/^[\t\r\n\s]*[=+\-@＝＋－＠]/.test(text)) text = `'${text}`;
  return `"${text.replaceAll('"', '""')}"`;
}

function csvResult(rows, columns, name) {
  const lines = [columns.map(csvCell).join(','), ...rows.map(row => columns.map(column => csvCell(row[column])).join(','))];
  return new Response(`\uFEFF${lines.join('\r\n')}\r\n`, { headers: {
    'Content-Type': 'text/csv; charset=utf-8',
    'Content-Disposition': `attachment; filename="${name}"`,
  } });
}

async function exportCsv(db, filters, url) {
  const kind = url.searchParams.get('kind') || 'metrics';
  const { start, end, version, versionFilter, dayFilter, params, dayParams } = filters;
  const name = `${kind}-${start}_${end}.csv`;
  if (kind === 'metrics') {
    const { results } = await select(db, `SELECT day, SUM(reports) AS reports, ${METRIC_SUMS} FROM daily_metrics WHERE ${versionFilter} GROUP BY day ORDER BY day`, params).all();
    return csvResult(results.map(row => ({ ...row, version: version || 'all' })), ['day', 'version', 'reports', ...METRIC_KEYS], name);
  }
  if (kind === 'feedback') {
    const { results } = await select(db, `SELECT day, category, status, COUNT(*) AS reports FROM feedback WHERE ${versionFilter} GROUP BY day, category, status ORDER BY day, category, status`, params).all();
    return csvResult(results.map(row => ({ ...row, version: version || 'all' })), ['day', 'version', 'category', 'status', 'reports'], name);
  }
  if (kind === 'uninstall') {
    const { results } = await select(db, `SELECT day, reason, reports FROM uninstall_reasons WHERE ${dayFilter} ORDER BY day, reason`, dayParams).all();
    return csvResult(results, ['day', 'reason', 'reports'], name);
  }
  throw new HttpError(400, 'invalid_filter');
}

async function admin(request, env, url, now) {
  await requireAdmin(request, env);
  const path = url.pathname;
  const db = env.DB;
  const detailMatch = /^\/api\/admin\/feedback\/(\d{1,15})$/.exec(path);
  if (detailMatch) {
    demand(request.method === 'PATCH', 405, 'method_not_allowed');
    const payload = await readJson(request, 1024);
    demand(onlyKeys(payload, ['status']) && STATUSES.has(payload.status));
    const id = Number(detailMatch[1]);
    const updated = await db.prepare('UPDATE feedback SET status = ? WHERE id = ? AND day >= ?')
      .bind(payload.status, id, windowStart(now, 90)).run();
    demand(updated.meta.changes > 0, 404, 'not_found');
    return new Response(null, { status: 204 });
  }
  demand(request.method === 'GET', 405, 'method_not_allowed');
  const filters = readFilters(url, now);
  if (path === '/api/admin/dashboard') return dashboard(db, filters, now);
  if (path === '/api/admin/feedback') return listFeedback(db, filters, url);
  if (path === '/api/admin/export') return exportCsv(db, filters, url);
  throw new HttpError(404, 'not_found');
}

const INGEST_PATHS = new Set(['/api/metrics', '/api/feedback', '/api/uninstall']);
const HTML_PATHS = new Map([['/dashboard', '/dashboard.html'], ['/feedback', '/feedback.html'], ['/uninstall', '/uninstall.html']]);

async function route(request, env, url, now) {
  const path = url.pathname;
  if (INGEST_PATHS.has(path)) return ingest(request, env, path, now);
  if (path.startsWith('/api/admin/')) return admin(request, env, url, now);
  if (path.startsWith('/api/')) throw new HttpError(404, 'not_found');
  demand(request.method === 'GET' || request.method === 'HEAD', 405, 'method_not_allowed');
  if (path === '/favicon.ico') return new Response(null,{status:204});
  if (path === '/') return Response.redirect(new URL('/dashboard', url), 302);
  if (HTML_PATHS.has(path)) {
    const asset = new URL(HTML_PATHS.get(path), url);
    return env.ASSETS.fetch(new Request(asset, request));
  }
  if (path.endsWith('.html') && HTML_PATHS.has(path.slice(0, -5))) {
    const destination = new URL(path.slice(0, -5), url);
    destination.search = url.search;
    return Response.redirect(destination, 302);
  }
  return env.ASSETS.fetch(request);
}

function secureResponse(response, request, env, url) {
  const headers = new Headers(response.headers);
  for (const [key, value] of Object.entries(SECURITY_HEADERS)) headers.set(key, value);
  if (url.pathname.startsWith('/api/') || url.pathname.startsWith('/dashboard')) headers.set('Cache-Control', 'no-store');
  if (INGEST_PATHS.has(url.pathname)) {
    headers.append('Vary', 'Origin');
    const origin = request.headers.get('Origin');
    if (origin && approvedOrigin(request, env, url.pathname)) headers.set('Access-Control-Allow-Origin', origin);
  }
  if (response.status === 429) headers.set('Retry-After', '60');
  return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
}

export async function purgeExpired(db, now = Date.now()) {
  const cutoff = windowStart(now, 90);
  await db.batch(['daily_metrics', 'feedback', 'uninstall_reasons'].map(table => db.prepare(`DELETE FROM ${table} WHERE day < ?`).bind(cutoff)));
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    let response;
    try {
      response = await route(request, env, url, Date.now());
    } catch (error) {
      // Avoid logging exception values, request bodies, headers or metadata.
      response = error instanceof HttpError ? json({ error: error.code }, error.status) : json({ error: 'service_unavailable' }, 503);
    }
    return secureResponse(response, request, env, url);
  },
  async scheduled(controller, env) {
    await purgeExpired(env.DB, controller.scheduledTime);
  },
};
