const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

console.log('====================================================');
console.log('  PassHub Production Build Pipeline');
console.log('====================================================\n');

// 1. Build frontend
console.log('[1/2] Installing frontend dependencies & building Vite bundle...');
execSync('npm install && npm run build', {
  cwd: path.join(__dirname, 'frontend'),
  stdio: 'inherit',
});

// 2. Mirror dist to root dist/ and public/ for maximum hosting compatibility (Vercel, Netlify, Render)
console.log('\n[2/2] Synchronizing build artifacts to output directories...');
const frontendDist = path.join(__dirname, 'frontend', 'dist');
const targets = [
  path.join(__dirname, 'dist'),
  path.join(__dirname, 'public'),
];

if (fs.existsSync(frontendDist)) {
  targets.forEach((target) => {
    fs.cpSync(frontendDist, target, { recursive: true, force: true });
  });
  console.log('✓ Successfully mirrored build to:');
  console.log('  - frontend/dist');
  console.log('  - dist/');
  console.log('  - public/');
}

console.log('\n====================================================');
console.log('  Build completed successfully! Ready for deployment.');
console.log('====================================================');
