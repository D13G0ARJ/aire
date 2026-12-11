'use strict';
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];

// ---------- iconos ----------
const P = 'fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"';
const ICONS = {
  folder: `<path d="M3 7.5A2.5 2.5 0 0 1 5.5 5h3.6l2 2h7.4A2.5 2.5 0 0 1 21 9.5v8a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 17.5z"/>`,
  file: `<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/>`,
  pie: `<path d="M12 3a9 9 0 1 0 9 9h-9z"/><path d="M15 3.5A9 9 0 0 1 20.5 9H15z"/>`,
  spark: `<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M18 6l-2.5 2.5M8.5 15.5 6 18"/>`,
  shield: `<path d="M12 3 5 6v5c0 4.5 3 8.3 7 10 4-1.7 7-5.5 7-10V6z"/><path d="m9 12 2 2 4-4"/>`,
  search: `<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/>`,
  up: `<path d="M12 19V5M6 11l6-6 6 6"/>`,
  open: `<path d="M14 4h6v6M20 4l-8 8"/><path d="M18 14v4a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4"/>`,
  refresh: `<path d="M20 12a8 8 0 1 1-2.3-5.7L20 8.5"/><path d="M20 4v4.5h-4.5"/>`,
  trash: `<path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3"/>`,
  lock: `<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>`,
  check: `<path d="m5 12 5 5 9-10" stroke-width="2.6"/>`,
  win: `<path d="M4 5.5 11 4.5v7H4zM13 4.2 20 3v8.5h-7zM4 13h7v6.5L4 18.5zM13 13h7V21l-7-1.2z"/>`,
  apps: `<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>`,
  gear: `<circle cx="12" cy="12" r="3"/><path d="M12 2.5v3M12 18.5v3M21.5 12h-3M5.5 12h-3M18.7 5.3l-2.1 2.1M7.4 16.6l-2.1 2.1M18.7 18.7l-2.1-2.1M7.4 7.4 5.3 5.3"/>`,
  bin: `<path d="M5 7h14l-1.2 12.2a2 2 0 0 1-2 1.8H8.2a2 2 0 0 1-2-1.8z"/><path d="M3.5 7h17M9 4h6"/><path d="m9.5 13 2-2 2 2M11.5 11v5"/>`,
  video: `<rect x="3" y="6" width="13" height="12" rx="2"/><path d="m16 10 5-3v10l-5-3"/>`,
  image: `<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="1.8"/><path d="m21 16-5-5-9 9"/>`,
  music: `<path d="M9 18V5l11-2v13"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/>`,
  doc: `<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h4"/>`,
  zip: `<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M11 4v2M11 8v2M11 12v2M10 16h2v2h-2z"/>`,
  app: `<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M7 6.5h.01"/>`,
  game: `<path d="M6 8h12a4 4 0 0 1 3.9 4.9l-1 4A2.5 2.5 0 0 1 16.7 18l-2.2-2h-5l-2.2 2a2.5 2.5 0 0 1-4.2-1.1l-1-4A4 4 0 0 1 6 8z"/><path d="M8 11v3M6.5 12.5h3M16 12h.01M18 13.5h.01"/>`,
  disk: `<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 14h18M17 16.5h.01"/>`,
  code: `<path d="m8 8-4 4 4 4M16 8l4 4-4 4M13.5 5l-3 14"/>`,
  other: `<circle cx="6" cy="12" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="18" cy="12" r="1.3"/>`,
  temp: `<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3 2"/>`,
  web: `<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.5 2.6 3.5 5.4 3.5 8.5s-1 5.9-3.5 8.5c-2.5-2.6-3.5-5.4-3.5-8.5s1-5.9 3.5-8.5"/>`,
  crash: `<path d="M12 3 2.5 20h19z"/><path d="M12 10v4M12 17h.01"/>`,
};
const icon = n => `<i data-icon="${n}"><svg viewBox="0 0 24 24" ${P}>${ICONS[n] || ICONS.other}</svg></i>`;
function paintIcons(root = document) {
  root.querySelectorAll('i[data-icon]:empty').forEach(el => { el.outerHTML = icon(el.dataset.icon); });
}

