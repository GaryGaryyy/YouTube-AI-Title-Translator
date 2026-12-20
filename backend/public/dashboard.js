'use strict';

const $ = id => document.getElementById(id);
const numberFormat = new Intl.NumberFormat('zh-CN');
const format = value => numberFormat.format(Number(value) || 0);
const statuses = { new: '待处理', reviewing: '处理中', resolved: '已解决' };
const feedbackCategories = {
  no_result: '没有翻译结果', quality: '翻译质量', slow: '速度较慢', layout: '界面和布局',
  api: 'AI 服务与配置', idea: '功能建议', other: '其他',
};
const uninstallReasons = {
  no_result: '没有翻译结果', quality: '翻译质量', slow: '速度较慢', layout: '界面和布局',
  api: 'AI 服务与配置', privacy: '隐私顾虑', alternative: '改用其他工具', unused: '不再需要', other: '其他',
};
const labels = {
  version: '版本', mode: '模式', success: '成功', failure: '失败', cache: '缓存', supported: '提供本机 API',
};
const colors = { ready: 'bar-success', warning: 'bar-warning', danger: 'bar-danger' };
let secret = '';
let days = 30;
let version = '';
let page = 1;
let status = '';
let dashboardData = null;
let requestSequence = 0;
let feedbackSequence = 0;

function node(tag, text, className) {
  const element = document.createElement(tag);
  if (text !== undefined) element.textContent = text;
  if (className) element.className = className;
  return element;
}

function svgNode(tag, attributes = {}, text) {
  const element = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [key, value] of Object.entries(attributes)) element.setAttribute(key, String(value));
  if (text !== undefined) element.textContent = text;
  return element;
}

function filterParams(extra = {}) {
  const params = new URLSearchParams({ days: String(days), ...extra });
  if (version) params.set('version', version);
  return params;
}

async function api(path, options = {}) {
  const headers = { Authorization: `Bearer ${secret}`, ...(options.headers || {}) };
  const response = await fetch(path, { ...options, headers, cache: 'no-store', credentials: 'omit', referrerPolicy: 'no-referrer' });
  if (!response.ok) {
    const error = new Error('request_failed');
    error.status = response.status;
    throw error;
  }
  return response;
}

function errorMessage(error) {
  if (error.status === 401) return '访问密钥无效或已失效，请重新登录。';
  if (error.status === 429) return '请求过于频繁，请稍后再试。';
  if (error.status === 503) return '数据服务尚未配置或暂时不可用，请稍后重试。';
  return '暂时无法读取或更新数据，请重试。';
}

function showDashboardError(error) {
  if (error.status === 401) {
    lock(errorMessage(error));
    return;
  }
  $('dashboard-error').textContent = errorMessage(error);
  $('dashboard-error').hidden = false;
}

function lock(message = '') {
  secret = '';
  dashboardData = null;
  requestSequence++;
  feedbackSequence++;
  $('dashboard-error').hidden = true;
  $('app').hidden = true;
  $('login-view').hidden = false;
  $('secret').value = '';
  $('login-error').textContent = message;
  $('feedback-list').replaceChildren();
  $('secret').focus();
}

function sum(data, key) {
  return data.reduce((total, row) => total + (Number(row[key]) || 0), 0);
}

function sumBy(data, key, match) {
  return sum(data.filter(row => row[key] === match), 'reports');
}

function percent(success, total) {
  return total ? `${(success * 100 / total).toFixed(1)}%` : '—';
}

function renderBar(target, rows) {
  const limit = Math.max(1, ...rows.map(row => row[1]));
  const list = rows.map(([label, value, color]) => {
    const row = node('div', undefined, 'bar-row');
    const track = svgNode('svg', { class: 'bar-track', viewBox: '0 0 100 8', preserveAspectRatio: 'none', 'aria-hidden': 'true' });
    track.append(svgNode('rect', { x: 0, y: 0, width: value * 100 / limit, height: 8, rx: 1, class: colors[color] || '' }));
    row.append(node('span', label), track, node('span', format(value), 'bar-number'));
    return row;
  });
  $(target).replaceChildren(...list);
}

function renderMode(title, success, failure) {
  const total = success + failure;
  const card = node('div', undefined, 'mode-card');
  const heading = node('div', undefined, 'mode-heading');
  heading.append(node('h4', title), node('strong', percent(success, total)));
  const track = svgNode('svg', { class: 'bar-track', viewBox: '0 0 100 8', preserveAspectRatio: 'none', 'aria-hidden': 'true' });
  if (total) {
    track.append(svgNode('rect', { width: 100, height: 8, class: 'bar-danger' }));
    track.append(svgNode('rect', { width: 100 * success / total, height: 8, class: 'bar-success' }));
  }
  const text = `成功 ${format(success)}　失败 ${format(failure)}${total > 0 && total < 20 ? '　· 小样本' : ''}`;
  card.append(heading, track, node('p', text));
  return card;
}

