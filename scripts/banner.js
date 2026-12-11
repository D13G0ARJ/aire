// Genera docs/banner.png (portada del README) a partir de una captura.
// Uso: npx electron scripts/banner.js
const { app, BrowserWindow } = require('electron');
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const b64 = f => 'data:image/' + (f.endsWith('svg') ? 'svg+xml' : 'png') + ';base64,' + fs.readFileSync(path.join(root, f)).toString('base64');
app.commandLine.appendSwitch('force-device-scale-factor', '1');
app.whenReady().then(async () => {
  const W = 2400, H = 1260;
  const w = new BrowserWindow({ width: 1600, height: 840, enableLargerThanScreen: true, show: false, useContentSize: true, webPreferences: { offscreen: true } });
  const html = `<html><body style="margin:0;width:${W}px;height:${H}px;overflow:hidden;zoom:.666667;font-family:'Segoe UI Variable Display','Segoe UI',sans-serif;
    background: radial-gradient(1200px 700px at 85% 20%, rgba(232,97,60,.35), transparent 60%), radial-gradient(900px 600px at 10% 90%, rgba(46,158,123,.30), transparent 60%), linear-gradient(160deg,#25262D,#141519);">
    <div style="position:absolute;left:130px;top:190px;width:760px;color:#fff">
      <img src="${b64('renderer/logo.svg')}" style="width:150px;height:150px;filter:drop-shadow(0 18px 40px rgba(0,0,0,.45))">
      <div style="font-size:150px;font-weight:800;letter-spacing:-5px;line-height:1;margin-top:40px">Aire</div>
      <div style="font-size:52px;font-weight:600;margin-top:22px;background:linear-gradient(90deg,#FF9466,#F2B84B);-webkit-background-clip:text;color:transparent">Dale aire a tu disco.</div>
      <div style="font-size:32px;line-height:1.45;color:rgba(255,255,255,.72);margin-top:26px">Descubre qué está llenando tu PC y libera espacio <b style="color:#fff">sin miedo a romper nada</b>.</div>
      <div style="display:flex;gap:14px;margin-top:44px;font-size:24px;font-weight:600">
        <span style="background:rgba(123,234,194,.14);color:#7BEAC2;padding:12px 22px;border-radius:99px">● Modo seguro</span>
        <span style="background:rgba(255,255,255,.08);color:#fff;padding:12px 22px;border-radius:99px">Windows 10 / 11</span>
        <span style="background:rgba(255,255,255,.08);color:#fff;padding:12px 22px;border-radius:99px">Gratis</span>
      </div>
    </div>
    <div style="position:absolute;left:980px;top:150px;width:1560px;transform:perspective(2400px) rotateY(-11deg) rotateX(3deg);transform-origin:left center">
      <img src="${b64('docs/screenshots/explorar.png')}" style="width:100%;border-radius:22px;box-shadow:0 60px 120px rgba(0,0,0,.55),0 0 0 2px rgba(255,255,255,.08)">
    </div>
  </body></html>`;
  await w.loadURL('data:text/html;charset=utf-8,' + encodeURIComponent(html));
  await new Promise(r => setTimeout(r, 900));
  fs.writeFileSync(path.join(root, 'docs', 'banner.png'), (await w.webContents.capturePage()).toPNG());
  app.quit();
});