// ---------- utilidades ----------
function fmt(b) {
  if (!b) return '0 KB';
  const u = ['bytes', 'KB', 'MB', 'GB', 'TB']; let i = 0;
  while (b >= 1024 && i < u.length - 1) { b /= 1024; i++; }
  return (i ? b.toFixed(b < 10 ? 1 : 0) : b) + ' ' + u[i];
}
const num = n => n.toLocaleString('es');
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pct = (a, b) => (b ? Math.round((a / b) * 1000) / 10 : 0);

const CAT = {
  video: { name: 'Videos', ico: 'video', color: '#8E5BD9', hint: 'películas, grabaciones, clips' },
  imagen: { name: 'Fotos e imágenes', ico: 'image', color: '#E0559A', hint: 'fotos, capturas, diseños' },
  musica: { name: 'Música y audio', ico: 'music', color: '#F08A24', hint: 'canciones, audios' },
  documento: { name: 'Documentos', ico: 'doc', color: '#3D7BE0', hint: 'PDF, Word, Excel…' },
  comprimido: { name: 'Comprimidos', ico: 'zip', color: '#C9A227', hint: 'ZIP, RAR, ISO' },
  programa: { name: 'Programas', ico: 'app', color: '#1FA39A', hint: 'instaladores, .exe, librerías' },
  juego: { name: 'Datos de juegos', ico: 'game', color: '#4C9A3C', hint: 'mapas, texturas, paquetes' },
  disco: { name: 'Discos virtuales', ico: 'disk', color: '#D3452F', hint: 'Docker, WSL, máquinas virtuales' },
  codigo: { name: 'Código', ico: 'code', color: '#5B6478', hint: 'proyectos, librerías de programación' },
  otro: { name: 'Otros', ico: 'other', color: '#A39E92', hint: 'cachés, datos de programas, varios' },
};
const DIR_COLORS = ['#3D7BE0', '#1FA39A', '#8E5BD9', '#E8613C', '#4C9A3C', '#C9A227', '#E0559A', '#5B6478', '#2C8FB8', '#B0624A'];

// Explicaciones amigables de carpetas conocidas
const KNOWN = [
  [/^node_modules$/i, 'Librerías de un proyecto. Se recuperan con "npm install".'],
  [/^\.next$/i, 'Caché de un proyecto Next.js. Se vuelve a crear sola.'],
  [/^(dist|build|out|win-unpacked)$/i, 'Resultado de compilar un proyecto. Se puede volver a generar.'],
  [/^steamapps$/i, 'Juegos de Steam. Desinstálalos desde Steam.'],
  [/^(Epic Games|Riot Games|XboxGames)$/i, 'Juegos instalados. Desinstálalos desde su launcher.'],
  [/^Downloads$|^Descargas$/i, 'Tus descargas: suele haber instaladores viejos que ya no necesitas.'],
  [/^\.gradle$/i, 'Caché de Android/Gradle (se limpia en "Limpieza segura").'],
  [/^Windows$/i, 'Sistema operativo. No se toca.'],
  [/^\.android$/i, 'Emuladores y ajustes de Android Studio.'],
  [/^wamp64$|^xampp$/i, 'Servidor local (WAMP/XAMPP) con tus proyectos web y bases de datos.'],
];
const knownHint = name => { for (const [re, t] of KNOWN) if (re.test(name)) return t; return ''; };

// ---------- estado ----------
const S = { drives: [], sel: null, root: null, segs: [], view: 'welcome', summary: null, clean: null, cleanSel: new Set() };

