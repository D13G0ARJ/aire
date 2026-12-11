// Capturas para el README con datos de demostracion.
// Uso: AIRE_DEMO=1 AIRE_SHOT=docs/screenshots npx electron . --force-device-scale-factor=2
const path = require('path');
const fs = require('fs');
module.exports = function shots(win) {
  const out = process.env.AIRE_SHOT;
  fs.mkdirSync(out, { recursive: true });
  const wc = win.webContents;
  const js = c => wc.executeJavaScript(c);
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const shot = async n => { await js(`document.getElementById('toast').hidden = true`); await wait(150); fs.writeFileSync(path.join(out, n + '.png'), (await wc.capturePage()).toPNG()); console.log('captura', n); };
  const tipOn = sel => js(`(() => { const el = document.querySelector(${JSON.stringify(sel)}); if (!el) return false; const r = el.getBoundingClientRect(); document.dispatchEvent(new MouseEvent('mousemove', { clientX: r.left + r.width / 2, clientY: r.top + r.height / 2, bubbles: true })); el.dispatchEvent(new MouseEvent('mousemove', { clientX: r.left + r.width / 2, clientY: r.top + r.height / 2, bubbles: true })); return true; })()`);
  wc.once('did-finish-load', async () => {
    try {
      await wait(2200); await shot('inicio');
      await js(`startScan('C:\\\\')`); await wait(1700); await shot('escaneando');
      for (let i = 0; i < 40; i++) { await wait(250); if (await js('S.view') === 'explore') break; }
      await wait(1600); await shot('explorar');
      await js(`S.segs = ['Users', 'Usuario']; renderNode()`); await wait(1600);
      await js(`(() => { const rows = [...document.querySelectorAll('#list .row')]; const r = rows.find(x => x.textContent.includes('.claude')); if (r) { r.scrollIntoView({ block: 'center' }); r.classList.add('hover-demo'); } })()`);
      await wait(400); await tipOn('#list .row.hover-demo .act.locked'); await wait(200);
      await js(`(() => { const t = document.getElementById('tip'), lock = document.querySelector('#list .row.hover-demo .act.locked').getBoundingClientRect(); const r = t.getBoundingClientRect(); t.style.left = (lock.right - r.width) + 'px'; t.style.top = (lock.top - r.height - 12) + 'px'; })()`);
      await wait(200); await shot('protegido');
      await js(`document.getElementById('tip').hidden = true`);
      await js(`S.segs = ['Program Files (x86)', 'Steam', 'steamapps', 'common']; renderNode()`); await wait(1600); await shot('juegos');
      await js(`show('top')`); await wait(1400); await shot('grandes');
      await js(`show('types')`); await wait(1400); await shot('tipos');
      await js(`show('clean')`); for (let i = 0; i < 20; i++) { await wait(250); if (await js('!!S.clean')) break; } await wait(1200); await shot('limpieza');
      console.log('SHOTS OK');
    } catch (e) { console.log('SHOTS ERROR', e); }
    setTimeout(() => win.close(), 300);
  });
};
