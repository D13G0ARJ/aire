process.env.UV_THREADPOOL_SIZE = process.env.UV_THREADPOOL_SIZE || '16';
// Modo demostracion: datos inventados (para capturas). Se fija antes de cargar las reglas de proteccion.
const DEMO = process.env.AIRE_DEMO ? require('./src/demo') : null;

const { app, BrowserWindow, ipcMain, shell, dialog, nativeTheme } = require('electron');
const path = require('path');
const fs = require('fs');
const os = require('os');
const { Worker } = require('worker_threads');
const { execFile } = require('child_process');
const { whyBlocked, norm } = require('./src/protect');
const cleanup = require('./src/cleanup');
const win32 = require('./src/win32');

let win = null;
let scan = null;      // { root, tree, top, byCat, files, ... }

function createWindow() {
  win = new BrowserWindow({
    width: 1240, height: 800, minWidth: 980, minHeight: 640,
    backgroundColor: '#F6F4EF',
    title: 'Aire',
    icon: path.join(__dirname, 'assets', 'icon.png'),
    titleBarStyle: 'hidden',
    titleBarOverlay: { color: '#F6F4EF', symbolColor: '#2B2A27', height: 40 },
    show: false,
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false, sandbox: true },
  });
  win.removeMenu();
  if (process.env.AIRE_SHOT) require(DEMO ? './scripts/shots' : './src/selftest')(win);
  win.loadFile(path.join(__dirname, 'renderer', 'index.html'));
  win.once('ready-to-show', () => win.show());
  win.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
}

app.whenReady().then(() => { nativeTheme.themeSource = 'light'; createWindow(); setupUpdates(); });

// ---------- Actualizaciones automaticas (GitHub Releases) ----------
// Solo consulta github.com/D13G0ARJ/aire; no envia ningun dato del disco.
let update = { state: 'idle', version: null, current: app.getVersion() };
let autoUpdater = null;
function setupUpdates() {
  const test = !!process.env.AIRE_UPDATE_TEST; // prueba en desarrollo: simula una version vieja
  if ((!app.isPackaged && !test) || process.env.AIRE_SHOT || DEMO) return;
  if (test) { app.getVersion = () => process.env.AIRE_UPDATE_TEST; update.current = process.env.AIRE_UPDATE_TEST; }
  try { ({ autoUpdater } = require('electron-updater')); } catch { return; }
  if (test) autoUpdater.forceDevUpdateConfig = true;
  autoUpdater.autoDownload = true;
  autoUpdater.autoInstallOnAppQuit = true;
  const set = patch => { update = { ...update, ...patch }; send('update', update); if (test) console.log('[update]', JSON.stringify(update)); };
  autoUpdater.on('checking-for-update', () => update.state !== 'ready' && set({ state: 'checking' }));
  autoUpdater.on('update-not-available', () => set({ state: 'latest' }));
  autoUpdater.on('update-available', info => set({ state: 'downloading', version: info.version }));
  autoUpdater.on('download-progress', p => set({ state: 'downloading', percent: Math.round(p.percent) }));
  autoUpdater.on('error', e => { if (test) console.log('[update] error', e && e.message); if (update.state !== 'ready') set({ state: 'error' }); });
  autoUpdater.on('update-downloaded', info => set({ state: 'ready', version: info.version }));
  const check = () => autoUpdater.checkForUpdates().catch(() => {});
  setTimeout(check, test ? 1000 : 20000);
  setInterval(check, 6 * 3600 * 1000);
}
ipcMain.handle('update:get', () => ({ ...update, enabled: !!autoUpdater || !app.isPackaged }));
ipcMain.handle('update:check', () => { if (autoUpdater) autoUpdater.checkForUpdates().catch(() => {}); return true; });
ipcMain.handle('update:install', () => {
  if (!autoUpdater || update.state !== 'ready') return false;
  if (workers.length) { scanId++; stopWorkers(); }
  setImmediate(() => autoUpdater.quitAndInstall(true, true));
  return true;
});
app.on('window-all-closed', () => app.quit());