function show(view) {
  S.view = view;
  for (const v of ['welcome', 'scan', 'explore', 'top', 'types', 'clean']) {
    const el = $('#v-' + v), was = el.hidden;
    el.hidden = v !== view;
    if (v === view && was) { el.classList.remove('enter'); void el.offsetWidth; el.classList.add('enter'); }
  }
  $$('.nav-btn').forEach(b => b.classList.toggle('on', b.dataset.view === view));
  if (view === 'explore') renderNode();
  if (view === 'top') renderTop();
  if (view === 'types') renderTypes();
  if (view === 'clean') renderClean();
}

let toastT;
function toast(msg, bad) {
  const t = $('#toast');
  t.innerHTML = icon(bad ? 'shield' : 'check') + '<span></span>'; t.querySelector('span').textContent = msg;
  t.className = 'toast' + (bad ? ' bad' : ''); t.hidden = false;
  clearTimeout(toastT); toastT = setTimeout(() => { t.classList.add('out'); setTimeout(() => (t.hidden = true), 250); }, bad ? 7000 : 4200);
}

// tooltip
const tip = $('#tip');
document.addEventListener('mousemove', e => {
  const el = e.target.closest('[data-tip]');
  if (!el) { tip.hidden = true; return; }
  tip.innerHTML = el.dataset.tip; tip.hidden = false;
  const r = tip.getBoundingClientRect();
  let x = e.clientX + 14, y = e.clientY + 16;
  if (x + r.width > innerWidth - 8) x = e.clientX - r.width - 10;
  if (y + r.height > innerHeight - 8) y = e.clientY - r.height - 12;
  tip.style.left = x + 'px'; tip.style.top = y + 'px';
});

// ---------- discos ----------
async function loadDrives() {
  S.drives = await api.drives();
  if (!S.sel && S.drives.length) S.sel = S.drives[0].root;
  renderDrives();
}
let drivesKey = '';
function renderDrives() {
  const key = JSON.stringify([S.sel, S.drives.map(d => [d.root, d.label, Math.round(d.free / 1e8)])]);
  if (key === drivesKey) return;
  const first = !drivesKey; drivesKey = key;
  $('#drives').classList.toggle('no-anim', !first);
  $('#drives').innerHTML = S.drives.map(d => {
    const p = pct(d.used, d.total), low = d.free / d.total < 0.12;
    return `<button class="drive ${S.sel === d.root ? 'sel' : ''}" data-root="${esc(d.root)}">
      <div class="drive-top"><span class="drive-name">Disco ${esc(d.letter)}</span><span class="drive-label">${esc(d.label)}</span></div>
      <div class="bar ${low ? 'warn' : ''}"><i style="width:${p}%"></i></div>
      <div class="drive-free ${low ? 'low' : ''}"><b>${fmt(d.free)} libres</b> de ${fmt(d.total)}</div>
    </button>`;
  }).join('');
  const d = S.drives.find(x => x.root === S.sel);
  if (d) {
    const p = pct(d.used, d.total);
    countUp($('#ringPct'), Math.round(p), '%');
    drawRing(p, d.free / d.total < 0.12);
    $('#btnScan span').textContent = `Analizar disco ${d.letter}`;
    $('#welcomeSub').innerHTML = `Tienes <b>${fmt(d.free)}</b> libres de ${fmt(d.total)}. Analiza el disco y te muestro, de mayor a menor, qué carpetas y archivos ocupan más.`;
  }
}
function drawRing(p, low) {
  const r = 52, c = 2 * Math.PI * r, len = (p / 100) * c;
  let used = $('#bigRing .used');
  if (!used) {
    $('#bigRing').innerHTML = `<circle cx="60" cy="60" r="${r}" fill="none" stroke="#2E9E7B" stroke-width="14" opacity=".9"/>
      <circle class="used" cx="60" cy="60" r="${r}" fill="none" stroke-width="14" stroke-linecap="round" stroke-dasharray="0 ${c}"/>`;
    used = $('#bigRing .used');
    used.getBoundingClientRect();
  }
  used.setAttribute('stroke', low ? '#D3452F' : '#E8613C');
  requestAnimationFrame(() => used.setAttribute('stroke-dasharray', `${len} ${c}`));
}
function countUp(el, to, suffix = '') {
  const from = parseInt(el.textContent) || 0, t0 = performance.now(), dur = 1100;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || from === to) { el.textContent = to + suffix; return; }
  const step = t => { const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3); el.textContent = Math.round(from + (to - from) * e) + suffix; if (k < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
}
$('#drives').addEventListener('click', e => {
  const b = e.target.closest('.drive'); if (!b) return;
  S.sel = b.dataset.root; renderDrives();
  if (S.view === 'scan') return;
  if (S.root && S.root.toLowerCase() === S.sel.toLowerCase()) show('explore'); else show('welcome');
});

