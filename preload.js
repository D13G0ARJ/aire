const { contextBridge, ipcRenderer } = require('electron');

const on = (ch, fn) => { const h = (_e, d) => fn(d); ipcRenderer.on(ch, h); return () => ipcRenderer.removeListener(ch, h); };

contextBridge.exposeInMainWorld('api', {
  drives: () => ipcRenderer.invoke('drives'),
  scan: root => ipcRenderer.invoke('scan:start', root),
  cancel: () => ipcRenderer.invoke('scan:cancel'),
  node: segs => ipcRenderer.invoke('scan:node', segs),
  top: () => ipcRenderer.invoke('scan:top'),
  summary: () => ipcRenderer.invoke('scan:summary'),
  trash: (p, size) => ipcRenderer.invoke('trash', p, size),
  open: (p, reveal) => ipcRenderer.invoke('open', p, reveal),
  tool: w => ipcRenderer.invoke('openTool', w),
  pickFolder: () => ipcRenderer.invoke('pickFolder'),
  cleanList: () => ipcRenderer.invoke('clean:list'),
  cleanRun: ids => ipcRenderer.invoke('clean:run', ids),
  onProgress: fn => on('scan:progress', fn),
  onDone: fn => on('scan:done', fn),
  onError: fn => on('scan:error', fn),
  onCleanProgress: fn => on('clean:progress', fn),
});