// ---------- Discos ----------
function volumeLabels() {
  return new Promise(res => {
    execFile('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command',
      'Get-CimInstance Win32_LogicalDisk | ForEach-Object { "$($_.DeviceID)|$($_.VolumeName)|$($_.DriveType)" }'],
      { windowsHide: true, timeout: 8000 }, (err, out) => {
        const m = {};
        if (!err) for (const line of out.split(/\r?\n/)) { const [d, l, t] = line.trim().split('|'); if (d) m[d.toUpperCase()] = { label: l || '', type: +t }; }
        res(m);
      });
  });
}
let labelsP = null;
ipcMain.handle('drives', async () => {
  if (DEMO) return DEMO.drives();
  if (!labelsP) labelsP = volumeLabels();
  const labels = await Promise.race([labelsP, new Promise(r => setTimeout(() => r({}), 300))]);
  const out = [];
  for (let c = 67; c <= 90; c++) { // C..Z
    const d = String.fromCharCode(c) + ':';
    try {
      const st = await fs.promises.statfs(d + '\\');
      const total = st.blocks * st.bsize, free = st.bavail * st.bsize;
      if (!total) continue;
      const info = labels[d] || {};
      out.push({ letter: d, root: d + '\\', label: d.toUpperCase() === String(process.env.SystemDrive || 'C:').toUpperCase() ? 'Windows' : (info.label || 'Disco local'), removable: info.type === 2, total, free, used: total - free });
    } catch { /* no existe */ }
  }
  return out;
});

// ---------- Escaneo (en paralelo) ----------
let workers = [];
let scanId = 0;
function stopWorkers() { for (const w of workers) w.terminate(); workers = []; }

ipcMain.handle('scan:start', (_e, rootIn) => {
  if (DEMO) {
    const d = DEMO.scan(); let k = 0;
    const tick = setInterval(() => {
      k++;
      send('scan:progress', { files: Math.round(d.files * k / 12), dirs: Math.round(d.dirs * k / 12), bytes: d.bytes * k / 12, errors: 0, current: 'C:\\Users\\Usuario\\AppData\\Local\\Packages\\cache' });
      if (k >= 12) { clearInterval(tick); scan = d; send('scan:done', { root: d.root, files: d.files, dirs: d.dirs, bytes: d.bytes, errors: 0, ms: d.ms, byCat: d.byCat }); }
    }, 250);
    return true;
  }
  stopWorkers();
  scan = null;
  const id = ++scanId;
  let root = path.resolve(rootIn);
  if (/^[a-z]:$/i.test(root)) root += '\\';
  const SPLIT = 3;                       // los 3 primeros niveles se reparten entre los workers
  const N = Math.max(2, Math.min(4, Math.floor(os.cpus().length / 2)));
  const t0 = Date.now();
  const tree = { n: root, s: 0, f: 0, sm: 0, smn: 0 };
  const queue = [{ node: tree, path: root, depth: 0 }];
  const busy = new Map();                // worker -> trabajo
  const stats = new Map();               // worker -> contadores
  let top = [], byCat = {}, jobSeq = 0, finished = false, lastSend = 0;

  const join = (a, b) => (a.endsWith('\\') ? a + b : a + '\\' + b);
  function totals() {
    const t = { files: 0, dirs: 0, bytes: 0, errors: 0, current: '' };
    for (const st of stats.values()) { t.files += st.files; t.dirs += st.dirs; t.bytes += st.bytes; t.errors += st.errors; if (st.current) t.current = st.current; }
    return t;
  }
  function dispatch(w) {
    const job = queue.shift();
    if (!job) { busy.delete(w); return checkDone(); }
    job.id = ++jobSeq;
    busy.set(w, job);
    w.postMessage({ id: job.id, path: job.path, name: job.node.n, depth: job.depth, shallow: job.depth < SPLIT });
  }
  function finalize(node, depth) { // suma hacia arriba los niveles repartidos
    if (depth >= SPLIT || !node.d) return;
    for (const ch of node.d) { finalize(ch, depth + 1); node.s += ch.s; node.f += ch.f; }
  }
  function checkDone() {
    if (finished || busy.size || queue.length) return;
    finished = true;
    stopWorkers();
    finalize(tree, 0);
    top.sort((a, b) => b.s - a.s); top = top.slice(0, 300);
    const t = totals();
    scan = { root, tree, top, byCat, files: t.files, dirs: t.dirs, bytes: t.bytes, errors: t.errors, ms: Date.now() - t0 };
    send('scan:done', { root, files: t.files, dirs: t.dirs, bytes: t.bytes, errors: t.errors, ms: scan.ms, byCat });
  }
  for (let i = 0; i < N; i++) {
    const w = new Worker(path.join(__dirname, 'src', 'scanner.js'));
    workers.push(w);
    stats.set(w, { files: 0, dirs: 0, bytes: 0, errors: 0, current: '' });
    w.on('message', m => {
      if (id !== scanId) return;
      if (m.type === 'progress') {
        stats.set(w, m);
        const now = Date.now();
        if (now - lastSend > 150) { lastSend = now; send('scan:progress', totals()); }
      } else if (m.type === 'job') {
        const job = busy.get(w);
        Object.assign(job.node, m.node);
        if (job.depth < SPLIT && job.node.d) {
          for (const ch of job.node.d) queue.push({ node: ch, path: join(job.path, ch.n), depth: job.depth + 1 });
        }
        for (const t of m.top) top.push(t);
        if (top.length > 2000) { top.sort((a, b) => b.s - a.s); top = top.slice(0, 300); }
        for (const [k, v] of Object.entries(m.byCat)) byCat[k] = (byCat[k] || 0) + v;
        // despertar a los que estan esperando trabajo
        dispatch(w);
        for (const o of workers) if (!busy.has(o) && queue.length) dispatch(o);
      }
    });
    w.on('error', err => {
      if (id !== scanId || finished) return;
      finished = true; stopWorkers();
      send('scan:error', String(err && err.message || err));
    });
  }
  dispatch(workers[0]); // el primero arranca con la raiz; los demas esperan a que haya subcarpetas
  return true;
});
ipcMain.handle('scan:cancel', () => { scanId++; stopWorkers(); return true; });