function datesBetween(start, end) {
  const result = [];
  for (let day = Date.parse(`${start}T00:00:00Z`); day <= Date.parse(`${end}T00:00:00Z`); day += 86_400_000) {
    result.push(new Date(day).toISOString().slice(0, 10));
  }
  return result;
}

function axisLimit(maximum) {
  if (maximum <= 4) return 4;
  const unit = 10 ** Math.floor(Math.log10(maximum));
  return Math.ceil(maximum / unit) * unit;
}

function chart(target, dateLabels, series) {
  const container = $(target);
  if (!dateLabels.length || series.every(values => values.every(value => value === 0))) {
    container.replaceChildren(node('p', '该时段暂无相关事件。', 'empty-state'));
    return;
  }
  const width = Math.max(280, Math.round(container.clientWidth));
  const height = 214;
  const maximum = axisLimit(Math.max(...series.flat()));
  const left = Math.max(35, format(maximum).length * 7 + 8);
  const right = width - 14;
  const top = 12;
  const bottom = height - 32;
  const plotWidth = right - left;
  const x = i => left + i / Math.max(dateLabels.length - 1, 1) * plotWidth;
  const y = value => bottom - value / maximum * (bottom - top);
  const graphic = svgNode('svg', { viewBox: `0 0 ${width} ${height}`, 'aria-hidden': 'true' });
  for (let i = 0; i <= 4; i++) {
    const value = maximum * i / 4;
    const rowY = y(value);
    graphic.append(svgNode('line', { x1: left, x2: right, y1: rowY, y2: rowY, class: 'chart-grid-line' }));
    graphic.append(svgNode('text', { x: left - 7, y: rowY + 4, 'text-anchor': 'end', class: 'chart-label' }, format(value)));
  }
  const tickCount = Math.min(dateLabels.length, Math.floor(plotWidth / 65) + 1, 10);
  for (let i = 0; i < tickCount; i++) {
    const index = Math.round(i * (dateLabels.length - 1) / Math.max(1, tickCount - 1));
    const label = dateLabels[index].slice(5);
    graphic.append(svgNode('text', { x: x(index), y: height - 5, 'text-anchor': i === 0 ? 'start' : i === tickCount - 1 ? 'end' : 'middle', class: 'chart-label' }, label));
  }
  series.forEach((values, index) => {
    const points = values.map((value, i) => `${x(i)},${y(value)}`).join(' ');
    if (series.length === 1) {
      graphic.append(svgNode('polygon', { points: `${left},${bottom} ${points} ${right},${bottom}`, class: 'chart-area' }));
    }
    graphic.append(svgNode('polyline', { points, class: `chart-series${index === 1 ? ' failure' : ''}` }));
  });
  container.replaceChildren(graphic);
  const summary = series.map(values => format(values.reduce((total, value) => total + value, 0))).join(' / ');
  container.setAttribute('aria-label', target === 'reports-chart' ? `运行报告总计 ${summary}` : `翻译成功和失败总计 ${summary}`);
}

function renderCharts(data) {
  if (!data) return;
  const dates = datesBetween(data.start, data.end);
  const byDate = new Map(data.daily.map(row => [row.day, row]));
  const reports = dates.map(day => Number(byDate.get(day)?.reports) || 0);
  const successes = dates.map(day => sum([byDate.get(day) || {}], 'localOk') + sum([byDate.get(day) || {}], 'aiOk'));
  const failures = dates.map(day => sum([byDate.get(day) || {}], 'localFail') + sum([byDate.get(day) || {}], 'aiFail'));
  chart('reports-chart', dates, [reports]);
  chart('translation-chart', dates, [successes, failures]);
}

function versionsSort(first, second) {
  const a = first.split('.').map(Number);
  const b = second.split('.').map(Number);
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    const difference = (b[i] || 0) - (a[i] || 0);
    if (difference) return difference;
  }
  return 0;
}

