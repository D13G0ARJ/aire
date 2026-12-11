// Calcula tamanos de carpetas con FindFirstFileExW (rapido). Se usa dentro de un worker.
const koffi = require('koffi');
const k32 = koffi.load('kernel32.dll');
const FindFirstFileExW = k32.func('void * __stdcall FindFirstFileExW(str16 name, int level, void *data, int op, void *filter, uint32_t flags)');
const FindNextFileW = k32.func('int __stdcall FindNextFileW(void *h, void *data)');
const FindClose = k32.func('int __stdcall FindClose(void *h)');
const buf = Buffer.alloc(600);
const isClaude = p => /claude|anthropic/i.test(p);

function nameOf() { let e = 44; while (e < 564 && (buf[e] | buf[e + 1])) e += 2; return buf.toString('utf16le', 44, e); }

function walk(dir, olderThan, now) {
  if (isClaude(dir)) return 0;
  const h = FindFirstFileExW('\\\\?\\' + dir.replace(/\\$/, '') + '\\*', 1, buf, 0, null, 2);
  const a = koffi.address(h);
  if (!h || a === 0xFFFFFFFFFFFFFFFFn) return 0;
  let total = 0; const subs = [];
  do {
    const attr = buf.readUInt32LE(0), name = nameOf();
    if (name === '.' || name === '..' || (attr & 0x400)) continue;
    if (attr & 0x10) { subs.push(name); continue; }
    if (olderThan) {
      const mt = (buf.readUInt32LE(24) * 4294967296 + buf.readUInt32LE(20)) / 10000 - 11644473600000;
      if (now - mt < olderThan) continue;
    }
    total += buf.readUInt32LE(28) * 4294967296 + buf.readUInt32LE(32);
  } while (FindNextFileW(h, buf));
  FindClose(h);
  for (const s of subs) total += walk(dir.replace(/\\$/, '') + '\\' + s, olderThan, now);
  return total;
}
module.exports = { walk };

// modo worker
const wt = require('worker_threads');
if (!wt.isMainThread && wt.workerData && wt.workerData.jobs) {
  const now = Date.now();
  const res = wt.workerData.jobs.map(j => j.paths.reduce((s, p) => s + walk(p, j.olderThan, now), 0));
  wt.parentPort.postMessage(res);
}
