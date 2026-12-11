// Modo demostracion (AIRE_DEMO=1): datos inventados para capturas de pantalla.
// No lee ni toca el disco real.
const GB = 1024 ** 3, MB = 1024 ** 2;

// D(nombre, tamanoGB, archivos, hijos, archivosGrandes, extra)
function D(n, gb, f, kids = [], big = [], extra = {}) {
  const node = { n, s: 0, f: 0, sm: 0, smn: 0, ...extra };
  if (kids.length) node.d = kids;
  if (big.length) node.x = big.map(([name, size, cat]) => [name, Math.round(size * GB), cat]);
  const kidS = kids.reduce((a, k) => a + k.s, 0), kidF = kids.reduce((a, k) => a + k.f, 0);
  const bigS = (node.x || []).reduce((a, x) => a + x[1], 0);
  const total = Math.max(Math.round(gb * GB), kidS + bigS);
  node.sm = total - kidS - bigS; node.smn = Math.max(0, f - kidF - (node.x || []).length);
  node.s = total; node.f = Math.max(f, kidF + (node.x || []).length);
  return node;
}

function tree() {
  const steam = D('steamapps', 162, 84000, [
    D('common', 158, 82000, [
      D('Galaxy Racer', 61, 21000), D('Pixel Quest Online', 38, 18000), D('Iron Harbor', 27, 15000),
      D('Neon Drift 2', 18, 14000), D('Tiny Farm Story', 9, 9000), D('Chess Arena', 5, 5000),
    ]),
    D('shadercache', 4, 2000),
  ]);
  const usuario = D('Usuario', 286, 1450000, [
    D('AppData', 112, 900000, [
      D('Local', 88, 700000, [D('Temp', 22, 140000), D('Google', 14, 60000), D('Packages', 12, 90000), D('npm-cache', 6, 120000), D('Docker', 21, 400, [], [['docker_data.vhdx', 20.4, 'disco']])]),
      D('Roaming', 24, 200000),
    ]),
    D('Videos', 64, 820, [D('Grabaciones de pantalla', 41, 610), D('Viaje 2025', 16, 190)], [['boda-prima-4k.mp4', 4.6, 'video'], ['tutorial-final.mov', 2.1, 'video']]),
    D('Downloads', 48, 2400, [D('Instaladores viejos', 9, 140)], [
      ['ubuntu-24.04-desktop-amd64.iso', 5.9, 'comprimido'], ['Windows11_InsiderPreview.iso', 6.3, 'comprimido'],
      ['respaldo-celular-2024.zip', 8.2, 'comprimido'], ['peliculas-vacaciones.zip', 4.1, 'comprimido'], ['setup-editor-video.exe', 1.4, 'programa'],
    ]),
    D('Desktop', 26, 310000, [
      D('proyectos', 19, 300000, [
        D('tienda-online', 6.2, 98000, [D('node_modules', 4.9, 90000), D('.next', 0.9, 6000)], [], { g: 1 }),
        D('app-movil', 5.1, 81000, [D('node_modules', 3.8, 76000)], [], { g: 1 }),
        D('portafolio', 2.4, 45000, [D('node_modules', 2.1, 44000)], [], { g: 1 }),
        D('juego-2d', 3.3, 41000, [], [], { g: 1 }),
      ]),
    ]),
    D('Documents', 18, 26000, [D('Facturas', 0.4, 900), D('Universidad', 6.8, 9000)], [['presentacion-final.pptx', 0.3, 'documento']]),
    D('Pictures', 14, 21000, [D('Fotos celular', 11, 17000)]),
    D('Music', 6, 1900),
    D('.claude', 0.6, 4200),
    D('.gradle', 3.4, 52000),
  ]);
  return D('C:\\', 760, 4820000, [
    D('Users', 296, 1500000, [usuario, D('Public', 2, 300)]),
    D('Program Files (x86)', 178, 120000, [D('Steam', 168, 90000, [steam]), D('Microsoft', 6, 20000)]),
    D('Program Files', 69, 98000, [D('Adobe', 21, 30000), D('NVIDIA Corporation', 9, 8000), D('Docker', 4, 3000)]),
    D('Windows', 31, 230000),
    D('ProgramData', 18, 11000),
    D('XboxGames', 41, 9000, [D('Forest Legends', 41, 9000)]),
    D('Recovery', 0.9, 20),
  ], [['pagefile.sys', 16, 'programa'], ['hiberfil.sys', 12.7, 'programa']]);
}

function collectTop(node, base, out) {
  const join = (a, b) => (a.endsWith('\\') ? a + b : a + '\\' + b);
  for (const [n, s] of node.x || []) out.push({ p: join(base, n), s });
  for (const ch of node.d || []) collectTop(ch, join(base, ch.n), out);
  return out;
}

module.exports = {
  home: 'C:\\Users\\Usuario',
  drives() {
    return [
      { letter: 'C:', root: 'C:\\', label: 'Windows', removable: false, total: 931 * GB, free: 171 * GB, used: 760 * GB },
      { letter: 'D:', root: 'D:\\', label: 'Datos', removable: false, total: 1863 * GB, free: 1104 * GB, used: 759 * GB },
    ];
  },
  scan() {
    const t = tree();
    const top = collectTop(t, 'C:\\', []).sort((a, b) => b.s - a.s);
    const byCat = { juego: 214 * GB, video: 91 * GB, programa: 118 * GB, otro: 96 * GB, comprimido: 52 * GB, codigo: 61 * GB, imagen: 28 * GB, disco: 21 * GB, documento: 9 * GB, musica: 6 * GB };
    return { root: 'C:\\', tree: t, top, byCat, files: t.f, dirs: 612400, bytes: t.s, errors: 0, ms: 48000 };
  },
  clean() {
    return [
      { id: 'temp', icon: 'temp', title: 'Archivos temporales', checked: true, size: 8.4 * GB, desc: 'Lo que dejan los programas e instaladores en la carpeta Temp. Solo se borra lo que tiene mas de 1 dia.' },
      { id: 'browsers', icon: 'web', title: 'Cache de navegadores', checked: true, size: 3.1 * GB, desc: 'Copias de paginas web que Chrome, Edge, Brave y Firefox guardan para cargar mas rapido. No borra contrasenas, historial ni sesiones.' },
      { id: 'crash', icon: 'crash', title: 'Reportes de errores', checked: true, size: 240 * MB, desc: 'Volcados y reportes que Windows guarda cuando un programa se cierra solo.' },
      { id: 'devcache', icon: 'code', title: 'Caches de programacion', checked: false, size: 2.6 * GB, desc: 'Descargas guardadas de npm, pip, Electron y electron-builder. Se vuelven a bajar solas cuando las necesites.' },
      { id: 'gradle', icon: 'code', title: 'Cache de Android (Gradle)', checked: false, size: 1.9 * GB, desc: 'Librerias que descarga Android Studio / Gradle al compilar apps. Se vuelven a descargar al compilar.' },
      { id: 'recycle', icon: 'bin', title: 'Vaciar la Papelera', checked: false, special: 'recycle', size: 5.2 * GB, desc: 'Borra para siempre lo que ya esta en la Papelera de reciclaje. Revisala antes por si hay algo que quieras recuperar.' },
    ];
  },
};