function renderDashboard(data) {
  dashboardData = data;
  const { daily, feedback, uninstall } = data;
  const count = key => sum(daily, key);
  const reports = count('reports');
  const successful = count('localOk') + count('aiOk');
  const completed = successful + count('localFail') + count('aiFail');
  const feedbackTotal = sum(feedback, 'reports');
  const uninstallTotal = sum(uninstall, 'reports');
  const statusCount = item => sumBy(feedback, 'status', item);
  $('kpi-reports').textContent = format(reports);
  $('kpi-success').textContent = percent(successful, completed);
  $('kpi-success-note').textContent = completed ? `成功 ${format(successful)} / 完成 ${format(completed)}` : '暂无已报告的完成事件';
  $('kpi-feedback').textContent = format(feedbackTotal);
  $('kpi-feedback-note').textContent = `待处理 ${format(statusCount('new'))} · 处理中 ${format(statusCount('reviewing'))}`;
  $('kpi-uninstall').textContent = format(uninstallTotal);
  $('date-range').textContent = `${data.start} 至 ${data.end}（UTC） · ${data.version || '全部版本'}`;
  const versionChoices = [...new Set([...data.versions, ...(data.version ? [data.version] : [])])].sort(versionsSort);
  const versionOptions = [node('option', '全部版本'), ...versionChoices.map(value => node('option', value))];
  versionOptions.forEach((option, index) => { option.value = index ? versionChoices[index - 1] : ''; });
  $('version').replaceChildren(...versionOptions);
  $('version').value = data.version || '';
  const notices = [];
  if (reports < 20) notices.push(reports === 0 ? '当前没有运行报告' : '运行报告不足 20 份');
  if (completed < 20) notices.push('完成事件不足 20 次');
  if (feedbackTotal < 20) notices.push('反馈样本不足 20 份');
  if (uninstallTotal < 20) notices.push('卸载问卷不足 20 份');
  $('sample-notice').hidden = !notices.length;
  $('sample-notice').textContent = notices.length ? `样本提示 · ${notices.join('，')}。相关比例与趋势仅供参考。` : '';
  renderBar('probe-bars', [
    ['可直接使用', count('probeReady'), 'ready'], ['需要下载', count('probeNeedsDownload'), 'warning'],
    ['模型不可用', count('probeUnavailable'), 'danger'], ['探测出错', count('probeError'), 'danger'],
  ]);
  renderBar('setup-bars', [
    ['下载开始', count('downloadStart')], ['下载成功', count('downloadOk'), 'ready'], ['下载失败', count('downloadFail'), 'danger'],
    ['AI 验证开始', count('verifyStart')], ['AI 验证成功', count('verifyOk'), 'ready'], ['AI 验证失败', count('verifyFail'), 'danger'],
  ]);
  $('mode-performance').replaceChildren(renderMode('本地翻译', count('localOk'), count('localFail')), renderMode('AI 翻译', count('aiOk'), count('aiFail')));
  $('recovered').textContent = `恢复 ${format(count('recovered'))} 次`;
  renderBar('failure-bars', [
    ['认证失败', count('auth')], ['额度或限流', count('quota')], ['模型异常', count('model')],
    ['网络失败', count('network')], ['解析失败', count('parse')], ['其他', count('other')],
  ]);
  renderBar('feedback-bars', Object.entries(feedbackCategories).map(([key, label]) => [label, sumBy(feedback, 'category', key)]));
  renderBar('status-bars', [['待处理', statusCount('new'), 'warning'], ['处理中', statusCount('reviewing')], ['已解决', statusCount('resolved'), 'ready']]);
  renderBar('uninstall-bars', Object.entries(uninstallReasons).map(([key, label]) => [label, sumBy(uninstall, 'reason', key)]));
  renderCharts(data);
}

function diagnosticsText(diagnostics) {
  return Object.entries(diagnostics || {}).filter(([key]) => Object.hasOwn(labels, key)).map(([key, value]) => {
    let readable = value;
    if (key === 'mode') readable = value === 'local' ? '本地' : 'AI';
    if (typeof value === 'boolean') readable = value ? '是' : '否';
    return `${labels[key]} ${readable}`;
  }).join(' · ');
}