// ---------- escaneo ----------
let scanStart = 0;
function startScan(root) {
  S.root = root; S.segs = []; S.summary = null;
  $('#scanRoot').textContent = root;
  ['#sBytes', '#sFiles', '#sDirs'].forEach(s => ($(s).textContent = '0'));
  $('#sCurrent').textContent = '';
  $$('.nav-btn').forEach(b => { if (b.dataset.view !== 'clean') b.disabled = true; });
  show('scan');
  scanStart = Date.now();
  api.scan(root);
}
$('#btnScan').onclick = () => S.sel && startScan(S.sel);
$('#btnRescan').onclick = () => S.root && startScan(S.root);
$('#btnCancel').onclick = async () => { await api.cancel(); S.root = null; show('welcome'); };
$('#pickFolder').onclick = async () => {
  const p = await api.pickFolder();
  if (p) startScan(p);
};
api.onProgress(m => {
  $('#sBytes').textContent = fmt(m.bytes);
  $('#sFiles').textContent = num(m.files);
  $('#sDirs').textContent = num(m.dirs);
  $('#sCurrent').textContent = m.current;
});
api.onDone(async m => {
  S.summary = m;
  $$('.nav-btn').forEach(b => (b.disabled = false));
  loadDrives();
  show('explore');
  const secs = Math.round(m.ms / 1000);
  toast(`Listo: ${num(m.files)} archivos revisados en ${secs} s.` + (m.errors ? ` (${num(m.errors)} carpetas sin permiso de lectura se saltaron)` : ''));
});
api.onError(msg => { toast('No se pudo analizar: ' + msg, true); show('welcome'); });

// ---------- explorar ----------
let cur = null;
async function renderNode() {
  cur = await api.node(S.segs);
  if (!cur) { S.segs = []; cur = await api.node([]); if (!cur) return; }
  const name = S.segs.length ? S.segs[S.segs.length - 1] : cur.path;
  $('#exTitle').textContent = name;
  $('#exSub').innerHTML = `<b>${fmt(cur.size)}</b> en ${num(cur.files)} archivos` + (cur.denied ? ' · sin permiso para ver dentro' : '');
  // migas
  const parts = [`<button data-depth="0">${esc(S.root)}</button>`];
  S.segs.forEach((s, i) => parts.push(`<span>›</span><button data-depth="${i + 1}">${esc(s)}</button>`));
  $('#crumbs').innerHTML = parts.join('');
  $('#btnUp').disabled = !S.segs.length;
  renderList();
  renderTreemap();
}
$('#crumbs').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  S.segs = S.segs.slice(0, +b.dataset.depth); renderNode();
});
$('#btnUp').onclick = () => { S.segs.pop(); renderNode(); };
$('#btnOpenHere').onclick = () => cur && api.open(cur.path, false);
function enter(name) { S.segs.push(name); renderNode(); }

