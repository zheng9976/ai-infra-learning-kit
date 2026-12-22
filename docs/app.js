import { GRADES, capState, gradeCard, mergeStates, dayKey } from './srs.js';

const LS_PROGRESS = 'aiinfra.progress.v1';
const LS_SETTINGS = 'aiinfra.settings.v1';
const TABS = ['review', 'cards', 'feynman', 'settings'];

const state = {
  cards: [],
  feynman: [],
  templates: {},
  progress: emptyProgress(),
  settings: { owner: '', repo: '', branch: 'main', token: '', newPerDay: 20 },
  tab: 'review',
  session: null,
  remoteSha: null,
  syncing: false,
  lastSync: 0,
  syncMessage: '',
  syncError: '',
  dataLoaded: false,
  dataError: '',
  ui: { search: '', tag: '' },
};

let syncTimer = 0;
let pending = false;
let remoteCards = null;
const requestOptions = () => ({ signal: AbortSignal.timeout(30000) });

// ---------------------------------------------------------------- helpers

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

function esc(value) {
  return String(value ?? '').replace(/[&<>"']/g, (ch) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  }[ch]));
}

const pad2 = (n) => String(n).padStart(2, '0');

function hhmm(ts) {
  const d = new Date(ts);
  return `${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
}

function stampForId(now) {
  const d = new Date(now);
  return `${d.getFullYear()}${pad2(d.getMonth() + 1)}${pad2(d.getDate())}-${pad2(d.getHours())}${pad2(d.getMinutes())}${pad2(d.getSeconds())}`;
}

function toast(message, ms = 2600) {
  const el = $('#toast');
  if (!el) return;
  el.textContent = message;
  el.classList.add('show');
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => el.classList.remove('show'), ms);
}

function scrollTop() {
  try { window.scrollTo({ top: 0, behavior: 'smooth' }); } catch { window.scrollTo(0, 0); }
}

// ---------------------------------------------------------------- markdown

function inlineMD(text) {
  return esc(text)
    .replace(/`([^`\n]+)`/g, '<code>$1</code>')
    .replace(/\*\*([^*\n]+)\*\*/g, '<strong>$1</strong>');
}

function renderTextBlock(block) {
  const out = [];
  let paragraph = [];
  let list = null;

  const flushParagraph = () => {
    if (!paragraph.length) return;
    out.push('<p>' + paragraph.map(inlineMD).join('<br>') + '</p>');
    paragraph = [];
  };
  const flushList = () => {
    if (!list) return;
    out.push('<ul>' + list.map((item) => '<li>' + inlineMD(item) + '</li>').join('') + '</ul>');
    list = null;
  };

  for (const rawLine of block.split('\n')) {
    const line = rawLine.replace(/^>\s?/, '');
    const heading = line.match(/^(#{1,6})\s+(.*)$/);
    const listItem = line.match(/^\s*(?:[-*]|\d+\.)\s+(.*)$/);
    if (heading) {
      flushParagraph();
      flushList();
      const level = Math.min(heading[1].length + 1, 6);
      out.push(`<h${level}>${inlineMD(heading[2])}</h${level}>`);
    } else if (listItem) {
      flushParagraph();
      if (!list) list = [];
      list.push(listItem[1]);
    } else if (line.trim() === '') {
      flushList();
      flushParagraph();
    } else {
      flushList();
      paragraph.push(line);
    }
  }
  flushList();
  flushParagraph();
  return out.join('');
}

function renderMD(text) {
  const src = String(text ?? '').replace(/\r\n?/g, '\n');
  const parts = src.split('```');
  let html = '';
  parts.forEach((part, index) => {
    if (index % 2 === 0) {
      const blocks = part.split(/\n{2,}/).map((b) => b.trim()).filter(Boolean);
      html += blocks.map(renderTextBlock).join('');
    } else {
      const nl = part.indexOf('\n');
      const code = nl >= 0 ? part.slice(nl + 1) : part;
      html += '<pre><code>' + esc(code.replace(/\n$/, '')) + '</code></pre>';
    }
  });
  return html;
}

// ---------------------------------------------------------------- storage

function emptyProgress() {
  return { version: 1, app: 'ai-infra-learning-kit', updatedAt: 0, cards: {} };
}

function loadProgress() {
  try {
    const raw = localStorage.getItem(LS_PROGRESS);
    if (!raw) return emptyProgress();
    const obj = JSON.parse(raw);
    if (!obj || typeof obj !== 'object' || !obj.cards || typeof obj.cards !== 'object') return emptyProgress();
    return { ...emptyProgress(), ...obj, cards: { ...obj.cards } };
  } catch {
    return emptyProgress();
  }
}

function saveProgress() {
  state.progress.updatedAt = Date.now();
  try {
    localStorage.setItem(LS_PROGRESS, JSON.stringify(state.progress));
  } catch (error) {
    toast('保存进度失败：' + error.message, 4000);
  }
}

const cardTypes = new Map();

function mergeProgress(local, remote) {
  const out = { ...emptyProgress(), ...local, cards: { ...(local.cards || {}) } };
  const remoteCards = remote && typeof remote === 'object' && remote.cards && typeof remote.cards === 'object'
    ? remote.cards
    : {};
  for (const [id, remoteState] of Object.entries(remoteCards)) {
    if (!remoteState || typeof remoteState !== 'object' || Array.isArray(remoteState)) continue;
    out.cards[id] = mergeStates(out.cards[id], remoteState, cardTypes.get(id));
  }
  out.updatedAt = Math.max(Number(local.updatedAt) || 0, Number(remote && remote.updatedAt) || 0);
  return out;
}

function loadSettings() {
  const s = { owner: '', repo: '', branch: 'main', token: '', newPerDay: 20 };
  try {
    const saved = JSON.parse(localStorage.getItem(LS_SETTINGS) || '{}');
    if (saved && typeof saved === 'object') Object.assign(s, saved);
  } catch { /* ignore broken localStorage */ }

  if (!s.owner || !s.repo) {
    const match = location.hostname.match(/^([^.]+)\.github\.io$/i);
    if (match) {
      const segment = location.pathname.split('/').filter(Boolean)[0];
      s.owner = s.owner || match[1];
      s.repo = s.repo || segment || `${match[1]}.github.io`;
    }
  }

  const n = parseInt(s.newPerDay, 10);
  s.newPerDay = Number.isFinite(n) && n >= 1 ? Math.min(n, 500) : 20;
  s.branch = s.branch || 'main';
  return s;
}

function saveSettings() {
  try {
    localStorage.setItem(LS_SETTINGS, JSON.stringify(state.settings));
  } catch {
    toast('无法保存设置到本机存储');
  }
}

function repoReady() {
  return Boolean(state.settings.owner && state.settings.repo);
}

// ---------------------------------------------------------------- counts

function reviewedTodayCount(now = Date.now()) {
  const key = dayKey(now);
  let count = 0;
  for (const s of Object.values(state.progress.cards)) {
    if (!s || !Array.isArray(s.history)) continue;
    for (const h of s.history) {
      if (h && dayKey(h.t) === key) count++;
    }
  }
  return count;
}

function counts(now = Date.now()) {
  const due = [];
  const fresh = [];
  for (const card of state.cards) {
    const s = state.progress.cards[card.id];
    if (!s) fresh.push(card);
    else if (Number(s.due) <= now) due.push(card);
  }
  let introducedToday = 0;
  for (const s of Object.values(state.progress.cards)) {
    if (s && s.introducedAt && dayKey(s.introducedAt) === dayKey(now)) introducedToday++;
  }
  const remainingNew = Math.max(0, state.settings.newPerDay - introducedToday);
  return {
    due,
    fresh,
    newAvailable: fresh.slice(0, remainingNew),
    remainingNew,
    reviewedToday: reviewedTodayCount(now),
  };
}

function formatInterval(days) {
  if (!days || days <= 0) return '10 分钟';
  if (days === 1) return '1 天';
  if (days < 30) return `${days} 天`;
  if (days < 365) {
    const months = days / 30;
    return `${months >= 10 ? Math.round(months) : Math.round(months * 10) / 10} 个月`;
  }
  return `${Math.round((days / 365) * 10) / 10} 年`;
}

function formatDue(ts) {
  const d = new Date(ts);
  const now = new Date();
  if (d.toDateString() === now.toDateString()) return `今天 ${hhmm(ts)}`;
  const tomorrow = new Date(now);
  tomorrow.setDate(now.getDate() + 1);
  if (d.toDateString() === tomorrow.toDateString()) return `明天 ${hhmm(ts)}`;
  if (d.getFullYear() === now.getFullYear()) return `${d.getMonth() + 1} 月 ${d.getDate()} 日`;
  return `${d.getFullYear()} 年 ${d.getMonth() + 1} 月 ${d.getDate()} 日`;
}

// ---------------------------------------------------------------- data loading

let deletionPending = false;
let deletionKey = '';

async function loadContent() {
  try {
    const [cardsRes, feynRes, tmplRes] = await Promise.all([
      fetch('./data/cards.json', { cache: 'no-store' }),
      fetch('./data/feynman.json', { cache: 'no-store' }),
      fetch('./data/templates.json', { cache: 'no-store' }),
    ]);
    if (!cardsRes.ok) throw new Error(`cards.json 加载失败（HTTP ${cardsRes.status}），请检查 Actions 构建`);
    const cardsJson = await cardsRes.json();
    state.cards = Array.isArray(cardsJson.cards) ? cardsJson.cards : [];
    // Suppress stale cached copies only until the next Pages build.
    deletionKey = LS_PROGRESS + '.deleted.' + location.pathname + '.' + cardsJson.generatedAt;
    try {
      state.cards = state.cards.filter(card => !localStorage.getItem(deletionKey + '.' + card.id));
    } catch { /* storage unavailable */ }
    for (const card of state.cards) {
      cardTypes.set(card.id, card.type);
      const saved = state.progress.cards[card.id];
      if (saved) state.progress.cards[card.id] = capState(saved, card.type);
    }
    if (feynRes.ok) {
      const feynJson = await feynRes.json();
      state.feynman = Array.isArray(feynJson.notes) ? feynJson.notes : [];
    }
    if (tmplRes.ok) {
      const tmplJson = await tmplRes.json();
      state.templates = tmplJson.templates || {};
    }
    state.dataLoaded = true;
    state.dataError = '';
  } catch (error) {
    state.dataLoaded = false;
    state.dataError = error.message;
  }
}

// ---------------------------------------------------------------- review view

function switchTab(tab) {
  if (!TABS.includes(tab)) tab = 'review';
  state.tab = tab;
  for (const btn of $$('.tab')) btn.classList.toggle('active', btn.dataset.tab === tab);
  for (const name of TABS) {
    const panel = document.getElementById('tab-' + name);
    if (panel) panel.hidden = name !== tab;
  }
  if (tab === 'review') renderReview();
  if (tab === 'cards') renderCards();
  if (tab === 'feynman') renderFeynman();
  if (tab === 'settings') renderSettings();
}

function renderReview() {
  const home = $('#reviewHome');
  const sessionBox = $('#reviewSession');

  if (!state.dataLoaded) {
    home.hidden = false;
    sessionBox.hidden = true;
    home.innerHTML = state.dataError
      ? `<div class="panel"><h2>内容加载失败</h2><p>${esc(state.dataError)}</p><p class="hint">检查仓库的 Actions 是否构建成功，然后刷新页面。</p></div>`
      : '<div class="panel"><p class="muted">正在加载问题卡…</p></div>';
    return;
  }

  if (state.session) {
    home.hidden = true;
    sessionBox.hidden = false;
    renderSession();
    return;
  }

  home.hidden = false;
  sessionBox.hidden = true;

  const now = Date.now();
  const c = counts(now);
  const total = c.due.length + c.newAvailable.length;
  let action;

  if (state.cards.length === 0) {
    action = `<div class="empty"><p>还没有问题卡。</p><p class="hint">在 GitHub 仓库的 <code>cards/</code> 目录新建一个 <code>.md</code> 文件，或在「卡片」页点「新建卡片」。</p></div>`;
  } else if (total === 0) {
    action = `<div class="empty"><div class="empty-emoji">✅</div><p><strong>今天没有到期卡片了。</strong></p><p class="hint">新卡额度已用完或卡组已复习完。明天再来，或者去写一篇费曼笔记。</p></div>`;
  } else {
    action = `<button id="startReviewBtn" class="btn btn-primary btn-block btn-lg">开始复习（${total}）</button>
      <p class="hint center">复习 ${c.due.length} 张到期卡 · 学习 ${c.newAvailable.length} 张新卡（每日新卡上限 ${state.settings.newPerDay}）</p>`;
  }

  home.innerHTML = `
    <div class="panel hero">
      <div class="hero-date">${dayKey(now)} · 间隔重复 + 主动回忆</div>
      <div class="stats">
        <div class="stat"><div class="stat-num">${c.due.length}</div><div class="stat-label">到期复习</div></div>
        <div class="stat"><div class="stat-num">${c.newAvailable.length}</div><div class="stat-label">今日新卡</div></div>
        <div class="stat"><div class="stat-num">${c.reviewedToday}</div><div class="stat-label">今日已复习</div></div>
      </div>
      ${action}
    </div>
    <div class="panel tips">
      <h3>怎么用效果最好</h3>
      <ol>
        <li><strong>先自己回答，再翻答案。</strong>想不起来就写“想不起来”，不要直接看。</li>
        <li><strong>按真实感受打分。</strong>新卡首次评分或选择“忘记”后，10 分钟后再复习；诚实打分比刷次数重要。</li>
        <li><strong>卡壳点 → 费曼笔记 → 新问题卡。</strong>讲不清的地方，才是真正要补的地方。</li>
      </ol>
      <p class="hint">进度每完成一张就自动保存在本机；在「设置」里配置 GitHub Token 后会自动同步到仓库的 <code>progress/state.json</code>。</p>
    </div>`;

  const startBtn = $('#startReviewBtn');
  if (startBtn) startBtn.addEventListener('click', startSession);
}

function startSession() {
  if (deletionPending) return toast('正在删除卡片，请稍候');
  const now = Date.now();
  const c = counts(now);
  const dueSorted = [...c.due].sort((a, b) => (Number(state.progress.cards[a.id].due) || 0) - (Number(state.progress.cards[b.id].due) || 0));
  const queue = [
    ...dueSorted.map((card) => ({ id: card.id, isNew: false })),
    ...c.newAvailable.map((card) => ({ id: card.id, isNew: true })),
  ];
  if (!queue.length) return;
  state.session = { queue, index: 0, revealed: false, draft: '', counts: [0, 0, 0, 0], total: queue.length, finished: false };
  renderReview();
  scrollTop();
}

function revealAnswer() {
  if (!state.session || state.session.finished || state.session.revealed) return;
  const textarea = $('#selfAnswer');
  if (textarea) state.session.draft = textarea.value;
  state.session.revealed = true;
  renderReview();
}

function gradeCurrent(grade) {
  const s = state.session;
  if (!s || s.finished || !s.revealed) return;
  const item = s.queue[s.index];
  if (!item) return;
  const now = Date.now();
  state.progress.cards[item.id] = gradeCard(state.progress.cards[item.id], grade, now, { type: cardTypes.get(item.id) });
  saveProgress();
  s.counts[grade] += 1;
  s.index += 1;
  s.revealed = false;
  s.draft = '';
  if (s.index >= s.total) s.finished = true;
  renderReview();
  if (s.finished) toast('本轮完成'); else scrollTop();
  syncSoon();
}

function renderSource(source) {
  if (!source) return '';
  if (!/^https:\/\//i.test(source)) return esc(source);
  try {
    const url = new URL(source);
    return `<a href="${esc(url.href)}" target="_blank" rel="noopener noreferrer">${esc(url.hostname + url.hash)}</a>`;
  } catch {
    return esc(source);
  }
}

function renderSession() {
  const s = state.session;
  const box = $('#reviewSession');
  if (!s) return;

  if (s.finished) {
    const [again, hard, good, easy] = s.counts;
    box.innerHTML = `
      <div class="review-summary">
        <div class="summary-emoji">🎉</div>
        <h2>本轮完成</h2>
        <p class="summary-line">共复习 ${s.total} 张</p>
        <div class="summary-chips">
          <span class="chip chip-good">记得 ${good}</span>
          <span class="chip">困难 ${hard}</span>
          <span class="chip chip-easy">简单 ${easy}</span>
          ${again ? `<span class="chip chip-again">忘记 ${again}</span>` : ''}
        </div>
        <p class="hint">新卡首次评分或选择“忘记”后，约 10 分钟后返回首页开始下一轮复习。</p>
        <button id="backHomeBtn" class="btn btn-primary">返回今日复习</button>
      </div>`;
    $('#backHomeBtn').addEventListener('click', () => {
      state.session = null;
      renderReview();
    });
    return;
  }

  const item = s.queue[s.index];
  const card = state.cards.find((c) => c.id === item.id);
  if (!card) {
    s.index += 1;
    if (s.index >= s.total) s.finished = true;
    renderSession();
    return;
  }

  const prev = state.progress.cards[item.id];
  const now = Date.now();
  const hints = [0, 1, 2, 3].map((g) => formatInterval(gradeCard(prev, g, now, { type: card.type }).interval));
  const percent = Math.round((s.index / s.total) * 100);
  const gradeButtons = [
    ['again', '忘记', hints[0]],
    ['hard', '困难', hints[1]],
    ['good', '记得', hints[2]],
    ['easy', '简单', hints[3]],
  ];

  box.innerHTML = `
    <div class="session-top">
      <span class="session-count">${s.index + 1} / ${s.total}</span>
      <div class="session-actions">
        <span class="badge ${item.isNew ? 'badge-new' : 'badge-due'}">${item.isNew ? '新卡' : '到期复习'}</span>
        <button id="quitSessionBtn" class="btn btn-ghost btn-sm">退出</button>
      </div>
    </div>
    <div class="progress-bar"><span style="width:${percent}%"></span></div>
    <div class="q-label">问题</div>
    <div class="question md">${renderMD(card.question)}</div>
    ${card.tags && card.tags.length ? `<div class="tag-row">${card.tags.map((t) => `<span class="tag">${esc(t)}</span>`).join('')}</div>` : ''}
    <label class="field-label" for="selfAnswer">先合上资料，用自己的话回答 <span class="muted">（费曼第一步）</span></label>
    <textarea id="selfAnswer" rows="4" placeholder="讲不清楚的地方，就是接下来要补的卡…"></textarea>
    ${s.revealed ? `
      <div class="reveal-divider"><span>参考答案</span></div>
      <div class="answer md">${renderMD(card.answer)}</div>
      ${card.extra ? `<details class="extra"><summary>补充 / 追问</summary><div class="md">${renderMD(card.extra)}</div></details>` : ''}
      ${card.source ? `<p class="hint">来源：${renderSource(card.source)}</p>` : ''}
      <div class="grade-row">
        ${gradeButtons.map(([cls, label, hint], i) => `
          <button class="grade grade-${cls}" data-grade="${i}">
            <span class="g-label">${label}</span><span class="g-hint">${esc(hint)}</span>
          </button>`).join('')}
      </div>
      <p class="hint center">1 = 忘记 · 2 = 困难 · 3 = 记得 · 4 = 简单</p>
    ` : `
      <button id="revealBtn" class="btn btn-primary btn-block">显示参考答案 <span class="kbd">空格</span></button>
    `}`;

  const textarea = $('#selfAnswer');
  textarea.value = s.draft;
  textarea.addEventListener('input', () => { s.draft = textarea.value; });

  $('#quitSessionBtn').addEventListener('click', () => {
    state.session = null;
    renderReview();
  });

  const revealBtn = $('#revealBtn');
  if (revealBtn) revealBtn.addEventListener('click', revealAnswer);
  for (const button of $$('[data-grade]', box)) {
    button.addEventListener('click', () => gradeCurrent(Number(button.dataset.grade)));
  }
}

// ---------------------------------------------------------------- cards view

function newFileUrl(pathInRepo, content) {
  const s = state.settings;
  const branch = s.branch.split('/').map(encodeURIComponent).join('/');
  return `https://github.com/${encodeURIComponent(s.owner)}/${encodeURIComponent(s.repo)}/new/${branch}?filename=${encodeURIComponent(pathInRepo)}&value=${encodeURIComponent(content)}`;
}

function repoFileUrl(file, action = 'blob') {
  const s = state.settings;
  const branch = s.branch.split('/').map(encodeURIComponent).join('/');
  return `https://github.com/${encodeURIComponent(s.owner)}/${encodeURIComponent(s.repo)}/${action}/${branch}/${file.split('/').map(encodeURIComponent).join('/')}`;
}

function updateNewLinks() {
  const now = Date.now();
  const cardLink = $('#newCardLink');
  const feynmanLink = $('#newFeynmanLink');

  if (cardLink) {
    if (repoReady()) {
      const id = `card-${stampForId(now)}`;
      let content = state.templates.card || '---\nid: replace-with-unique-id\nquestion: ""\nanswer: ""\n---\n';
      content = content.replaceAll('replace-with-unique-id', id).replaceAll('{{date}}', dayKey(now));
      cardLink.href = newFileUrl(`cards/${id}.md`, content);
      cardLink.title = `在 GitHub 新建 cards/${id}.md`;
    } else {
      cardLink.href = '#';
      cardLink.title = '先在设置里填写 GitHub 仓库';
    }
  }

  if (feynmanLink) {
    if (repoReady()) {
      const date = dayKey(now);
      let content = state.templates.feynman || '# 费曼笔记\n\n日期：' + date + '\n';
      content = content.replaceAll('{{date}}', date);
      const file = `feynman/${date}-${stampForId(now)}.md`;
      feynmanLink.href = newFileUrl(file, content);
      feynmanLink.title = `在 GitHub 新建 ${file}`;
    } else {
      feynmanLink.href = '#';
      feynmanLink.title = '先在设置里填写 GitHub 仓库';
    }
  }
}

function renderCards() {
  const search = $('#cardSearch');
  if (search.value !== state.ui.search) search.value = state.ui.search;
  updateNewLinks();
  renderTagFilter();
  renderCardList();
}

function renderTagFilter() {
  const bar = $('#cardFilterBar');
  const tagCounts = new Map();
  for (const card of state.cards) {
    for (const tag of card.tags || []) tagCounts.set(tag, (tagCounts.get(tag) || 0) + 1);
  }
  if (state.ui.tag && !tagCounts.has(state.ui.tag)) state.ui.tag = '';
  const tags = [...tagCounts.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .map(([tag]) => tag);

  bar.innerHTML = `<button class="chip-btn ${state.ui.tag === '' ? 'active' : ''}" data-tag="">全部 ${state.cards.length}</button>` +
    tags.map((tag) => `<button class="chip-btn ${state.ui.tag === tag ? 'active' : ''}" data-tag="${esc(tag)}">${esc(tag)} <span>${tagCounts.get(tag)}</span></button>`).join('');

  for (const button of $$('button', bar)) {
    button.addEventListener('click', () => {
      state.ui.tag = button.dataset.tag;
      renderTagFilter();
      renderCardList();
    });
  }
}

async function deleteCard(card, button) {
  if (!card || deletionPending) return;
  const { owner, repo, branch, token } = state.settings;
  if (!repoReady() || !token) return toast('请先在设置中配置仓库和有写入权限的 Token');
  if (!navigator.onLine) return toast('离线时无法删除，请联网后重试');
  if (state.session && !state.session.finished) return toast('请先结束当前复习，再删除卡片');
  const path = card.file || '';
  if (!/^cards\/(?:[^/\\]+\/)*[^/\\]+\.md$/i.test(path) ||
      path.split('/').some(part => ['.', '..'].includes(part)) ||
      path.split('/').pop() !== card.id + '.md' || !/^[a-f0-9]{40}$/.test(card.sha)) {
    return toast('卡片路径或版本无效，请刷新后重试');
  }
  if (!confirm(`删除「${card.question}」？\n\n将从 ${owner}/${repo}（${branch}）删除 ${path}。\n所有设备更新后生效，保留复习历史。`)) return;
  deletionPending = true;
  button.disabled = true;
  try {
    const response = await fetch(ghContentsUrl(path), {
      ...requestOptions(),
      method: 'DELETE',
      headers: ghHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({ branch, sha: card.sha, message: 'cards: delete ' + card.id }),
    });
    if ([404, 409, 422].includes(response.status)) {
      throw new Error('文件已变化或不可访问，请检查仓库和分支并刷新页面');
    }
    if (!response.ok) await ghFail(response, '删除失败');
    state.cards = state.cards.filter(item => item.id !== card.id);
    try { localStorage.setItem(deletionKey + '.' + card.id, '1'); } catch { /* cache only */ }
    if (state.tab === 'cards') renderCards();
    if (state.tab === 'review') renderReview();
    toast('已删除，其他设备请在 Pages 部署完成后刷新', 5000);
  } catch (error) {
    toast(error.message, 6000);
  } finally {
    deletionPending = false;
    button.disabled = false;
  }
}

function renderCardList() {
  const list = $('#cardList');
  if (!state.cards.length) {
    list.innerHTML = '<div class="panel empty"><p>还没有问题卡。</p><p class="hint">点右上角「新建卡片」或在仓库的 <code>cards/</code> 目录添加 Markdown 文件。</p></div>';
    return;
  }

  const query = state.ui.search.trim().toLowerCase();
  const now = Date.now();
  const filtered = state.cards.filter((card) => {
    if (state.ui.tag && !(card.tags || []).includes(state.ui.tag)) return false;
    if (!query) return true;
    const haystack = [card.question, card.answer, card.extra, (card.tags || []).join(' '), card.source].join('\n').toLowerCase();
    return haystack.includes(query);
  });

  if (!filtered.length) {
    list.innerHTML = '<div class="panel empty"><p>没有匹配的卡片。</p></div>';
    return;
  }

  list.innerHTML = filtered.map((card) => {
    const s = state.progress.cards[card.id];
    let status;
    if (!s) status = '<span class="status status-new">新卡</span>';
    else if (Number(s.due) <= now) status = '<span class="status status-due">待复习</span>';
    else status = `<span class="status">${esc(formatDue(s.due))} 到期</span>`;
    const historyCount = s && Array.isArray(s.history) ? s.history.length : 0;
    const stats = s ? `间隔 ${esc(formatInterval(s.interval))} · 已复习 ${historyCount} 次` : '还没学过';
    return `
      <div class="card-row">
      <details class="card-item">
        <summary>
          <span class="summary-main">
            <span class="card-question">${esc(card.question)}</span>
            <span class="card-meta">${status}<span class="muted">· ${stats}</span></span>
          </span>
        </summary>
        <div class="card-body">
          <div class="q-label">参考答案</div>
          <div class="md">${renderMD(card.answer)}</div>
          ${card.extra ? `<details class="extra"><summary>补充 / 追问</summary><div class="md">${renderMD(card.extra)}</div></details>` : ''}
          <div class="tag-row">${(card.tags || []).map((t) => `<span class="tag">${esc(t)}</span>`).join('')}</div>
          <p class="hint">${card.source ? '来源：' + renderSource(card.source) + ' · ' : ''}${esc(card.id)}${card.created ? ' · 创建于 ' + esc(card.created) : ''}</p>
        </div>
      </details>
      <details class="card-actions">
        <summary aria-label="卡片操作：${esc(card.question)}" title="卡片操作">⋯</summary>
        <div class="card-actions-panel">
          ${repoReady()
            ? `<a href="${esc(repoFileUrl(card.file, 'edit'))}" target="_blank" rel="noopener noreferrer">编辑卡片 ↗</a>`
            : '<button type="button" data-edit-setup>编辑卡片 ↗</button>'}
          <button type="button" class="delete-card" data-delete="${esc(card.id)}">删除卡片</button>
        </div>
      </details>
      </div>`;
  }).join('');
}

function bindCardActions() {
  document.addEventListener('click', event => {
    const menu = event.target.closest('.card-actions');
    for (const open of $$('.card-actions[open]')) {
      if (open !== menu) open.open = false;
    }
    if (!menu) return;
    if (event.target.closest('summary')) {
      menu.classList.toggle('above', menu.getBoundingClientRect().bottom + 112 > window.innerHeight);
      return;
    }
    const action = event.target.closest('button, a');
    if (!action) return;
    menu.open = false;
    $('summary', menu).focus({ preventScroll: true });
    if (action.hasAttribute('data-edit-setup')) toast('请先在设置中配置 GitHub 仓库');
    if (action.dataset.delete) deleteCard(state.cards.find(c => c.id === action.dataset.delete), action);
  });
  document.addEventListener('keydown', event => {
    const open = $('.card-actions[open]');
    if (event.key !== 'Escape' || !open) return;
    open.open = false;
    $('summary', open).focus();
  });
  document.addEventListener('focusin', event => {
    const open = $('.card-actions[open]');
    if (open && !open.contains(event.target)) open.open = false;
  });
}

// ---------------------------------------------------------------- feynman view

function renderFeynman() {
  updateNewLinks();
  const guide = $('#feynmanGuide');
  const template = state.templates.feynman || '';
  guide.innerHTML = `
    <div class="panel">
      <div class="steps">
        <div class="step"><span class="step-n">1</span><div><strong>合上资料，写下来</strong><p>学完一个主题，点右上角「写一篇费曼笔记」。用你自己的话讲给一个没学过的人听，不许抄定义。</p></div></div>
        <div class="step"><span class="step-n">2</span><div><strong>标出卡壳点</strong><p>哪一步讲不下去、哪里只能背结论、哪里混淆了概念，全部写进第 4 节。</p></div></div>
        <div class="step"><span class="step-n">3</span><div><strong>把卡壳点变成问题卡</strong><p>每个卡壳点 → 一张可回答的问题卡。之后它会在「复习」里作为新卡出现。</p></div></div>
      </div>
      <p class="hint">费曼笔记保存在仓库的 <code>feynman/</code>；提交后 Actions 会自动重新构建。也可以直接在 GitHub 网页或 Obsidian 里编辑。</p>
      ${template ? `<details class="extra"><summary>查看费曼模板</summary><pre class="template-pre">${esc(template)}</pre></details>` : ''}
    </div>`;

  const list = $('#feynmanList');
  if (!state.feynman.length) {
    list.innerHTML = '<div class="panel empty"><p>还没有费曼笔记。</p><p class="hint">点右上角按钮新建第一篇：选一个今天刚学、但还讲不清楚的概念。</p></div>';
    return;
  }

  list.innerHTML = state.feynman.map((note) => {
    const blob = repoReady() ? repoFileUrl(note.file) : '';
    return `
      <details class="feynman-item">
        <summary>
          <span class="summary-main">
            <span class="fey-title">${esc(note.title)}</span>
            <span class="card-meta"><span class="muted">${esc(note.date || '')}</span>${(note.tags || []).map((t) => `<span class="tag tag-sm">${esc(t)}</span>`).join('')}</span>
          </span>
        </summary>
        <div class="feynman-body">
          <div class="md">${renderMD(note.content)}</div>
          ${blob ? `<p><a class="text-link" href="${esc(blob)}" target="_blank" rel="noopener">在 GitHub 打开 / 编辑 ↗</a></p>` : ''}
        </div>
      </details>`;
  }).join('');
}

// ---------------------------------------------------------------- settings view

function renderSettings() {
  const s = state.settings;
  const panel = $('#settingsPanel');
  const last = state.lastSync
    ? new Date(state.lastSync).toLocaleString() + (s.token ? '' : '（只拉取，未回写）')
    : '尚未同步';
  const err = state.syncError ? `<p class="sync-error">${esc(state.syncError)}</p>` : '';

  panel.innerHTML = `
    <div class="panel">
      <h2>GitHub 同步</h2>
      <p class="hint">把每台设备的复习进度合并到仓库的 <code>progress/state.json</code>。如果站点在 GitHub Pages 上，仓库名会自动识别，通常只需要填 Token。</p>
      <div class="form-grid">
        <label>Owner<input id="setOwner" autocomplete="off" placeholder="你的 GitHub 用户名" value="${esc(s.owner)}"></label>
        <label>Repository<input id="setRepo" autocomplete="off" placeholder="仓库名" value="${esc(s.repo)}"></label>
        <label>Branch<input id="setBranch" autocomplete="off" placeholder="main" value="${esc(s.branch)}"></label>
        <label>每日新卡上限<input id="setNew" type="number" min="1" max="500" value="${esc(s.newPerDay)}"></label>
      </div>
      <label class="full">Fine-grained token
        <input id="setToken" type="password" autocomplete="off" spellcheck="false" placeholder="github_pat_…（只选这个仓库，Contents: Read and write）" value="${esc(s.token)}">
      </label>
      <p class="hint">Token 状态：${s.token ? '<strong class="token-ok">已配置</strong>（仅保存在这台设备）' : '<strong class="token-missing">未配置</strong> —— 进度只保存在本机，不会自动同步'}</p>
      <div class="btn-row">
        <button id="saveSettingsBtn" class="btn btn-primary">保存并同步</button>
        <button id="syncNowBtn" class="btn">立即同步</button>
        <button id="clearTokenBtn" class="btn btn-ghost">清除本机 Token</button>
      </div>
      <p class="hint">Token 只保存在这台设备的浏览器 localStorage 里，不会写进仓库。建议用 Fine-grained token：只选这个仓库 → Contents 设为 Read and write → 设置到期日。不要保存密码，也不要用带全仓库权限的经典 Token。</p>
      <p class="hint">上次同步：${esc(last)}${s.token ? '' : ' · 未配置 Token 时不会自动同步'}</p>
      ${err}
    </div>
    <div class="panel">
      <h2>进度备份</h2>
      <p class="hint">没有 Token、换浏览器或担心丢数据时，可以手动导出 / 导入进度（JSON）。导入会与本机进度按复习记录去重合并，不会清空已有记录。</p>
      <div class="btn-row">
        <button id="exportBtn" class="btn">导出进度 JSON</button>
        <label class="btn file-btn">导入并合并<input id="importFile" type="file" accept="application/json,.json" hidden></label>
      </div>
    </div>
    <div class="panel">
      <h2>本机状态</h2>
      <p class="hint">已加载问题卡 ${state.cards.length} 张、费曼笔记 ${state.feynman.length} 篇。<br>
      已学过 ${Object.keys(state.progress.cards).length} 张，今日已复习 ${reviewedTodayCount()} 张。<br>
      当前站点：${esc(location.origin + location.pathname)}</p>
    </div>`;

  $('#saveSettingsBtn').addEventListener('click', async () => {
    if (state.syncing || deletionPending) return toast('请等待操作完成后修改设置');
    const owner = $('#setOwner').value.trim();
    const repo = $('#setRepo').value.trim();
    const branch = $('#setBranch').value.trim() || 'main';
    const token = $('#setToken').value.trim();
    const n = parseInt($('#setNew').value, 10);
    if (!owner || !repo) { toast('请先填写 Owner 和 Repository'); return; }
    if (!Number.isFinite(n) || n < 1 || n > 500) { toast('每日新卡上限需要是 1–500 的整数'); return; }

    const repoChanged = owner !== state.settings.owner || repo !== state.settings.repo || branch !== state.settings.branch;
    state.settings = { ...state.settings, owner, repo, branch, token, newPerDay: n };
    saveSettings();
    if (repoChanged) {
      state.remoteSha = null;
      state.lastSync = 0;
    }
    state.syncMessage = '';
    state.syncError = '';
    if (token) {
      toast('设置已保存，正在同步…');
      await syncNow();
    } else {
      updateSyncStatus();
      toast('已保存；未配置 Token，进度只保存在本机', 3600);
    }
    if (state.tab === 'settings') renderSettings();
  });

  $('#syncNowBtn').addEventListener('click', async () => {
    await syncNow();
    if (state.tab === 'settings') renderSettings();
  });

  $('#clearTokenBtn').addEventListener('click', () => {
    if (state.syncing || deletionPending) return toast('请等待操作完成后修改设置');
    state.settings = { ...state.settings, token: '' };
    state.syncMessage = '';
    state.syncError = '';
    saveSettings();
    updateSyncStatus();
    renderSettings();
    toast('已清除本机 Token');
  });

  $('#exportBtn').addEventListener('click', exportProgress);

  $('#importFile').addEventListener('change', async (event) => {
    const file = event.target.files && event.target.files[0];
    if (!file) return;
    try {
      const obj = JSON.parse(await file.text());
      if (!obj || typeof obj !== 'object' || !obj.cards || typeof obj.cards !== 'object' || Array.isArray(obj.cards)) {
        throw new Error('不是有效的进度文件');
      }
      validateProgress(obj);
      state.progress = mergeProgress(state.progress, obj);
      saveProgress();
      toast('已导入并合并进度');
      syncSoon();
      if (state.tab === 'settings') renderSettings();
      else renderReview();
    } catch (error) {
      toast('导入失败：' + error.message, 4000);
    }
  });
}

function exportProgress() {
  const blob = new Blob([JSON.stringify(state.progress, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `aiinfra-progress-${dayKey(Date.now())}.json`;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  toast('已导出进度文件');
}

// ---------------------------------------------------------------- GitHub sync

function ghHeaders(extra = {}) {
  const headers = { Accept: 'application/vnd.github+json', ...extra };
  if (state.settings.token) headers.Authorization = 'Bearer ' + state.settings.token;
  return headers;
}

function ghContentsUrl(filePath, withRef = false) {
  const s = state.settings;
  const file = filePath.split('/').map(encodeURIComponent).join('/');
  const base = `https://api.github.com/repos/${encodeURIComponent(s.owner)}/${encodeURIComponent(s.repo)}/contents/${file}`;
  return withRef ? `${base}?ref=${encodeURIComponent(s.branch)}` : base;
}

async function ghFail(response, prefix) {
  let detail = '';
  try {
    const body = await response.json();
    detail = body && body.message ? body.message : '';
  } catch { /* ignore */ }
  let hint = '';
  if (response.status === 401) hint = '（Token 无效或已过期）';
  else if (response.status === 403 && detail.toLowerCase().includes('rate limit')) {
    hint = state.settings.token
      ? '（GitHub API 频率限制，稍后再试）'
      : '（请求没有携带 Token，匿名 API 每小时 60 次已用尽；在设置里填写 Fine-grained token 后重试）';
  } else if (response.status === 403) hint = '（Token 没有这个仓库的权限，或触发了 API 频率限制）';
  else if (response.status === 404) hint = '（仓库或分支不存在，或 Token 无权访问该仓库）';
  const error = new Error(`${prefix}：HTTP ${response.status}${detail ? ' ' + detail : ''}${hint}`);
  error.status = response.status;
  throw error;
}

function b64encode(text) {
  const bytes = new TextEncoder().encode(text);
  let binary = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(binary);
}

function b64decode(text) {
  const binary = atob(String(text).replace(/\s/g, ''));
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return new TextDecoder().decode(bytes);
}

function validateProgress(data) {
  if (!data || data.version !== 1 || data.app !== 'ai-infra-learning-kit' ||
      !data.cards || typeof data.cards !== 'object' || Array.isArray(data.cards)) {
    throw new Error('进度文件格式异常，已停止同步');
  }
  for (const card of Object.values(data.cards)) {
    if (!Number.isFinite(card?.lastReview) || !Array.isArray(card.history) ||
        card.history.some(e => !Number.isFinite(e?.t) || ![0,1,2,3].includes(e.g))) {
      throw new Error('复习记录异常，已停止同步');
    }
  }
}

async function pullRemote() {
  remoteCards = null;
  const response = await fetch(`${ghContentsUrl('progress/state.json', true)}&_=${Date.now()}`, {
    ...requestOptions(),
    headers: ghHeaders(),
    cache: 'no-store',
  });
  if (response.status === 404) {
    state.remoteSha = null;
    return;
  }
  if (!response.ok) await ghFail(response, '拉取进度失败');
  const data = await response.json();
  if (Array.isArray(data) || !data || typeof data !== 'object') throw new Error('远端的 progress/state.json 不是一个文件');
  state.remoteSha = data.sha || null;
  if (!state.remoteSha || !data.content || data.encoding === 'none') {
    throw new Error('远端内容不完整或超过 1 MB，已停止回写，请导出备份');
  }
  let remote;
  try {
    remote = JSON.parse(b64decode(data.content));
  } catch {
    throw new Error('远端 progress/state.json 不是有效的 JSON');
  }
  validateProgress(remote);
  remoteCards = JSON.stringify(remote.cards);
  state.progress = mergeProgress(state.progress, remote);
  saveProgress();
}

async function pushRemote() {
  if (!state.settings.token) return;
  for (let attempt = 0; attempt < 2; attempt++) {
    if (remoteCards === JSON.stringify(state.progress.cards)) return;
    const json = JSON.stringify(state.progress);
    if (new TextEncoder().encode(json).length > 1000000) {
      throw new Error('进度超过 1 MB，请导出备份并拆分存储');
    }
    const payload = {
      message: `progress: sync from ${location.host || 'local'} at ${new Date().toISOString()}`,
      content: b64encode(json),
      branch: state.settings.branch,
    };
    if (state.remoteSha) payload.sha = state.remoteSha;
    const response = await fetch(ghContentsUrl('progress/state.json'), {
      ...requestOptions(),
      method: 'PUT',
      headers: ghHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify(payload),
    });
    if (response.ok) {
      const data = await response.json();
      state.remoteSha = (data.content && data.content.sha) || state.remoteSha;
      return;
    }
    if ((response.status === 409 || response.status === 422) && attempt === 0) {
      // Someone else updated the file: merge their state, then retry with the fresh sha.
      await pullRemote();
      continue;
    }
    await ghFail(response, '保存进度失败');
  }
  throw new Error('保存进度失败：重试后仍然冲突');
}

function updateSyncStatus() {
  const el = $('#syncStatus');
  if (!el) return;
  let text;
  if (state.syncing) text = '同步中…';
  else if (state.syncMessage) text = state.syncMessage;
  else if (pending && state.settings.token) text = '待同步';
  else if (!repoReady()) text = '本机模式';
  else if (state.settings.token) text = state.lastSync ? `已同步 ${hhmm(state.lastSync)}` : '等待同步';
  else text = '未配置 Token · 仅本机';
  el.textContent = text;
  el.title = text;
  el.classList.toggle('is-error', text.includes('失败'));
}

function syncSoon() {
  if (!repoReady() || !state.settings.token) return;
  pending = true;
  state.syncMessage = '';
  updateSyncStatus();
  clearTimeout(syncTimer);
  syncTimer = setTimeout(() => { syncNow({ silent: true }); }, 2500);
}

function refreshAfterSync() {
  if (state.session) return;
  if (state.tab === 'review') renderReview();
  else if (state.tab === 'cards') renderCards();
  else if (state.tab === 'feynman') renderFeynman();
  else if (state.tab === 'settings') {
    const active = document.activeElement;
    const typing = active && active.closest && active.closest('#settingsPanel');
    if (!typing) renderSettings();
  }
}

async function syncNow({ silent = false } = {}) {
  if (state.syncing) { pending = true; return; }
  if (!repoReady()) {
    if (!silent) toast('请先在设置里填写 GitHub 仓库');
    updateSyncStatus();
    return;
  }
  state.syncing = true;
  state.syncError = '';
  updateSyncStatus();
  try {
    clearTimeout(syncTimer);
    do {
      pending = false;
      await pullRemote();
      if (state.settings.token) await pushRemote();
    } while (pending && state.settings.token);
    clearTimeout(syncTimer);
    state.lastSync = Date.now();
    state.syncMessage = '';
    if (!silent) toast(state.settings.token ? '已与 GitHub 同步' : '已拉取远端进度（未配置 Token，不回写）');
  } catch (error) {
    if (pending && state.settings.token) syncSoon();
    state.syncError = error.message;
    state.syncMessage = '同步失败：' + error.message;
    if (!silent) toast('同步失败：' + error.message, 5000);
  } finally {
    state.syncing = false;
    updateSyncStatus();
    refreshAfterSync();
  }
}

// ---------------------------------------------------------------- events & init

function onKeydown(event) {
  const s = state.session;
  if (!s || s.finished || state.tab !== 'review') return;
  const target = event.target;
  const typing = target && (target.tagName === 'TEXTAREA' || target.tagName === 'INPUT');
  if (!s.revealed) {
    if ((event.key === ' ' && !typing) || ((event.ctrlKey || event.metaKey) && event.key === 'Enter')) {
      event.preventDefault();
      revealAnswer();
    }
    return;
  }
  const map = { '1': GRADES.AGAIN, '2': GRADES.HARD, '3': GRADES.GOOD, '4': GRADES.EASY };
  if (!typing && Object.prototype.hasOwnProperty.call(map, event.key) && !event.ctrlKey && !event.metaKey && !event.altKey) {
    event.preventDefault();
    gradeCurrent(map[event.key]);
  }
}

function bindStaticEvents() {
  bindCardActions();
  for (const btn of $$('.tab')) btn.addEventListener('click', () => switchTab(btn.dataset.tab));
  $('#cardSearch').addEventListener('input', (event) => {
    state.ui.search = event.target.value;
    renderCardList();
  });
  for (const id of ['#newCardLink', '#newFeynmanLink']) {
    $(id).addEventListener('click', (event) => {
      if (!repoReady()) {
        event.preventDefault();
        toast('先在「设置」里填写 GitHub 仓库，才能一键新建文件');
      }
    });
  }
  document.addEventListener('keydown', onKeydown);
  window.addEventListener('online', () => {
    if (repoReady() && state.settings.token) syncNow({ silent: true });
  });
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && repoReady() && state.settings.token && !state.session && Date.now() - state.lastSync > 60_000) {
      syncNow({ silent: true });
    }
  });
}

async function init() {
  state.settings = loadSettings();
  state.progress = loadProgress();
  bindStaticEvents();
  updateSyncStatus();
  await loadContent();
  switchTab('review');
  updateSyncStatus();
  if (repoReady() && state.settings.token) syncNow({ silent: true });

  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }

  setInterval(() => {
    if (state.tab === 'review' && !state.session) renderReview();
  }, 60_000);
}

init();
