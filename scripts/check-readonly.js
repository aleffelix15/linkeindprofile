// check-readonly.js — usage: node scripts/check-readonly.js [files...]
// Fails if a read-only script contains an API that clicks, types, submits or navigates.
const fs = require('fs');

const files = process.argv.slice(2).length ? process.argv.slice(2) : ['scripts/extract-profile.js'];
const FORBIDDEN = [
  [/\.click\s*\(/, '.click()'], [/dispatchEvent/, 'dispatchEvent'], [/\.submit\s*\(/, '.submit()'],
  [/execCommand/, 'execCommand'], [/\.value\s*=[^=]/, '.value ='], [/\.(inner|outer)HTML\s*=[^=]/, 'innerHTML ='],
  [/location\.(href|assign|replace)/, 'location navigation'], [/\bfetch\s*\(|XMLHttpRequest/, 'network call'],
  [/\.(focus|scrollIntoView|scrollTo|remove|append\w*|setAttribute)\s*\(/, 'DOM mutation/scroll'],
];
let bad = 0;
for (const f of files) {
  const code = fs.readFileSync(f, 'utf8').replace(/\/\/.*$/gm, ''); // ignore comments
  for (const [re, name] of FORBIDDEN) if (re.test(code)) { console.error(`${f}: forbidden ${name}`); bad++; }
}
if (bad) process.exit(1);
console.log(`read-only OK (${files.length} file)`);