function itemIcon(it, color) {
  if (it.kind === 'dir') return `<div class="ico" style="background:${color}1f;color:${color}">${icon('folder')}</div>`;
  const c = CAT[it.cat] || CAT.otro;
  return `<div class="ico" style="background:${c.color}1f;color:${c.color}">${icon(c.ico)}</div>`;
}
function actions(it) {
  const open = `<button class="act" data-act="reveal" data-tip="Mostrar en el Explorador">${icon('open')}</button>`;
  if (it.blocked) return open + `<button class="act locked" data-tip="<b>Protegido</b>${esc(it.blocked)}">${icon('lock')}</button>`;
  return open + `<button class="act del" data-act="trash" data-tip="Mover a la Papelera (se puede recuperar)">${icon('trash')}</button>`;
}
function rowHTML(it, i, total, color, meta, max) {
  const p = pct(it.size, total), w = pct(it.size, max || total);
  return `<div class="row ${it.kind === 'dir' ? 'clickable' : ''}" data-i="${i}" style="--i:${i}">
    ${itemIcon(it, color)}
    <div class="row-main">
      <div class="row-name"><span class="nm">${esc(it.name)}</span>${it.git ? '<span class="badge git" data-tip="Tiene historial de git: es código. Revisa que esté en GitHub antes de borrarlo.">proyecto</span>' : ''}</div>
      <div class="bar"><i style="width:${Math.max(w, 0.8)}%;background:${it.kind === 'dir' ? color : (CAT[it.cat] || CAT.otro).color}"></i></div>
      <div class="row-meta">${meta}</div>
    </div>
    <div class="row-side"><span class="row-pct">${p}%</span><span class="row-size">${fmt(it.size)}</span>${actions(it)}</div>
  </div>`;
}
function renderList() {
  if (!cur.items.length && !cur.small) { $('#list').innerHTML = `<div class="empty">Esta carpeta está vacía${cur.denied ? ' o no hay permiso para verla' : ''}.</div>`; return; }
  const html = cur.items.map((it, i) => {
    const color = DIR_COLORS[i % DIR_COLORS.length];
    let meta;
    if (it.kind === 'dir') meta = esc(knownHint(it.name) || (it.denied ? 'Sin permiso para ver dentro' : `${num(it.files)} archivos`));
    else meta = esc((CAT[it.cat] || CAT.otro).name.replace(/s$/, '').replace('Fotos e imágene', 'Imagen'));
    return rowHTML(it, i, cur.size, color, meta, cur.items[0] ? cur.items[0].size : cur.size);
  });
  if (cur.small && cur.small.size > 0) html.push(`<div class="row"><div class="ico" style="background:#eee9df;color:#9c978c">${icon('other')}</div><div class="row-main"><div class="row-name">${num(cur.small.count)} archivos pequeños</div><div class="row-meta">Archivos de menos de 5 MB sueltos en esta carpeta</div></div><div class="row-side"><span class="row-pct">${pct(cur.small.size, cur.size)}%</span><span class="row-size">${fmt(cur.small.size)}</span><span style="width:70px"></span></div></div>`);
  if (cur.more) html.push(`<div class="empty">Y ${num(cur.more)} elementos más pequeños…</div>`);
  $('#list').innerHTML = html.join('');
}
$('#list').addEventListener('click', e => onListClick(e, () => cur.items));
$('#topList').addEventListener('click', e => onListClick(e, () => topItems));

async function onListClick(e, getItems) {
  const row = e.target.closest('.row'); if (!row || row.dataset.i == null) return;
  const it = getItems()[+row.dataset.i];
  const act = e.target.closest('[data-act]');
  if (act) {
    e.stopPropagation();
    if (act.dataset.act === 'reveal') api.open(it.path, true);
    if (act.dataset.act === 'trash') doTrash(it, row);
    return;
  }
  if (e.target.closest('.act')) return;
  if (it.kind === 'dir' && S.view === 'explore') enter(it.name);
}

async function doTrash(it, row) {
  const r = await api.trash(it.path, it.size);
  if (r.ok) {
    if (row) { row.classList.add('leaving'); await new Promise(res => setTimeout(res, 420)); }
    toast(`"${it.name}" se movió a la Papelera. Liberaste ${fmt(it.size)}.`);
    loadDrives();
    if (S.view === 'explore') renderNode(); else renderTop();
  } else if (r.blocked) toast(r.blocked, true);
  else if (r.error) toast(r.error, true);
}

