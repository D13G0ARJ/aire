// npm run shots -> capturas del README con datos de demostracion
const { spawn } = require('child_process');
const path = require('path');
const electron = require('electron');
const root = path.join(__dirname, '..');
spawn(electron, [root, '--force-device-scale-factor=2'], {
  stdio: 'inherit',
  env: { ...process.env, AIRE_DEMO: '1', AIRE_SHOT: path.join(root, 'docs', 'screenshots') },
}).on('exit', code => process.exit(code || 0));
