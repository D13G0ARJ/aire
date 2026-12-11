// Solo para pruebas: AIRE_SHOT=<carpeta> AIRE_ROOT=<ruta a analizar>
const path = require('path');
const fs = require('fs');
module.exports = function selftest(win) {
  const out = process.env.AIRE_SHOT, root = process.env.AIRE_ROOT || 'C:\\';
  fs.mkdirSync(out, { recursive: true });
  const wc = win.webContents;
  const js = c => wc.executeJavaScript(c);
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const shot = async n => { const img = await wc.capturePage(); fs.writeFileSync(path.join(out, n + '.png'), img.toPNG()); };
  wc.on('console-message', (_e, lvl, msg) => { if (lvl >= 2) console.log('[renderer]', msg); });
  wc.once('did-finish-load', async () => {
    try {
      await wait(1000); await shot('1-inicio');
      await js(`startScan(${JSON.stringify(root)})`); await wait(1200); await shot('2-escaneando');
      for (let i = 0; i < 600; i++) { await wait(500); if (await js('S.view') === 'explore') break; }
      await wait(1200); await shot('3-explorar');
      await js(`(async()=>{ const it = cur.items.find(i=>i.kind==='dir' && !i.blocked) || cur.items[0]; if (it) enter(it.name); })()`); await wait(1200); await shot('4-subcarpeta');
      await js(`show('top')`); await wait(1200); await shot('5-grandes');
      await js(`show('types')`); await wait(800); await shot('6-tipos');
      await js(`show('clean')`); for (let i=0;i<60;i++){ await wait(500); if (await js('!!(S.clean)')) break; } await wait(500); await shot('7-limpieza');
      console.log('SELFTEST OK', await js('JSON.stringify({files:S.summary.files, ms:S.summary.ms, gb:Math.round(S.summary.bytes/1e9), err:S.summary.errors})'));
    } catch (e) { console.log('SELFTEST ERROR', e); }
    setTimeout(() => win.close(), 500);
  });
};