// ---------- treemap ----------
function squarify(items, x, y, w, h) {
  const out = [];
  const total = items.reduce((a, b) => a + b.v, 0);
  if (!total || w <= 0 || h <= 0) return out;
  const scale = (w * h) / total;
  let rest = items.map(it => ({ ...it, a: it.v * scale }));
  while (rest.length) {
    const short = Math.min(w, h);
    let row = [], best = Infinity;
    for (const it of rest) {
      const test = [...row, it];
      const s = test.reduce((a, b) => a + b.a, 0);
      const mx = Math.max(...test.map(t => t.a)), mn = Math.min(...test.map(t => t.a));
      const worst = Math.max((short * short * mx) / (s * s), (s * s) / (short * short * mn));
      if (worst > best) break;
      best = worst; row = test;
    }
    const s = row.reduce((a, b) => a + b.a, 0);
    if (w >= h) {
      const rw = s / h; let yy = y;
      for (const it of row) { const rh = it.a / rw; out.push({ ...it, x, y: yy, w: rw, h: rh }); yy += rh; }
      x += rw; w -= rw;
    } else {
      const rh = s / w; let xx = x;
      for (const it of row) { const cw = it.a / rh; out.push({ ...it, x: xx, y, w: cw, h: rh }); xx += cw; }
      y += rh; h -= rh;
    }
    rest = rest.slice(row.length);
  }
  return out;
}
function renderTreemap() {
  const box = $('#treemap');
  const W = box.clientWidth, H = box.clientHeight;
  if (!W || !H || !cur) return;
  const min = cur.size * 0.004;
  const items = cur.items.filter(i => i.size > 0 && i.size >= min).slice(0, 60).map((it, idx) => ({ v: it.size, it, idx: cur.items.indexOf(it) }));
  const shown = items.reduce((a, b) => a + b.v, 0);
  const rest = cur.size - shown;
  if (rest > cur.size * 0.01) items.push({ v: rest, rest: true });
  if (!items.length) { box.innerHTML = '<div class="empty">Nada que mostrar aquí.</div>'; return; }
  const rects = squarify(items, 0, 0, W, H);
  box.innerHTML = rects.map(r => {
    const style = `left:${r.x}px;top:${r.y}px;width:${r.w}px;height:${r.h}px;`;
    const small = r.w < 70 || r.h < 40 ? ' small' : '';
    if (r.rest) return `<div class="tile rest${small}" style="${style}" data-tip="<b>Otros</b>${fmt(r.v)} en archivos y carpetas más pequeños"><b>Otros</b><span>${fmt(r.v)}</span></div>`;
    const it = r.it;
    const color = it.kind === 'dir' ? DIR_COLORS[r.idx % DIR_COLORS.length] : (CAT[it.cat] || CAT.otro).color;
    const tipTxt = `<b>${esc(it.name)}</b>${fmt(it.size)} · ${pct(it.size, cur.size)}%${it.kind === 'dir' ? '<br>Clic para entrar' : ''}${it.blocked ? '<br>Protegido: ' + esc(it.blocked) : ''}`;
    return `<div class="tile ${it.kind === 'file' ? 'file' : ''}${small}" style="${style}background:${color};--i:${r.idx}" data-i="${r.idx}" data-tip="${esc(tipTxt)}"><b>${esc(it.name)}</b><span>${fmt(it.size)}</span></div>`;
  }).join('');
}
$('#treemap').addEventListener('click', e => {
  const t = e.target.closest('.tile[data-i]'); if (!t) return;
  const it = cur.items[+t.dataset.i];
  if (it && it.kind === 'dir') { tip.hidden = true; enter(it.name); }
});
new ResizeObserver(() => { if (S.view === 'explore') renderTreemap(); }).observe($('#treemap'));

