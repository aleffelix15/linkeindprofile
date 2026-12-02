// queue.js — fila de alterações com aprovação (ver SAFETY.md). Não acessa o LinkedIn.
// Uso: node scripts/queue.js build | list | approve <id> | reject <id> | check <id> | apply <id>
// Só itens `confirmed` entram na fila. Aprovação vale para um conteúdo (hash); mudou, volta a rascunho.
const fs = require('fs');
const crypto = require('crypto');

const PATHS = {
  profile: process.env.ALEF_PROFILE || 'profile/alef.json',
  current: process.env.ALEF_CURRENT || 'profile/current.json',
  queue: process.env.ALEF_QUEUE || 'profile/queue.json',
};
const SCALARS = ['headline', 'about', 'location', 'customUrl'];
const LISTS = ['education', 'experience', 'skills', 'projects', 'courses', 'certifications'];
const read = (p, fallback) => (fs.existsSync(p) ? JSON.parse(fs.readFileSync(p, 'utf8')) : fallback);
const hash = (v) => crypto.createHash('sha1').update(JSON.stringify(v)).digest('hex').slice(0, 10);

const text = (v) => (v == null || v === '' || (Array.isArray(v) && !v.length) ? null : Array.isArray(v) ? v.join(', ') : String(v));
const summarize = (it) => {
  if ('value' in it) return text(it.value);
  const skip = ['status', 'note', 'candidates'];
  const parts = Object.entries(it).filter(([k]) => !skip.includes(k)).map(([, v]) => text(v)).filter(Boolean);
  return parts.length ? parts.join(' · ') : null;
};

function entries(profile, onlyConfirmed) {
  const out = {};
  for (const k of SCALARS) if (profile[k]) out[k] = profile[k];
  for (const s of LISTS) for (const it of profile[s] || []) out[`${s}:${it.name || it.school || it.company || it.degree}`] = it;
  return Object.fromEntries(Object.entries(out).filter(([, it]) => !onlyConfirmed || it.status === 'confirmed'));
}

function build() {
  const wanted = entries(read(PATHS.profile), true);
  const current = entries(read(PATHS.current, {}), false);
  const old = Object.fromEntries((read(PATHS.queue, { items: [] }).items).map((i) => [i.id, i]));
  const items = [];
  for (const [id, it] of Object.entries(wanted)) {
    const after = summarize(it);
    const before = current[id] ? summarize(current[id]) : null;
    if (before === after) continue; // já está igual no LinkedIn
    const prev = old[id];
    const same = prev && prev.hash === hash(after);
    items.push({ id, before, after, hash: hash(after), status: same ? prev.status : 'draft', ...(same ? { approvedAt: prev.approvedAt, appliedAt: prev.appliedAt } : {}) });
  }
  fs.writeFileSync(PATHS.queue, JSON.stringify({ items }, null, 2) + '\n');
  return items;
}

function find(id) {
  const q = read(PATHS.queue, { items: [] });
  const item = q.items.find((i) => i.id === id);
  if (!item) die(`Item não encontrado: "${id}". Use: node scripts/queue.js list`);
  return [q, item];
}
const die = (m) => { console.error(m); process.exit(1); };
const save = (q) => fs.writeFileSync(PATHS.queue, JSON.stringify(q, null, 2) + '\n');
const stamp = () => new Date().toISOString();

function liveHash(id) { // recalcula a partir do perfil: edição após aprovação invalida
  const it = entries(read(PATHS.profile), true)[id];
  return it ? hash(summarize(it)) : null;
}

const [cmd, id] = process.argv.slice(2);
if (cmd === 'build') { const n = build(); console.log(`${n.length} alteração(ões) na fila`); }
else if (cmd === 'list') { for (const i of read(PATHS.queue, { items: [] }).items) console.log(`${i.status.padEnd(9)} ${i.id}\n          antes: ${i.before ?? '(vazio)'}\n          depois: ${i.after}`); }
else if (['approve', 'reject', 'check', 'apply'].includes(cmd) && id) {
  const [q, item] = find(id);
  if (cmd === 'reject') { item.status = 'rejected'; save(q); console.log(`rejeitado: ${id}`); }
  else if (cmd === 'approve') {
    if (item.status !== 'draft') die(`Só rascunhos podem ser aprovados (atual: ${item.status}).`);
    if (liveHash(id) !== item.hash) die('Conteúdo mudou desde a fila. Rode: node scripts/queue.js build');
    item.status = 'approved'; item.approvedAt = stamp(); save(q); console.log(`aprovado: ${id}`);
  } else {
    if (item.status !== 'approved') die(`BLOQUEADO: item está "${item.status}", não "approved".`);
    if (liveHash(id) !== item.hash) die('BLOQUEADO: conteúdo mudou após a aprovação. Aprove de novo.');
    if (cmd === 'apply') { item.status = 'applied'; item.appliedAt = stamp(); save(q); }
    console.log(`${cmd === 'check' ? 'liberado' : 'marcado como aplicado'}: ${id}`);
  }
} else die('Uso: node scripts/queue.js build | list | approve <id> | reject <id> | check <id> | apply <id>');