function renderFeedback(data) {
  const maxPage = Math.max(1, Math.ceil(data.total / data.pageSize));
  $('feedback-count').textContent = `共 ${format(data.total)} 份反馈`;
  $('pagination-label').textContent = `${data.page} / ${maxPage} 页`;
  $('previous-page').disabled = data.page <= 1;
  $('next-page').disabled = data.page >= maxPage;
  if (!data.items.length) {
    $('feedback-list').replaceChildren(node('p', '当前筛选范围内暂无反馈。', 'empty-state'));
    return;
  }
  const items = data.items.map(item => {
    const article = node('article', undefined, 'feedback-item');
    const content = node('div');
    const meta = node('div', undefined, 'feedback-meta');
    meta.append(node('span', feedbackCategories[item.category] || '其他', 'feedback-category'), node('time', item.day), node('span', item.version || '未提供版本'));
    content.append(meta, node('p', item.message || '未填写补充说明。', 'feedback-message'));
    if (item.diagnostics) content.append(node('p', diagnosticsText(item.diagnostics), 'feedback-diagnostics'));
    const select = node('select');
    select.setAttribute('aria-label', `反馈 #${item.id} 处理状态`);
    for (const [key, label] of Object.entries(statuses)) {
      const option = node('option', label);
      option.value = key;
      select.append(option);
    }
    select.value = item.status;
    select.addEventListener('change', async () => {
      select.disabled = true;
      try {
        await api(`/api/admin/feedback/${item.id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status: select.value }) });
        await loadDashboard();
      } catch (error) {
        select.value = item.status;
        showDashboardError(error);
      } finally {
        select.disabled = false;
      }
    });
    article.append(content, select);
    return article;
  });
  $('feedback-list').replaceChildren(...items);
}

async function loadFeedback() {
  const sequence = ++feedbackSequence;
  const params = filterParams({ page: String(page), ...(status ? { status } : {}) });
  const data = await (await api(`/api/admin/feedback?${params}`)).json();
  if (sequence !== feedbackSequence || !secret) return;
  const lastPage = Math.max(1, Math.ceil(data.total / data.pageSize));
  if (page > lastPage) {
    page = lastPage;
    await loadFeedback();
    return;
  }
  renderFeedback(data);
}

async function loadDashboard() {
  const sequence = ++requestSequence;
  feedbackSequence++;
  $('dashboard-error').hidden = true;
  $('refresh').disabled = true;
  try {
    const data = await (await api(`/api/admin/dashboard?${filterParams()}`)).json();
    if (sequence !== requestSequence || !secret) return;
    renderDashboard(data);
    await loadFeedback();
  } catch (error) {
    if (sequence === requestSequence && secret) throw error;
  } finally {
    if (sequence === requestSequence) $('refresh').disabled = false;
  }
}

$('login-form').addEventListener('submit', async event => {
  event.preventDefault();
  $('login-error').textContent = '';
  secret = $('secret').value.trim();
  $('secret').value = '';
  const button = event.currentTarget.querySelector('button');
  button.disabled = true;
  try {
    await loadDashboard();
    $('login-view').hidden = true;
    $('app').hidden = false;
    renderCharts(dashboardData);
  } catch (error) {
    lock(errorMessage(error));
  } finally {
    button.disabled = false;
  }
});

$('logout').addEventListener('click', () => {
  lock();
  // Reload to remove rendered data and in-memory selections from the page.
  window.location.reload();
});
$('refresh').addEventListener('click', () => loadDashboard().catch(showDashboardError));
$('version').addEventListener('change', event => {
  version = event.target.value;
  page = 1;
  loadDashboard().catch(showDashboardError);
});
for (const button of document.querySelectorAll('[data-days]')) {
  button.addEventListener('click', () => {
    days = Number(button.dataset.days);
    page = 1;
    for (const control of document.querySelectorAll('[data-days]')) control.setAttribute('aria-pressed', String(control === button));
    loadDashboard().catch(showDashboardError);
  });
}
$('feedback-status').addEventListener('change', event => {
  status = event.target.value;
  page = 1;
  loadFeedback().catch(showDashboardError);
});
$('previous-page').addEventListener('click', () => {
  page = Math.max(1, page - 1);
  loadFeedback().catch(showDashboardError);
});
$('next-page').addEventListener('click', () => {
  page++;
  loadFeedback().catch(showDashboardError);
});
$('export').addEventListener('click', async () => {
  const kind = $('export-type').value;
  const button = $('export');
  button.disabled = true;
  try {
    const response = await api(`/api/admin/export?${filterParams({ kind })}`);
    const file = await response.blob();
    const url = URL.createObjectURL(file);
    const link = node('a');
    link.href = url;
    link.download = `${kind}-${dashboardData.start}_${dashboardData.end}.csv`;
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  } catch (error) {
    showDashboardError(error);
  } finally {
    button.disabled = false;
  }
});
for (const link of document.querySelectorAll('.sidebar nav a')) {
  link.addEventListener('click', () => {
    for (const item of document.querySelectorAll('.sidebar nav a')) item.classList.toggle('active', item === link);
  });
}
const resizeObserver = new ResizeObserver(() => {
  if (!$('app').hidden && dashboardData) renderCharts(dashboardData);
});
resizeObserver.observe($('reports-chart'));
window.addEventListener('pagehide', () => lock());