// ---------- archivos grandes ----------
let topItems = [];
async function renderTop() {
  const list = await api.top();
  topItems = list.map(t => ({ ...t, kind: 'file', cat: catOf(t.name) }));
  if (!topItems.length) { $('#topList').innerHTML = '<div class="empty">No hay archivos grandes (de más de 5 MB).</div>'; return; }
  const max = topItems[0].size;
  $('#topList').innerHTML = topItems.map((it, i) => rowHTML(it, i, max, '#3D7BE0', esc(fileHint(it) || it.folder)).replace(/<span class="row-pct">[^<]*<\/span>/, '')).join('');
}
const EXT = { video: 'mp4 mkv avi mov wmv flv webm m4v mpg mpeg ts m2ts 3gp vob', imagen: 'jpg jpeg png gif bmp webp heic heif tif tiff raw cr2 nef arw psd svg ico', musica: 'mp3 wav flac aac ogg m4a wma opus aiff mid', documento: 'pdf doc docx xls xlsx ppt pptx txt odt ods odp rtf csv md epub', comprimido: 'zip rar 7z tar gz bz2 xz iso img cab tgz zst', programa: 'exe msi dll sys apk appx msix bat cmd ps1 jar', juego: 'pak vpk bsa ba2 forge bundle assets ucas utoc wad unity3d bik', disco: 'vhdx vhd vmdk qcow2 vdi', codigo: 'js ts jsx tsx py java c cpp h cs go rs php rb json lock map class o obj pdb node' };
const E2C = {}; for (const [c, l] of Object.entries(EXT)) for (const e of l.split(' ')) E2C[e] = c;
function catOf(n) { const i = n.lastIndexOf('.'); return i < 0 ? 'otro' : E2C[n.slice(i + 1).toLowerCase()] || 'otro'; }

function fileHint(it) {
  const f = it.folder.toLowerCase();
  if (/\\(\.next|node_modules|dist|win-unpacked|build)(\\|$)/.test(f)) return 'Parte de un proyecto (cache o compilacion que se puede regenerar) · ' + it.folder;
  if (/\\(downloads|descargas)(\\|$)/.test(f)) return 'En tus Descargas · ' + it.folder;
  return '';
}

// ---------- tipos ----------
async function renderTypes() {
  const s = await api.summary(); if (!s) return;
  const rows = Object.entries(s.byCat).sort((a, b) => b[1] - a[1]);
  const max = rows.length ? rows[0][1] : 1;
  $('#types').innerHTML = rows.map(([c, v]) => {
    const k = CAT[c] || CAT.otro;
    return `<div class="type-row"><div class="ico" style="background:${k.color}1f;color:${k.color}">${icon(k.ico)}</div>
      <div class="type-name"><b>${k.name}</b><span>${k.hint}</span></div>
      <div class="bar"><i style="width:${(v / max) * 100}%;background:${k.color}"></i></div>
      <div class="type-size">${fmt(v)}</div></div>`;
  }).join('');
}

