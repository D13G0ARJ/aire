// Limpieza segura: solo temporales y caches que los programas vuelven a crear solos.
// Nunca toca nada que tenga "claude" o "anthropic" en la ruta.
const fs = require('fs');
const path = require('path');
const os = require('os');

const HOME = os.homedir();
const LOCAL = process.env.LOCALAPPDATA || path.join(HOME, 'AppData', 'Local');
const ROAMING = process.env.APPDATA || path.join(HOME, 'AppData', 'Roaming');
const TEMP = path.join(LOCAL, 'Temp'); // la Temp real del usuario (no la de otro programa)
const DAY = 24 * 3600 * 1000;

const isClaude = p => /claude|anthropic/i.test(p);

function safeList(dir) { try { return fs.readdirSync(dir, { withFileTypes: true }); } catch { return []; } }

// Carpetas de cache de navegadores (por cada perfil)
function chromiumCaches(userData) {
  const out = [];
  for (const prof of safeList(userData)) {
    if (!prof.isDirectory()) continue;
    if (!(prof.name === 'Default' || /^Profile \d+$/.test(prof.name) || prof.name === 'Guest Profile')) continue;
    for (const c of ['Cache', 'Code Cache', 'GPUCache', 'Service Worker\\CacheStorage']) out.push(path.join(userData, prof.name, c));
  }
  for (const c of ['ShaderCache', 'GrShaderCache', 'GraphiteDawnCache']) out.push(path.join(userData, c));
  return out;
}
function firefoxCaches() {
  const base = path.join(LOCAL, 'Mozilla', 'Firefox', 'Profiles');
  return safeList(base).filter(d => d.isDirectory()).map(d => path.join(base, d.name, 'cache2'));
}

function defs() {
  return [
    {
      id: 'temp', icon: 'temp', title: 'Archivos temporales', checked: true,
      desc: 'Lo que dejan los programas e instaladores en la carpeta Temp. Solo se borra lo que tiene mas de 1 dia.',
      paths: [TEMP], contentsOnly: true, olderThan: DAY,
    },
    {
      id: 'browsers', icon: 'web', title: 'Cache de navegadores', checked: true,
      desc: 'Copias de paginas web que Chrome, Edge, Brave y Firefox guardan para cargar mas rapido. No borra contrasenas, historial ni sesiones. Cierra el navegador para limpiar todo.',
      paths: [
        ...chromiumCaches(path.join(LOCAL, 'Google', 'Chrome', 'User Data')),
        ...chromiumCaches(path.join(LOCAL, 'Microsoft', 'Edge', 'User Data')),
        ...chromiumCaches(path.join(LOCAL, 'BraveSoftware', 'Brave-Browser', 'User Data')),
        ...firefoxCaches(),
      ], contentsOnly: true,
    },
    {
      id: 'crash', icon: 'crash', title: 'Reportes de errores', checked: true,
      desc: 'Volcados y reportes que Windows guarda cuando un programa se cierra solo.',
      paths: [path.join(LOCAL, 'CrashDumps'), path.join(LOCAL, 'Microsoft', 'Windows', 'WER', 'ReportArchive'), path.join(LOCAL, 'Microsoft', 'Windows', 'WER', 'ReportQueue')],
      contentsOnly: true,
    },
    {
      id: 'devcache', icon: 'code', title: 'Caches de programacion', checked: false,
      desc: 'Descargas guardadas de npm, pip, Electron y electron-builder. Se vuelven a bajar solas la proxima vez que las necesites (tarda un poco mas esa vez).',
      paths: [path.join(LOCAL, 'npm-cache', '_cacache'), path.join(LOCAL, 'pip', 'cache'), path.join(LOCAL, 'electron', 'Cache'), path.join(LOCAL, 'electron-builder', 'Cache'), path.join(LOCAL, 'Yarn', 'Cache')],
      contentsOnly: true,
    },
    {
      id: 'gradle', icon: 'code', title: 'Cache de Android (Gradle)', checked: false,
      desc: 'Librerias que descarga Android Studio / Gradle al compilar apps. Se vuelven a descargar al compilar (la primera vez tarda bastante mas).',
      paths: [path.join(HOME, '.gradle', 'caches')], contentsOnly: true,
    },
    {
      id: 'recycle', icon: 'bin', title: 'Vaciar la Papelera', checked: false, special: 'recycle',
      desc: 'Borra para siempre lo que ya esta en la Papelera de reciclaje. Revisala antes por si hay algo que quieras recuperar.',
      paths: [],
    },
  ];
}

function sizesInWorker(jobs) {
  return new Promise(resolve => {
    const { Worker } = require('worker_threads');
    const w = new Worker(path.join(__dirname, 'fastsize.js'), { workerData: { jobs } });
    w.once('message', r => { resolve(r); w.terminate(); });
    w.once('error', () => resolve(jobs.map(() => 0)));
  });
}

async function list(win32) {
  const items = defs();
  const normal = items.filter(i => !i.special);
  const sizes = await sizesInWorker(normal.map(i => ({ paths: i.paths.filter(p => !isClaude(p)), olderThan: i.olderThan || 0 })));
  normal.forEach((it, k) => { it.size = sizes[k]; });
  for (const it of items) if (it.special === 'recycle') { const q = win32.queryBin(null); it.size = q.size; it.count = q.items; }
  return items;
}

// Borra el contenido (archivos viejos si olderThan). Ignora lo que este en uso.
async function wipe(p, olderThan, now, onFile) {
  let freed = 0, ents;
  try { ents = await fs.promises.readdir(p, { withFileTypes: true }); } catch { return 0; }
  for (const e of ents) {
    const fp = path.join(p, e.name);
    if (isClaude(fp)) continue;          // jamas
    if (e.isSymbolicLink()) continue;    // no seguir enlaces
    if (e.isDirectory()) {
      freed += await wipe(fp, olderThan, now, onFile);
      try { await fs.promises.rmdir(fp); } catch {} // solo si quedo vacia
    } else {
      try {
        const st = await fs.promises.lstat(fp);
        if (olderThan && now - st.mtimeMs < olderThan) continue;
        await fs.promises.unlink(fp);
        freed += st.size;
        onFile && onFile(fp);
      } catch {}
    }
  }
  return freed;
}

async function run(item, win32, onFile) {
  if (item.special === 'recycle') {
    const before = win32.queryBin(null).size;
    win32.emptyBin(null);
    return Math.max(0, before - win32.queryBin(null).size);
  }
  const ok = defs().find(d => d.id === item.id); // usar las rutas de aqui, no las que vengan de afuera
  if (!ok) return 0;
  let freed = 0, last = 0;
  const now = Date.now();
  for (const p of ok.paths) {
    if (isClaude(p)) continue;
    freed += await wipe(p, ok.olderThan, now, fp => { const t = Date.now(); if (t - last > 120) { last = t; onFile && onFile(fp); } });
  }
  return freed;
}

module.exports = { list, run, isClaude };
