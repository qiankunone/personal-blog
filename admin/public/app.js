/* 星野手记 · 本地内容管理后台前端（零依赖原生 JS） */

const state = {
  content: null,
  config: null,
  filters: { query: '', year: 'all', month: 'all', tag: 'all' },
  publishTimer: null,
};

const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => Array.from(document.querySelectorAll(sel));

const TAPES = ['mint', 'lilac', 'apricot', 'slate', 'sky'];
const TILTS = [-0.8, 0.6, -0.4, 0.9, -0.6];
const ACCENTS = [
  'from-sky-200 via-cyan-100 to-blue-200',
  'from-indigo-200 via-violet-100 to-sky-200',
  'from-amber-100 via-orange-100 to-rose-200',
  'from-emerald-100 via-teal-100 to-cyan-200',
  'from-rose-100 via-pink-100 to-purple-200',
];

function esc(value = '') {
  return String(value).replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[c]);
}

async function api(url, options = {}) {
  const res = await fetch(url, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    body: options.body ? JSON.stringify(options.body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `请求失败（HTTP ${res.status}）`);
  return data;
}

function toast(message, type = '') {
  const el = document.createElement('div');
  el.className = `toast ${type}`;
  el.textContent = message;
  $('#toast-root').appendChild(el);
  setTimeout(() => el.remove(), 3600);
}

function openModal(title, bodyHtml, footHtml) {
  $('#modal-root').innerHTML = `
    <div class="modal-mask" role="dialog" aria-modal="true">
      <div class="modal">
        <div class="modal-head"><h2>${esc(title)}</h2><button class="modal-close" data-action="close-modal" aria-label="关闭">×</button></div>
        <div class="modal-body">${bodyHtml}</div>
        <div class="modal-foot">${footHtml}</div>
      </div>
    </div>`;
}

function closeModal() {
  $('#modal-root').innerHTML = '';
}

function field(label, name, value, opts = {}) {
  const { type = 'text', full = false, rows = 0, hint = '', options = null, readonly = false } = opts;
  let control;
  if (options) {
    control = `<select name="${name}" ${readonly ? 'disabled' : ''}>${options.map((o) => {
      const val = typeof o === 'string' ? o : o.value;
      const text = typeof o === 'string' ? o : o.label;
      return `<option value="${esc(val)}" ${String(value) === String(val) ? 'selected' : ''}>${esc(text)}</option>`;
    }).join('')}</select>`;
  } else if (rows) {
    control = `<textarea name="${name}" rows="${rows}" ${readonly ? 'readonly' : ''}>${esc(value)}</textarea>`;
  } else {
    control = `<input type="${type}" name="${name}" value="${esc(value)}" ${readonly ? 'readonly' : ''} />`;
  }
  return `<label class="field ${full ? 'full' : ''}"><span>${esc(label)}</span>${control}${hint ? `<div class="form-hint">${esc(hint)}</div>` : ''}</label>`;
}

function accentGradient(accent) {
  const map = {
    'from-sky-200 via-cyan-100 to-blue-200': 'linear-gradient(90deg,#bae6fd,#cffafe,#bfdbfe)',
    'from-indigo-200 via-violet-100 to-sky-200': 'linear-gradient(90deg,#c7d2fe,#ede9fe,#bae6fd)',
    'from-amber-100 via-orange-100 to-rose-200': 'linear-gradient(90deg,#fef3c7,#ffedd5,#fecdd3)',
    'from-emerald-100 via-teal-100 to-cyan-200': 'linear-gradient(90deg,#a7f3d0,#ccfbf1,#a5f3fc)',
    'from-rose-100 via-pink-100 to-purple-200': 'linear-gradient(90deg,#ffe4e6,#fce7f3,#e9d5ff)',
  };
  return map[accent] || map[ACCENTS[0]];
}

function parseTags(value) {
  return Array.from(new Set(String(value || '').split(/[,，]/).map((s) => s.trim()).filter(Boolean)));
}

function parseLines(value) {
  return String(value || '').split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
}

async function persist(successText = '已保存，本地博客会自动刷新') {
  const res = await api('/api/content', { method: 'PUT', body: state.content });
  toast(`${successText}（备份：${res.backup}）`, 'ok');
  return res;
}

// ---------- 文章管理 ----------

function renderPostFilterOptions() {
  const posts = state.content.posts;
  const years = Array.from(new Set(posts.map((p) => p.date.slice(0, 4)))).sort().reverse();
  const tags = Array.from(new Set(posts.flatMap((p) => p.tags))).sort();

  const yearSel = $('#post-year');
  const monthSel = $('#post-month');
  const tagSel = $('#post-tag');
  const curYear = state.filters.year;
  const curMonth = state.filters.month;
  const curTag = state.filters.tag;

  yearSel.innerHTML = '<option value="all">全部年份</option>' +
    years.map((y) => `<option value="${y}" ${curYear === y ? 'selected' : ''}>${y} 年</option>`).join('');

  const months = Array.from(new Set(
    posts.filter((p) => curYear === 'all' || p.date.startsWith(curYear)).map((p) => p.date.slice(0, 7)),
  )).sort().reverse();
  monthSel.innerHTML = '<option value="all">全部月份</option>' +
    months.map((m) => `<option value="${m}" ${curMonth === m ? 'selected' : ''}>${Number(m.slice(5, 7))} 月</option>`).join('');
  if (!months.includes(curMonth) && curMonth !== 'all') {
    state.filters.month = 'all';
    monthSel.value = 'all';
  }

  tagSel.innerHTML = '<option value="all">全部标签</option>' +
    tags.map((t) => `<option value="${esc(t)}" ${curTag === t ? 'selected' : ''}>${esc(t)}</option>`).join('');
}

function filteredPosts() {
  const { query, year, month, tag } = state.filters;
  const q = query.trim().toLowerCase();
  return state.content.posts
    .slice()
    .sort((a, b) => b.date.localeCompare(a.date))
    .filter((p) => {
      if (year !== 'all' && !p.date.startsWith(year)) return false;
      if (month !== 'all' && !p.date.startsWith(month)) return false;
      if (tag !== 'all' && !p.tags.includes(tag)) return false;
      if (!q) return true;
      const haystack = [p.title, p.excerpt, ...p.tags, ...p.sections.map((s) => s.text)].join(' ').toLowerCase();
      return haystack.includes(q);
    });
}

function renderPosts() {
  renderPostFilterOptions();
  const list = filteredPosts();
  $('#post-count').textContent = `共 ${list.length} 篇 / 全部 ${state.content.posts.length} 篇`;
  $('#post-list').innerHTML = list.length ? list.map((p) => `
    <tr>
      <td class="muted">${esc(p.date)}</td>
      <td class="title-cell">${esc(p.title)}<div class="muted" style="font-weight:400">${esc(p.excerpt)}</div></td>
      <td>${p.tags.map((t) => `<span class="tag">${esc(t)}</span>`).join('')}</td>
      <td>${p.sections.length}</td>
      <td class="muted">${esc(p.readTime || '—')}</td>
      <td>
        <div class="row-actions">
          <button class="btn small ghost" data-action="edit-post" data-id="${esc(p.id)}">编辑</button>
          <button class="btn small danger" data-action="delete-post" data-id="${esc(p.id)}">删除</button>
        </div>
      </td>
    </tr>`).join('') : '<tr class="empty-row"><td colspan="6">没有匹配的文章，试试调整筛选条件。</td></tr>';
}

function openPostModal(id) {
  const isNew = !id;
  const post = isNew ? null : state.content.posts.find((p) => p.id === id);
  if (!isNew && !post) return toast('文章不存在', 'error');

  const body = [
    field('标题', 'title', post?.title || '', { full: true }),
    field('发布日期', 'date', post?.date || new Date().toISOString().slice(0, 10), { type: 'date' }),
    field('阅读时长', 'readTime', post?.readTime || '4 分钟'),
    field('标签', 'tags', (post?.tags || []).join(', '), { full: true, hint: '多个标签用逗号分隔，如：更新, 技术' }),
    field('摘要', 'excerpt', post?.excerpt || '', { full: true }),
    field('正文', 'sections', (post?.sections || []).map((s) => s.text).join('\n'), {
      full: true, rows: 12, hint: '一行一段，保存时会自动套用错落便签样式（胶带颜色与角度自动分配）。',
    }),
  ].join('');

  const foot = `${isNew ? '' : `<span class="muted" style="margin-right:auto">ID：${esc(post.id)}</span>`}
    <button class="btn ghost" data-action="close-modal">取消</button>
    <button class="btn primary" data-action="save-post" data-id="${esc(id || '')}">保存文章</button>`;
  openModal(isNew ? '新增文章' : '编辑文章', body, foot);
}

function savePost(id) {
  const modal = $('.modal');
  const get = (name) => modal.querySelector(`[name="${name}"]`).value;
  const title = get('title').trim();
  const date = get('date');
  if (!title) return toast('请填写标题', 'error');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return toast('请选择发布日期', 'error');

  const lines = parseLines(get('sections'));
  if (!lines.length) return toast('请至少写一段正文', 'error');
  const sections = lines.map((text, i) => ({
    kind: 'note', text, tape: TAPES[i % TAPES.length], tilt: TILTS[i % TILTS.length],
  }));

  const payload = {
    title, date,
    excerpt: get('excerpt').trim(),
    tags: parseTags(get('tags')),
    readTime: get('readTime').trim() || '4 分钟',
    sections,
  };

  if (id) {
    const idx = state.content.posts.findIndex((p) => p.id === id);
    if (idx < 0) return toast('文章不存在', 'error');
    state.content.posts[idx] = { ...state.content.posts[idx], ...payload };
  } else {
    const maxEntry = state.content.posts.reduce((m, p) => Math.max(m, Number(p.entry) || 0), 0);
    state.content.posts.unshift({
      id: `post-${Date.now()}`,
      entry: maxEntry + 1,
      ...payload,
    });
  }
  persist().then(() => {
    closeModal();
    renderPosts();
  }).catch((e) => toast(e.message, 'error'));
}

function confirmDeletePost(id) {
  const post = state.content.posts.find((p) => p.id === id);
  if (!post) return;
  openModal('删除文章', `<p>确定要删除「${esc(post.title)}」吗？保存后会同步删除线上版本（需重新发布）。可用备份恢复。</p>`,
    `<button class="btn ghost" data-action="close-modal">取消</button>
     <button class="btn danger" data-action="confirm-delete-post" data-id="${esc(id)}">确认删除</button>`);
}

// ---------- 应用管理 ----------

function renderApps() {
  $('#app-list').innerHTML = state.content.apps.map((a) => `
    <div class="app-card">
      <div class="app-thumb" style="background:${accentGradient(a.accent)}"><strong>${esc(a.name)}</strong></div>
      <div class="app-body">
        <h3>${esc(a.name)}</h3>
        <p class="tagline">${esc(a.tagline)}</p>
        <p class="desc">${esc(a.description)}</p>
        <div>${a.tags.map((t) => `<span class="tag">${esc(t)}</span>`).join('')}</div>
      </div>
      <div class="app-foot">
        <a href="${esc(a.url)}" target="_blank" rel="noopener noreferrer">${esc(a.url)} ↗</a>
        <div class="row-actions">
          <button class="btn small ghost" data-action="edit-app" data-id="${esc(a.id)}">编辑</button>
          <button class="btn small danger" data-action="delete-app" data-id="${esc(a.id)}">删除</button>
        </div>
      </div>
    </div>`).join('') || '<div class="empty-row">还没有应用，点右上角新增。</div>';
}

function openAppModal(id) {
  const isNew = !id;
  const app = isNew ? null : state.content.apps.find((a) => a.id === id);
  if (!isNew && !app) return toast('应用不存在', 'error');

  const body = [
    field('名称', 'name', app?.name || '', { full: true }),
    field('一句话标语', 'tagline', app?.tagline || ''),
    field('图标', 'icon', app?.icon || 'sparkles', {
      options: [
        { value: 'gamepad', label: '游戏手柄' },
        { value: 'library', label: '书架' },
        { value: 'clapperboard', label: '场记板' },
        { value: 'sparkles', label: '星光' },
      ],
    }),
    field('胶带颜色', 'tape', app?.tape || 'mint', {
      options: TAPES.map((t) => ({ value: t, label: t })),
    }),
    field('跳转链接', 'url', app?.url || '', { full: true }),
    field('缩略图配色', 'accent', app?.accent || ACCENTS[0], {
      full: true, options: ACCENTS.map((a) => ({ value: a, label: a })),
    }),
    field('标签', 'tags', (app?.tags || []).join(', '), { full: true, hint: '多个标签用逗号分隔' }),
    field('简介', 'description', app?.description || '', { full: true, rows: 4 }),
  ].join('');

  const foot = `<button class="btn ghost" data-action="close-modal">取消</button>
    <button class="btn primary" data-action="save-app" data-id="${esc(id || '')}">保存应用</button>`;
  openModal(isNew ? '新增应用' : '编辑应用', body, foot);
}

function saveApp(id) {
  const modal = $('.modal');
  const get = (name) => modal.querySelector(`[name="${name}"]`).value;
  const name = get('name').trim();
  if (!name) return toast('请填写应用名称', 'error');

  const payload = {
    name,
    tagline: get('tagline').trim(),
    description: get('description').trim(),
    tags: parseTags(get('tags')),
    url: get('url').trim(),
    icon: get('icon'),
    accent: get('accent'),
    tape: get('tape'),
  };

  if (id) {
    const idx = state.content.apps.findIndex((a) => a.id === id);
    if (idx < 0) return toast('应用不存在', 'error');
    state.content.apps[idx] = { ...state.content.apps[idx], ...payload };
  } else {
    state.content.apps.push({ id: `app-${Date.now()}`, ...payload });
  }
  persist().then(() => {
    closeModal();
    renderApps();
  }).catch((e) => toast(e.message, 'error'));
}

function confirmDeleteApp(id) {
  const app = state.content.apps.find((a) => a.id === id);
  if (!app) return;
  openModal('删除应用', `<p>确定要删除「${esc(app.name)}」吗？</p>`,
    `<button class="btn ghost" data-action="close-modal">取消</button>
     <button class="btn danger" data-action="confirm-delete-app" data-id="${esc(id)}">确认删除</button>`);
}

// ---------- 站点信息 ----------

function renderProfile() {
  const p = state.content.profile;
  $('#profile-form').innerHTML = [
    field('站点名称', 'siteName', p.siteName),
    field('英文副标题', 'siteNameEn', p.siteNameEn),
    field('首页介绍', 'intro', p.intro, { full: true, rows: 2 }),
    field('状态签名', 'status', p.status, { full: true }),
    field('关于我的段落', 'about', p.about.join('\n'), {
      full: true, rows: 6, hint: '一行一段，会自动转成 About 页的多个段落。',
    }),
    field('邮箱', 'email', p.email),
    field('GitHub 链接', 'github', p.github),
    `<div class="form-actions"><button class="btn primary" type="submit">保存站点信息</button></div>`,
  ].join('');
}

function saveProfile() {
  const form = $('#profile-form');
  const get = (name) => form.querySelector(`[name="${name}"]`).value;
  state.content.profile = {
    ...state.content.profile,
    siteName: get('siteName').trim(),
    siteNameEn: get('siteNameEn').trim(),
    intro: get('intro').trim(),
    status: get('status').trim(),
    about: parseLines(get('about')),
    email: get('email').trim(),
    github: get('github').trim(),
  };
  persist().then(() => {
    $('#site-name').textContent = state.content.profile.siteName;
    toast('站点信息已保存', 'ok');
  }).catch((e) => toast(e.message, 'error'));
}

// ---------- 发布与备份 ----------

function renderPublishStatus(st) {
  const status = $('#ops-status');
  const log = $('#publish-log');
  const buttons = [$('#publish-btn'), $('#publish-btn-2')];

  if (!st) return;
  status.textContent = st.running ? `进行中 · ${st.phase}` : (st.ok === true ? '上次发布成功' : st.ok === false ? '上次发布失败' : '就绪');
  status.style.color = st.ok === false ? 'var(--danger)' : st.running ? 'var(--accent)' : 'var(--ink)';
  log.textContent = st.log && st.log.length ? st.log.join('\n') : '尚未发布。';
  log.scrollTop = log.scrollHeight;
  buttons.forEach((b) => { b.disabled = !!st.running; b.textContent = st.running ? '发布中…' : '发布到公网'; });
}

async function pollPublish() {
  try {
    const st = await api('/api/publish-status');
    renderPublishStatus(st);
    if (st.running) {
      state.publishTimer = setTimeout(pollPublish, 1500);
    } else {
      state.publishTimer = null;
      if (st.ok) toast(`发布成功：${state.config.publicUrl}`, 'ok');
      else if (st.ok === false) toast(`发布失败：${st.message}`, 'error');
      loadBackups();
    }
  } catch (e) {
    state.publishTimer = null;
    toast(e.message, 'error');
  }
}

async function doPublish() {
  try {
    await api('/api/publish', { method: 'POST' });
    toast('发布任务已启动，正在构建…');
    renderPublishStatus({ running: true, phase: '构建中', log: ['任务已启动…'], ok: null });
    pollPublish();
  } catch (e) {
    toast(e.message, 'error');
  }
}

async function loadBackups() {
  try {
    const items = await api('/api/backups');
    $('#backup-list').innerHTML = items.length ? items.map((b) => `
      <tr>
        <td>${esc(b.name)}</td>
        <td class="muted">${new Date(b.mtime).toLocaleString('zh-CN')}</td>
        <td class="muted">${(b.size / 1024).toFixed(1)} KB</td>
        <td><button class="btn small ghost" data-action="restore" data-name="${esc(b.name)}">恢复</button></td>
      </tr>`).join('') : '<tr class="empty-row"><td colspan="4">暂无备份</td></tr>';
  } catch (e) {
    toast(e.message, 'error');
  }
}

function confirmRestore(name) {
  openModal('恢复备份', `<p>确定要用「${esc(name)}」覆盖当前内容吗？<br />当前内容会先自动备份一份，可再次恢复。</p>`,
    `<button class="btn ghost" data-action="close-modal">取消</button>
     <button class="btn primary" data-action="confirm-restore" data-name="${esc(name)}">确认恢复</button>`);
}

// ---------- 事件绑定 ----------

function activateTab(tab) {
  const btn = $(`.nav-item[data-tab="${tab}"]`);
  if (!btn) return;
  $$('.nav-item').forEach((b) => b.classList.toggle('active', b === btn));
  $$('.panel').forEach((p) => p.classList.toggle('active', p.id === `panel-${tab}`));
  if (tab === 'ops') loadBackups();
}

function bindEvents() {
  $$('.nav-item').forEach((btn) => btn.addEventListener('click', () => {
    activateTab(btn.dataset.tab);
    history.replaceState(null, '', `#${btn.dataset.tab}`);
  }));

  window.addEventListener('hashchange', () => {
    const tab = location.hash.slice(1);
    if (tab) activateTab(tab);
  });

  $('#publish-btn').addEventListener('click', doPublish);
  $('#publish-btn-2').addEventListener('click', doPublish);

  $('#add-post-btn').addEventListener('click', () => openPostModal());
  $('#add-app-btn').addEventListener('click', () => openAppModal());
  $('#save-profile-btn').addEventListener('click', saveProfile);
  $('#profile-form').addEventListener('submit', (e) => { e.preventDefault(); saveProfile(); });

  $('#post-query').addEventListener('input', (e) => { state.filters.query = e.target.value; renderPosts(); });
  $('#post-year').addEventListener('change', (e) => {
    state.filters.year = e.target.value;
    state.filters.month = 'all';
    renderPosts();
  });
  $('#post-month').addEventListener('change', (e) => { state.filters.month = e.target.value; renderPosts(); });
  $('#post-tag').addEventListener('change', (e) => { state.filters.tag = e.target.value; renderPosts(); });
  $('#clear-filters').addEventListener('click', () => {
    state.filters = { query: '', year: 'all', month: 'all', tag: 'all' };
    $('#post-query').value = '';
    renderPosts();
  });

  $('#backup-btn').addEventListener('click', async () => {
    try {
      const res = await api('/api/backup', { method: 'POST' });
      toast(`已备份：${res.name}`, 'ok');
      loadBackups();
    } catch (e) { toast(e.message, 'error'); }
  });

  // 全局事件委托：列表操作 + 弹窗操作
  document.addEventListener('click', (e) => {
    const target = e.target.closest('[data-action]');
    if (!target) return;
    const { action, id, name } = target.dataset;
    switch (action) {
      case 'close-modal': closeModal(); break;
      case 'edit-post': openPostModal(id); break;
      case 'delete-post': confirmDeletePost(id); break;
      case 'save-post': savePost(id || null); break;
      case 'confirm-delete-post':
        state.content.posts = state.content.posts.filter((p) => p.id !== id);
        persist('文章已删除').then(() => { closeModal(); renderPosts(); }).catch((err) => toast(err.message, 'error'));
        break;
      case 'edit-app': openAppModal(id); break;
      case 'delete-app': confirmDeleteApp(id); break;
      case 'save-app': saveApp(id || null); break;
      case 'confirm-delete-app':
        state.content.apps = state.content.apps.filter((a) => a.id !== id);
        persist('应用已删除').then(() => { closeModal(); renderApps(); }).catch((err) => toast(err.message, 'error'));
        break;
      case 'restore': confirmRestore(name); break;
      case 'confirm-restore':
        api('/api/restore', { method: 'POST', body: { name } })
          .then(async (res) => {
            toast(res.message, 'ok');
            closeModal();
            state.content = await api('/api/content');
            renderPosts(); renderApps(); renderProfile();
            loadBackups();
          })
          .catch((err) => toast(err.message, 'error'));
        break;
      default: break;
    }
  });

  document.addEventListener('click', (e) => {
    if (e.target.classList.contains('modal-mask')) closeModal();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeModal();
  });
}

async function init() {
  try {
    [state.content, state.config] = await Promise.all([api('/api/content'), api('/api/config')]);
    $('#site-name').textContent = state.content.profile.siteName;
    $('#public-link').href = state.config.publicUrl;
    $('#ops-url').href = state.config.publicUrl;
    $('#ops-url').textContent = state.config.publicUrl;
    $('#ops-resource').textContent = state.config.resourceId;
    renderPosts();
    renderApps();
    renderProfile();
    bindEvents();
    const initialTab = location.hash.slice(1);
    if (initialTab) activateTab(initialTab);
    const st = await api('/api/publish-status');
    renderPublishStatus(st);
    loadBackups();
  } catch (e) {
    toast('初始化失败：' + e.message, 'error');
  }
}

init();