function send(ch, data) { if (win && !win.isDestroyed()) win.webContents.send(ch, data); }

function findNode(segs) {
  let node = scan && scan.tree;
  for (const s of segs) {
    if (!node || !node.d) return null;
    node = node.d.find(c => c.n === s);
  }
  return node;
}

// Hay un .git adentro? (proyecto) -> solo advertencia
function hasGit(p) { try { return fs.existsSync(path.join(p, '.git')); } catch { return false; } }

ipcMain.handle('scan:node', (_e, segs) => {
  const node = findNode(segs || []);
  if (!node) return null;
  const base = path.join(scan.root, ...(segs || []));
  const items = [];
  for (const d of node.d || []) {
    const p = path.join(base, d.n);
    items.push({ kind: 'dir', name: d.n, path: p, size: d.s, files: d.f, denied: !!d.err, blocked: whyBlocked(p), git: !!d.g, hasKids: !!(d.d && d.d.length) || !!(d.x && d.x.length) });
  }
  for (const [n, s, c] of node.x || []) {
    const p = path.join(base, n);
    items.push({ kind: 'file', name: n, path: p, size: s, cat: c, blocked: whyBlocked(p) });
  }
  items.sort((a, b) => b.size - a.size);
  // advertencia de git solo para las primeras (evita leer disco de mas)
  if (!DEMO) for (const it of items.slice(0, 80)) if (it.kind === 'dir' && !it.blocked) it.git = hasGit(it.path);
  return {
    path: base, segs: segs || [], size: node.s, files: node.f, denied: !!node.err,
    small: node.smn ? { size: node.sm, count: node.smn } : null,
    items: items.slice(0, 400), more: Math.max(0, items.length - 400),
  };
});

ipcMain.handle('scan:top', () => {
  if (!scan) return [];
  return scan.top.map(t => ({ path: t.p, name: path.basename(t.p), folder: path.dirname(t.p), size: t.s, blocked: whyBlocked(t.p) }))
    .filter(t => DEMO || fs.existsSync(t.path));
});
ipcMain.handle('scan:summary', () => scan ? { root: scan.root, files: scan.files, dirs: scan.dirs, bytes: scan.bytes, errors: scan.errors, byCat: scan.byCat } : null);

// Quita un elemento del arbol en memoria (despues de mandarlo a la papelera)
function removeFromTree(p) {
  if (!scan) return;
  const rel = path.relative(scan.root, p);
  if (!rel || rel.startsWith('..')) return;
  const segs = rel.split(path.sep);
  const chain = [scan.tree];
  for (let i = 0; i < segs.length - 1; i++) {
    const nx = (chain[chain.length - 1].d || []).find(c => c.n === segs[i]);
    if (!nx) return;
    chain.push(nx);
  }
  const parent = chain[chain.length - 1], name = segs[segs.length - 1];
  let size = 0, files = 0;
  const di = (parent.d || []).findIndex(c => c.n === name);
  if (di >= 0) { size = parent.d[di].s; files = parent.d[di].f; parent.d.splice(di, 1); }
  else {
    const fi = (parent.x || []).findIndex(x => x[0] === name);
    if (fi < 0) return;
    size = parent.x[fi][1]; files = 1; parent.x.splice(fi, 1);
  }
  for (const n of chain) { n.s -= size; n.f -= files; }
  scan.bytes -= size; scan.files -= files;
  scan.top = scan.top.filter(t => !(norm(t.p) === norm(p) || norm(t.p).startsWith(norm(p) + '\\')));
}

// ---------- Mover a la papelera ----------
function fmt(b) {
  const u = ['bytes', 'KB', 'MB', 'GB', 'TB']; let i = 0;
  while (b >= 1024 && i < u.length - 1) { b /= 1024; i++; }
  return (i ? b.toFixed(b < 10 ? 1 : 0) : b) + ' ' + u[i];
}