// ---------- limpieza ----------
let cleanP = null;
function fetchClean() { cleanP = api.cleanList(); return cleanP; }
async function renderClean(force) {
  if (!S.clean || force) {
    $('#cleanList').innerHTML = '<div class="loading">Calculando cuánto se puede liberar…</div>';
    S.clean = await (force || !cleanP ? fetchClean() : cleanP);
    S.cleanSel = new Set(S.clean.filter(c => c.checked && c.size > 0).map(c => c.id));
  }
  $('#cleanList').classList.toggle('no-anim', !force && !!S.cleanShown);
  S.cleanShown = true;
  $('#cleanList').innerHTML = S.clean.map((c, i) => {
    const on = S.cleanSel.has(c.id), zero = !c.size;
    const ic = { temp: 'temp', web: 'web', crash: 'crash', code: 'code', bin: 'bin' }[c.icon] || 'spark';
    return `<div class="clean ${on ? 'on' : ''} ${zero ? 'zero' : ''}" data-id="${c.id}" style="--i:${i}" role="checkbox" aria-checked="${on}" tabindex="0">
      <div class="check">${on ? icon('check') : ''}</div>
      <div><b>${esc(c.title)}</b><p>${esc(c.desc)}</p></div>
      <div class="clean-size">${zero ? 'Vacío' : fmt(c.size)}</div></div>`;
  }).join('');
  updateCleanBtn();
}
function updateCleanBtn() {
  const total = S.clean.filter(c => S.cleanSel.has(c.id)).reduce((a, b) => a + b.size, 0);
  $('#btnClean').disabled = !total;
  $('#btnClean span').textContent = total ? `Liberar ${fmt(total)}` : 'Limpiar';
}
function toggleClean(el) {
  const c = S.clean.find(x => x.id === el.dataset.id); if (!c || !c.size) return;
  S.cleanSel.has(c.id) ? S.cleanSel.delete(c.id) : S.cleanSel.add(c.id);
  renderClean();
}
$('#cleanList').addEventListener('click', e => { const el = e.target.closest('.clean'); if (el) toggleClean(el); });
$('#cleanList').addEventListener('keydown', e => { if ((e.key === ' ' || e.key === 'Enter') && e.target.classList.contains('clean')) { e.preventDefault(); toggleClean(e.target); } });
$('#btnClean').onclick = async () => {
  const b = $('#btnClean');
  b.disabled = true; b.classList.add('busy'); $('#btnClean span').textContent = 'Limpiando…';
  const r = await api.cleanRun([...S.cleanSel]);
  if (r.ok) { toast(`Listo: liberaste ${fmt(r.freed)}. Lo que estaba en uso se dejó como estaba.`); loadDrives(); }
  b.classList.remove('busy');
  await renderClean(true);
};
$$('.tool').forEach(t => (t.onclick = () => api.tool(t.dataset.tool)));

// ---------- nav ----------
$$('.nav-btn').forEach(b => (b.onclick = () => !b.disabled && show(b.dataset.view)));

// ---------- actualizaciones ----------
let lastUpdState = '';
function renderUpdate(u) {
  if (!u) return;
  const box = $('#upd'), txt = $('#updText'), btn = $('#updBtn');
  box.classList.toggle('ready', u.state === 'ready');
  btn.hidden = true; btn.onclick = null;
  const v = 'Aire ' + (u.current || '');
  if (u.state === 'ready') {
    txt.textContent = `Versión ${u.version} lista`;
    btn.textContent = 'Actualizar'; btn.hidden = false;
    btn.onclick = async () => { btn.disabled = true; btn.textContent = 'Reiniciando…'; await api.updateInstall(); };
    if (lastUpdState !== 'ready') toast(`Hay una versión nueva de Aire (${u.version}). Se instalará al cerrar la app, o pulsa "Actualizar".`);
  } else if (u.state === 'downloading') {
    txt.innerHTML = `<span class="spin"></span>Descargando ${esc(u.version || '')}${u.percent ? ' · ' + u.percent + '%' : '…'}`;
  } else if (u.state === 'checking') {
    txt.innerHTML = `<span class="spin"></span>Buscando actualizaciones…`;
  } else if (u.state === 'latest') {
    txt.innerHTML = `<span class="ok"></span>${esc(v)} · al día`;
    btn.textContent = 'Buscar'; btn.hidden = false; btn.onclick = () => api.updateCheck();
  } else {
    txt.textContent = v;
    if (u.enabled) { btn.textContent = 'Buscar actualizaciones'; btn.hidden = false; btn.onclick = () => api.updateCheck(); }
  }
  lastUpdState = u.state;
}
api.updateGet().then(renderUpdate);
api.onUpdate(renderUpdate);

paintIcons();
loadDrives();
setTimeout(loadDrives, 2500);
fetchClean();
setInterval(loadDrives, 60000);
