// Escaner de disco (varios workers en paralelo). Solo LEE, nunca modifica nada.
// Cada trabajo: una carpeta. shallow=true -> solo sus archivos y la lista de subcarpetas (el coordinador reparte las subcarpetas).
// Usa FindFirstFileExW de Windows: trae nombre + tamano de cada archivo sin abrirlo (muy rapido).
const { parentPort } = require('worker_threads');
const koffi = require('koffi');

const k32 = koffi.load('kernel32.dll');
const FindFirstFileExW = k32.func('void * __stdcall FindFirstFileExW(str16 name, int level, void *data, int op, void *filter, uint32_t flags)');
const FindNextFileW = k32.func('int __stdcall FindNextFileW(void *h, void *data)');
const FindClose = k32.func('int __stdcall FindClose(void *h)');

const KEEP_FILE_MIN = 1024 * 1024 * 5;      // archivos >= 5 MB se guardan individualmente
const TOP_FILES = 300;

const CATS = {
  video: 'mp4 mkv avi mov wmv flv webm m4v mpg mpeg ts m2ts 3gp vob',
  imagen: 'jpg jpeg png gif bmp webp heic heif tif tiff raw cr2 nef arw psd svg ico',
  musica: 'mp3 wav flac aac ogg m4a wma opus aiff mid',
  documento: 'pdf doc docx xls xlsx ppt pptx txt odt ods odp rtf csv md epub',
  comprimido: 'zip rar 7z tar gz bz2 xz iso img cab tgz zst',
  programa: 'exe msi dll sys apk appx msix bat cmd ps1 jar',
  juego: 'pak vpk bsa ba2 forge bundle assets ucas utoc wad unity3d bik',
  disco: 'vhdx vhd vmdk qcow2 vdi',
  codigo: 'js ts jsx tsx py java c cpp h cs go rs php rb json lock map class o obj pdb node',
};
const EXT2CAT = {};
for (const [c, list] of Object.entries(CATS)) for (const e of list.split(' ')) EXT2CAT[e] = c;
function catOf(name) {
  const i = name.lastIndexOf('.');
  if (i < 0) return 'otro';
  return EXT2CAT[name.slice(i + 1).toLowerCase()] || 'otro';
}

const A_DIR = 0x10, A_REPARSE = 0x400, A_OFFLINE = 0x1000, A_RECALL_OPEN = 0x40000, A_RECALL_ACCESS = 0x400000;
const SKIP_ROOT = new Set(['system volume information', '$recycle.bin']);

let files = 0, dirs = 0, bytes = 0, errors = 0, current = '';
let byCat = {};
let top = [];
function pushTop(p, s) {
  if (top.length >= TOP_FILES && s <= top[top.length - 1].s) return;
  let lo = 0, hi = top.length;
  while (lo < hi) { const m = (lo + hi) >> 1; if (top[m].s >= s) lo = m + 1; else hi = m; }
  top.splice(lo, 0, { p, s });
  if (top.length > TOP_FILES) top.pop();
}

const buf = Buffer.alloc(600); // WIN32_FIND_DATAW = 592 bytes
function nameOf() {
  let end = 44;
  while (end < 44 + 520 && (buf[end] | buf[end + 1])) end += 2;
  return buf.toString('utf16le', 44, end);
}
const join = (a, b) => (a.endsWith('\\') ? a + b : a + '\\' + b);

let lastPost = 0;
function progress(force) {
  const t = Date.now();
  if (force || t - lastPost > 200) { lastPost = t; parentPort.postMessage({ type: 'progress', files, dirs, bytes, errors, current }); }
}

// nodo: { n, s, f, d: [hijos], x: [[nombre, tam, cat]], sm, smn, err }
function scanDir(dirPath, node, depth, shallow) {
  current = dirPath;
  const h = FindFirstFileExW('\\\\?\\' + join(dirPath, '*'), 1 /*Basic*/, buf, 0, null, 2 /*LARGE_FETCH*/);
  const hv = koffi.address(h);
  if (!h || hv === 0xFFFFFFFFFFFFFFFFn) { errors++; node.err = 1; return; }
  dirs++;
  const subs = [];
  do {
    const attr = buf.readUInt32LE(0);
    const name = nameOf();
    if (attr & A_DIR) {
      if (name === '.' || name === '..') continue;
      if (attr & A_REPARSE) continue; // junctions/enlaces: no seguir (evita contar doble)
      if (depth === 0 && SKIP_ROOT.has(name.toLowerCase())) continue;
      subs.push(name);
    } else {
      if (attr & A_REPARSE) continue;
      if (attr & (A_OFFLINE | A_RECALL_ACCESS | A_RECALL_OPEN)) continue; // archivos solo en la nube (no ocupan disco)
      const s = buf.readUInt32LE(28) * 4294967296 + buf.readUInt32LE(32);
      files++; bytes += s; node.s += s; node.f++;
      const c = catOf(name);
      byCat[c] = (byCat[c] || 0) + s;
      if (s >= KEEP_FILE_MIN) { (node.x || (node.x = [])).push([name, s, c]); pushTop(join(dirPath, name), s); }
      else { node.sm += s; node.smn++; }
    }
  } while (FindNextFileW(h, buf));
  FindClose(h);
  progress();
  if (subs.length) {
    node.d = subs.map(n => ({ n, s: 0, f: 0, sm: 0, smn: 0 }));
    if (shallow) return;
    for (const ch of node.d) {
      scanDir(join(dirPath, ch.n), ch, depth + 1, false);
      node.s += ch.s; node.f += ch.f;
    }
  }
}

parentPort.on('message', job => {
  byCat = {}; top = [];
  const node = { n: job.name, s: 0, f: 0, sm: 0, smn: 0 };
  scanDir(job.path, node, job.depth, job.shallow);
  progress(true);
  parentPort.postMessage({ type: 'job', id: job.id, node, top, byCat });
});
