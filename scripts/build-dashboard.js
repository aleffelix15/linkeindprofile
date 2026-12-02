// build-dashboard.js — usage: node scripts/build-dashboard.js
// Validates profile/alef.json, then writes dashboard/data.js so the panel
// works from file:// (browsers block fetch() of local JSON).
const fs = require('fs');
const { execFileSync } = require('child_process');

execFileSync('node', ['scripts/validate-profile.js'], { stdio: 'inherit' });
execFileSync('node', ['scripts/queue.js', 'build'], { stdio: 'inherit' });
const profile = JSON.parse(fs.readFileSync('profile/alef.json', 'utf8'));
fs.mkdirSync('dashboard', { recursive: true });
const queue = JSON.parse(fs.readFileSync('profile/queue.json', 'utf8'));
fs.writeFileSync(
  'dashboard/data.js',
  `window.ALEF_PROFILE = ${JSON.stringify(profile, null, 2)};\nwindow.ALEF_QUEUE = ${JSON.stringify(queue, null, 2)};\n`,
);
console.log('dashboard/data.js written');
