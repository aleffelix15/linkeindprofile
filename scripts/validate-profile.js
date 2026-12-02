// validate-profile.js — usage: node scripts/validate-profile.js [path]
// Offline check of profile/alef.json against the integrity rules in SAFETY.md.
const fs = require('fs');

const file = process.argv[2] || 'profile/alef.json';
const STATUSES = ['confirmed', 'draft', 'needs_confirmation'];
const SECTIONS = ['links', 'education', 'experience', 'skills', 'projects', 'courses', 'certifications'];
const errors = [];
const fail = (m) => errors.push(m);

const data = JSON.parse(fs.readFileSync(file, 'utf8'));
const text = JSON.stringify(data).toLowerCase();

if (/hub\s*harmony/.test(text)) fail('Forbidden: "Hub Harmony" must not appear.');

const items = [];
for (const k of ['headline', 'about', 'location', 'customUrl']) {
  if (!data[k]) fail(`Missing field: ${k}`); else items.push([k, data[k]]);
}
for (const s of SECTIONS) {
  if (!Array.isArray(data[s])) fail(`Section must be an array: ${s}`);
  else data[s].forEach((it, i) => items.push([`${s}[${i}]`, it]));
}

for (const [label, it] of items) {
  if (!STATUSES.includes(it.status)) fail(`${label}: invalid status "${it.status}"`);
  const fields = 'value' in it ? [it.value] : Object.entries(it).filter(([k]) => !['status', 'note', 'candidates'].includes(k)).map(([, v]) => v);
  const empty = fields.some((v) => v == null || v === '' || (Array.isArray(v) && !v.length));
  if (it.status === 'confirmed' && empty) fail(`${label}: confirmed but empty`);
}

const claims = [data.headline?.value, ...(data.headline?.alternatives || []), data.about?.value, ...(data.experience || []).map((e) => e.title)].filter(Boolean);
for (const t of claims) {
  if (/(^|[^a-zà-ú])(s[eê]nior|formad[oa])([^a-zà-ú]|$)/i.test(t)) fail(`Forbidden claim (sênior/formado): "${t.slice(0, 50)}"`);
  if (/engenheir[oa] de software/i.test(t) && !/estudante/i.test(t)) fail(`Presents as engineer without "estudante": "${t.slice(0, 50)}"`);
}

for (const sk of data.skills || []) {
  if (/^java$/i.test((sk.name || '').trim())) fail('Forbidden: Java is not a consolidated skill.');
}
for (const c of data.certifications || []) {
  if (c.status === 'confirmed' && !(c.issuer && c.date)) fail(`certification "${c.name}": confirmed requires issuer and date`);
}

const counts = items.reduce((a, [, it]) => ((a[it.status] = (a[it.status] || 0) + 1), a), {});
if (errors.length) { console.error('INVALID\n- ' + errors.join('\n- ')); process.exit(1); }
console.log('VALID', JSON.stringify(counts));
