// import-current.js — usage: node scripts/import-current.js <extracted.json>
// Writes the scalar fields of the extraction into profile/current.json (the "before" snapshot).
// Lists (education, experience, skills...) are NOT parsed automatically: fill them by hand.
const fs = require('fs');

const CURRENT = process.env.ALEF_CURRENT || 'profile/current.json';
const src = process.argv[2];
if (!src) { console.error('Uso: node scripts/import-current.js <extracted.json>'); process.exit(1); }

const ex = JSON.parse(fs.readFileSync(src, 'utf8'));
const cur = JSON.parse(fs.readFileSync(CURRENT, 'utf8'));
const field = (value) => ({ status: value ? 'confirmed' : 'needs_confirmation', value: value || null });
const slug = (/^\/in\/([^/]+)/.exec(ex.path || '') || [])[1];

cur.headline = field(ex.headline);
cur.about = field(ex.about);
cur.location = field(ex.location);
cur.customUrl = field(slug);
cur._meta = { ...cur._meta, extractedAt: new Date().toISOString(), source: 'read-only extraction' };
fs.writeFileSync(CURRENT, JSON.stringify(cur, null, 2) + '\n');

const missing = ['headline', 'about', 'location', 'customUrl'].filter((k) => !cur[k].value);
console.log(`current.json atualizado. Campos vazios: ${missing.join(', ') || 'nenhum'}`);
console.log('Seções vistas (preencha à mão o que importa):', (ex.sections || []).map((s) => s.heading).filter(Boolean).join(' | ') || '(nenhuma)');
