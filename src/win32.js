// Llamadas a Windows: papelera de reciclaje (mover, consultar, vaciar).
const koffi = require('koffi');
const { execFile } = require('child_process');
const path = require('path');

const shell32 = koffi.load('shell32.dll');

const SHFILEOPSTRUCTW = koffi.struct('SHFILEOPSTRUCTW', {
  hwnd: 'uintptr_t',
  wFunc: 'uint32_t',
  pFrom: 'str16',
  pTo: 'str16',
  fFlags: 'uint16_t',
  fAnyOperationsAborted: 'int32_t',
  hNameMappings: 'void *',
  lpszProgressTitle: 'str16',
});
const SHFileOperationW = shell32.func('int __stdcall SHFileOperationW(_Inout_ SHFILEOPSTRUCTW *op)');

const SHQUERYRBINFO = koffi.struct('SHQUERYRBINFO', { cbSize: 'uint32_t', i64Size: 'int64_t', i64NumItems: 'int64_t' });
const SHQueryRecycleBinW = shell32.func('int32_t __stdcall SHQueryRecycleBinW(str16 root, _Inout_ SHQUERYRBINFO *info)');
const SHEmptyRecycleBinW = shell32.func('int32_t __stdcall SHEmptyRecycleBinW(uintptr_t hwnd, str16 root, uint32_t flags)');

const FO_DELETE = 3;
const FOF_NOCONFIRMATION = 0x10;
const FOF_ALLOWUNDO = 0x40;          // = a la papelera
const FOF_WANTNUKEWARNING = 0x4000;  // si algo NO puede ir a la papelera, Windows pregunta antes de borrarlo para siempre

function hwndOf(win) {
  try { const b = win.getNativeWindowHandle(); return b.length >= 8 ? b.readBigUInt64LE(0) : BigInt(b.readUInt32LE(0)); }
  catch { return 0n; }
}

/** Mueve a la papelera. Nunca borra para siempre sin que Windows pregunte. */
function recycle(p, win) {
  return new Promise(resolve => {
    const op = {
      hwnd: hwndOf(win), wFunc: FO_DELETE, pFrom: path.resolve(p) + '\0', pTo: null,
      fFlags: FOF_ALLOWUNDO | FOF_NOCONFIRMATION | FOF_WANTNUKEWARNING,
      fAnyOperationsAborted: 0, hNameMappings: null, lpszProgressTitle: null,
    };
    SHFileOperationW.async(op, (err, rc) => resolve({ rc: err ? -1 : rc, aborted: !!op.fAnyOperationsAborted }));
  });
}

function queryBin(root) {
  const info = { cbSize: koffi.sizeof(SHQUERYRBINFO), i64Size: 0, i64NumItems: 0 };
  const hr = SHQueryRecycleBinW(root || null, info);
  if (hr !== 0) return { size: 0, items: 0 };
  return { size: Number(info.i64Size), items: Number(info.i64NumItems) };
}

function emptyBin(win) {
  const SHERB_NOCONFIRMATION = 1, SHERB_NOPROGRESSUI = 2, SHERB_NOSOUND = 4;
  return SHEmptyRecycleBinW(hwndOf(win), null, SHERB_NOCONFIRMATION | SHERB_NOSOUND | SHERB_NOPROGRESSUI);
}

function run(cmd, args) {
  return new Promise(res => execFile(cmd, args, { windowsHide: true, timeout: 8000 }, (e, out) => res(e ? '' : out)));
}

let volCache = null;
/** Capacidad maxima de la papelera del disco donde esta p, y si borra directo. */
async function recycleBinInfo(p) {
  try {
    if (!volCache) {
      const mv = await run('mountvol', []);
      const map = {};
      let guid = null;
      for (const line of mv.split(/\r?\n/)) {
        const g = line.match(/Volume(\{[0-9a-f-]+\})/i);
        if (g) { guid = g[1]; continue; }
        const d = line.trim().match(/^([A-Z]):\\$/i);
        if (d && guid) { map[d[1].toUpperCase()] = guid; guid = null; }
      }
      volCache = map;
    }
    const letter = path.resolve(p)[0].toUpperCase();
    const guid = volCache[letter];
    if (!guid) return null;
    const out = await run('reg', ['query', `HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Explorer\\BitBucket\\Volume\\${guid}`]);
    const cap = out.match(/MaxCapacity\s+REG_DWORD\s+0x([0-9a-f]+)/i);
    const nuke = out.match(/NukeOnDelete\s+REG_DWORD\s+0x([0-9a-f]+)/i);
    return { maxBytes: cap ? parseInt(cap[1], 16) * 1024 * 1024 : 0, nuke: nuke ? parseInt(nuke[1], 16) === 1 : false };
  } catch { return null; }
}

module.exports = { recycle, queryBin, emptyBin, recycleBinInfo };