ipcMain.handle('trash', async (_e, p, size) => {
  if (DEMO) { const why = whyBlocked(p); if (why) return { ok: false, blocked: why }; removeFromTree(p); return { ok: true }; }
  const why = whyBlocked(p);
  if (why) return { ok: false, blocked: why };
  if (!fs.existsSync(p)) { removeFromTree(p); return { ok: true, gone: true }; }
  const rb = await win32.recycleBinInfo(p);
  if (rb && rb.nuke) return { ok: false, blocked: 'Tu Papelera en este disco esta configurada para borrar directo (sin poder recuperar). Por seguridad no se borra nada aqui.' };
  if (rb && rb.maxBytes) {
    const inBin = win32.queryBin(path.resolve(p).slice(0, 3)).size;
    const room = Math.max(0, rb.maxBytes - inBin);
    if (size > rb.maxBytes) {
      return { ok: false, blocked: `Pesa ${fmt(size)} y no cabe en la Papelera (maximo ${fmt(rb.maxBytes)}). Windows lo borraria para siempre, asi que no lo hago. Si no lo necesitas, muevelo a otro disco o borralo tu a mano.` };
    }
    if (size > room) {
      return { ok: false, blocked: `La Papelera ya esta casi llena (le caben ${fmt(room)} y esto pesa ${fmt(size)}). Para no perder nada para siempre, primero revisa y vacia la Papelera (en "Limpieza segura").` };
    }
  }
  const isDir = fs.statSync(p).isDirectory();
  const git = isDir && hasGit(p);
  const detail = [
    `${path.basename(p)}  (${fmt(size)})`,
    p,
    '',
    'Va a la Papelera de reciclaje: si te arrepientes, lo puedes restaurar desde ahi.',
    git ? '\nOJO: esta carpeta es un proyecto con git (codigo). Revisa que este subido a GitHub antes.' : '',
  ].join('\n');
  const r = await dialog.showMessageBox(win, {
    type: git ? 'warning' : 'question',
    title: 'Mover a la Papelera',
    message: isDir ? 'Mover esta carpeta a la Papelera?' : 'Mover este archivo a la Papelera?',
    detail, buttons: ['Mover a la Papelera', 'Cancelar'], defaultId: 1, cancelId: 1, noLink: true,
  });
  if (r.response !== 0) return { ok: false, cancelled: true };
  const res = await win32.recycle(p, win);
  if (fs.existsSync(p)) return { ok: false, error: res.aborted ? 'Se cancelo.' : 'Windows no pudo moverlo (puede que este abierto en algun programa).' };
  removeFromTree(p);
  return { ok: true };
});

ipcMain.handle('open', (_e, p, reveal) => {
  if (reveal) shell.showItemInFolder(p); else shell.openPath(p);
  return true;
});
ipcMain.handle('openTool', (_e, which) => {
  if (which === 'storagesense') shell.openExternal('ms-settings:storagesense');
  else if (which === 'apps') shell.openExternal('ms-settings:appsfeatures');
  else if (which === 'cleanmgr') execFile('cleanmgr.exe', [], { windowsHide: false }, () => {});
  else if (which === 'recycle') execFile('explorer.exe', ['shell:RecycleBinFolder'], () => {});
  return true;
});

// ---------- Limpieza segura ----------
ipcMain.handle('clean:list', async () => (DEMO ? DEMO.clean() : cleanup.list(win32)));
ipcMain.handle('clean:run', async (_e, ids) => {
  if (DEMO) return { ok: false };
  const items = await cleanup.list(win32);
  const chosen = items.filter(i => ids.includes(i.id));
  if (!chosen.length) return { ok: false };
  const total = chosen.reduce((a, b) => a + b.size, 0);
  const r = await dialog.showMessageBox(win, {
    type: 'question', title: 'Limpieza segura',
    message: `Liberar unos ${fmt(total)}?`,
    detail: chosen.map(c => `- ${c.title} (${fmt(c.size)})`).join('\n') +
      '\n\nSon archivos temporales y caches: los programas los vuelven a crear solos cuando los necesitan.' +
      (chosen.some(c => c.id === 'recycle') ? '\n\nOJO: vaciar la Papelera es definitivo.' : ''),
    buttons: ['Limpiar', 'Cancelar'], defaultId: 0, cancelId: 1, noLink: true,
  });
  if (r.response !== 0) return { ok: false, cancelled: true };
  let freed = 0;
  for (const c of chosen) freed += await cleanup.run(c, win32, (p) => send('clean:progress', { id: c.id, path: p }));
  return { ok: true, freed };
});

ipcMain.handle('pickFolder', async () => {
  const r = await dialog.showOpenDialog(win, { title: 'Elige la carpeta que quieres analizar', properties: ['openDirectory'] });
  return r.canceled ? null : r.filePaths[0];
});
