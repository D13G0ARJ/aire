// Reglas de proteccion: decide que NO se puede mover a la papelera.
// Regla de oro: ante la duda, se bloquea.
const path = require('path');
const os = require('os');

const HOME = process.env.AIRE_DEMO ? require('./demo').home : os.homedir();
const norm = p => path.resolve(p).replace(/[\\/]+$/, '').toLowerCase();
const H = norm(HOME);
const WIN = norm(process.env.SystemRoot || 'C:\\Windows');

// Cualquier segmento de ruta que contenga estas palabras queda bloqueado (memoria de Claude, etc.)
const NEVER_WORDS = ['claude', 'anthropic'];

// Carpetas bloqueadas completas (ellas y todo lo que tienen dentro)
function blockedTrees() {
  const e = process.env;
  const list = [
    [WIN, 'Es parte de Windows'],
    [e.ProgramFiles, 'Programas instalados (desinstala desde Configuracion > Aplicaciones)'],
    [e['ProgramFiles(x86)'], 'Programas instalados (desinstala desde Configuracion > Aplicaciones)'],
    [e.ProgramData, 'Datos de programas del sistema'],
    [path.join(HOME, 'AppData'), 'Datos y ajustes de tus programas (las caches se limpian en "Limpieza segura")'],
    [path.join(HOME, '.ssh'), 'Llaves de acceso SSH'],
    [path.join(HOME, '.gnupg'), 'Llaves de cifrado'],
    [path.join(HOME, '.docker'), 'Configuracion de Docker'],
    [path.join(HOME, '.vscode'), 'Extensiones y ajustes de VS Code'],
    [path.join(HOME, '.config'), 'Ajustes de programas'],
    [path.join(HOME, 'OneDrive'), 'Carpeta sincronizada con OneDrive'],
  ];
  return list.filter(([p]) => p).map(([p, why]) => [norm(p), why]);
}

const ROOT_NAMES = {
  'system volume information': 'Carpeta interna de Windows',
  '$recycle.bin': 'Es la Papelera (vaciala desde "Limpieza segura")',
  'recovery': 'Recuperacion de Windows',
  'boot': 'Arranque de Windows',
  'efi': 'Arranque de Windows',
  'pagefile.sys': 'Memoria virtual de Windows (se ajusta en Configuracion)',
  'hiberfil.sys': 'Archivo de hibernacion (se quita con "powercfg /h off")',
  'swapfile.sys': 'Memoria virtual de Windows',
  'dumpstack.log.tmp': 'Archivo interno de Windows',
  'config.msi': 'Instalador de Windows',
  'msocache': 'Instalador de Office',
  'windows.old': 'Windows anterior: quitalo con el Liberador de espacio de Windows',
  '$windows.~bt': 'Archivos de actualizacion de Windows',
  '$windows.~ws': 'Archivos de actualizacion de Windows',
  '$winreagent': 'Archivos de actualizacion de Windows',
  'perflogs': 'Registros de Windows',
};

// Carpetas que no se borran ellas mismas (si su contenido)
function keepItself() {
  const names = ['Desktop', 'Documents', 'Downloads', 'Pictures', 'Music', 'Videos', 'Escritorio', 'Documentos', 'Descargas', 'Imagenes', 'Musica', 'Favorites', 'Contacts', 'Links', 'Saved Games', 'Searches', '3D Objects'];
  const s = new Set(names.map(n => norm(path.join(HOME, n))));
  s.add(H);
  s.add(norm(path.join(path.dirname(HOME))));      // C:\Users
  s.add(norm(path.join(path.dirname(HOME), 'Public')));
  s.add(norm(path.join(path.dirname(HOME), 'Default')));
  return s;
}

const RISKY_EXT = {
  vhdx: 'Disco virtual (Docker / WSL / maquina virtual). Borrarlo rompe ese sistema',
  vhd: 'Disco virtual. Borrarlo rompe esa maquina virtual',
  vmdk: 'Disco de maquina virtual',
  vdi: 'Disco de maquina virtual',
  qcow2: 'Disco de maquina virtual',
  sys: 'Archivo del sistema',
  dll: 'Libreria de un programa',
  ibd: 'Datos de una base de datos MySQL',
  frm: 'Datos de una base de datos MySQL',
  mdf: 'Datos de una base de datos',
  ldf: 'Datos de una base de datos',
  keystore: 'Llave para firmar apps',
  jks: 'Llave para firmar apps',
  pem: 'Llave o certificado',
  key: 'Llave privada',
  kdbx: 'Base de contrasenas',
};
const RISKY_NAMES = {
  'ntuser.dat': 'Tu perfil de Windows', 'ntuser.ini': 'Tu perfil de Windows',
  '.claude.json': 'Memoria de Claude', '.gitconfig': 'Configuracion de git', '.env': 'Claves de un proyecto',
  '.git': 'Historial de un proyecto con git', 'mysql': 'Datos de MySQL', 'data': null,
};

let TREES = null, KEEP = null;

/**
 * Devuelve null si se puede mover a la papelera, o un texto explicando por que esta bloqueado.
 */
function whyBlocked(p) {
  if (!p) return 'Ruta vacia';
  if (!TREES) { TREES = blockedTrees(); KEEP = keepItself(); }
  const n = norm(p);
  const parts = n.split(/[\\/]/).filter(Boolean);

  // 1) Memoria de Claude: lo mas importante
  for (const seg of parts) {
    if (NEVER_WORDS.some(w => seg.includes(w))) return 'Memoria y datos de Claude: protegidos siempre';
  }
  // 2) Raiz de un disco
  if (/^[a-z]:$/.test(n)) return 'Es un disco completo';
  // 3) Arboles bloqueados
  for (const [t, why] of TREES) {
    if (n === t || n.startsWith(t + '\\')) return why;
  }
  // 4) Cosas especiales en la raiz del disco
  if (parts.length === 2 && ROOT_NAMES[parts[1]]) return ROOT_NAMES[parts[1]];
  if (parts.length >= 2 && ROOT_NAMES[parts[1]] && parts[1].startsWith('$')) return ROOT_NAMES[parts[1]];
  if (parts.length >= 2 && ['system volume information', '$recycle.bin', 'recovery', 'boot', 'efi', 'windows.old'].includes(parts[1])) return ROOT_NAMES[parts[1]];
  // 5) Carpetas personales (ellas mismas)
  if (KEEP.has(n)) return 'Carpeta del sistema de tu usuario (puedes borrar lo que tiene dentro, no la carpeta)';
  // 6) Cualquier cosa dentro de una carpeta .git, o una carpeta .git
  if (parts.includes('.git')) return 'Historial de un proyecto con git';
  // 7) Nombres y extensiones delicadas
  const base = parts[parts.length - 1];
  if (RISKY_NAMES[base]) return RISKY_NAMES[base];
  if (base.startsWith('ntuser.')) return 'Tu perfil de Windows';
  const dot = base.lastIndexOf('.');
  if (dot > 0 && RISKY_EXT[base.slice(dot + 1)]) return RISKY_EXT[base.slice(dot + 1)];
  return null;
}

module.exports = { whyBlocked, norm };
