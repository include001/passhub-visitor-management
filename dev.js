const { spawn } = require('child_process');
const path = require('path');

console.log('=======================================================');
console.log('  Starting PassHub Full-Stack Services (Backend + Frontend)');
console.log('=======================================================\n');

// 1. Spawn Backend
const backend = spawn('node', ['server.js'], {
  cwd: path.join(__dirname, 'backend'),
  stdio: 'inherit',
  shell: true,
});

backend.on('error', (err) => {
  console.error('[BACKEND ERROR]', err);
});

// 2. Spawn Frontend
const frontend = spawn('npm', ['run', 'dev'], {
  cwd: path.join(__dirname, 'frontend'),
  stdio: 'inherit',
  shell: true,
});

frontend.on('error', (err) => {
  console.error('[FRONTEND ERROR]', err);
});

process.on('SIGINT', () => {
  console.log('\nStopping PassHub services...');
  backend.kill();
  frontend.kill();
  process.exit();
});
