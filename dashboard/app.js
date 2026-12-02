// Renders window.ALEF_PROFILE (from data.js). Read-only: no network, no LinkedIn access.
const P = window.ALEF_PROFILE;
const LABEL = { confirmed: 'Confirmado', draft: 'Rascunho', needs_confirmation: 'Falta confirmar' };
const ORDER = ['confirmed', 'draft', 'needs_confirmation'];
const SECTIONS = [
  ['Identidade', [['Título (headline)', 'headline'], ['Sobre', 'about'], ['Localização', 'location'], ['URL personalizada', 'customUrl']]],
  ['Links', 'links'], ['Formação', 'education'], ['Experiência', 'experience'], ['Competências', 'skills'],
  ['Projetos', 'projects'], ['Cursos', 'courses'], ['Certificações', 'certifications'],
];

const el = (tag, cls, text) => {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text != null) n.textContent = text;
  return n;
};
const show = (v) => (v == null || v === '' || (Array.isArray(v) && !v.length) ? null : Array.isArray(v) ? v.join(', ') : String(v));
const summary = (it) => {
  if ('value' in it) return show(it.value);
  const skip = ['status', 'note', 'candidates'];
  const parts = Object.entries(it).filter(([k]) => !skip.includes(k)).map(([, v]) => show(v)).filter(Boolean);
  return parts.length ? parts.join(' · ') : null;
};

function row(label, it, extra) {
  const r = el('div', 'row');
  const v = summary(it);
  r.append(el('span', 'k', label), el('span', `chip ${it.status}`, LABEL[it.status]));
  const val = el('span', v ? 'v' : 'v empty', v || 'Sem dado');
  if (extra) val.append(el('span', 'count', ` ${extra}`));
  r.append(val);
  if (it.note) r.append(el('p', 'note', it.note));
  return r;
}

const all = [];
const root = document.getElementById('sections');
for (const [title, spec] of SECTIONS) {
  const g = el('div', 'group');
  g.append(el('h2', null, title));
  const isList = typeof spec === "string";
  const items = isList ? P[spec].map((it, i) => [`${title} ${i + 1}`, it, spec]) : spec.map(([l, k]) => [l, P[k], k]);
  if (!items.length) g.append(el('p', 'none', 'Nenhum item informado.'));
  for (const [label, it, key] of items) {
    const name = it.name || it.school || it.company || it.degree || label;
    const extra = key === 'headline' && show(it.value) ? `(${it.value.length}/220)` : null;
    g.append(row(isList ? name : label, it, extra));
    all.push({ label: isList ? `${title}: ${name}` : label, it });
  }
  root.append(g);
}

const counts = Object.fromEntries(ORDER.map((s) => [s, all.filter((a) => a.it.status === s).length]));
document.getElementById('ready-count').textContent = counts.confirmed;
document.getElementById('ready-total').textContent = all.length;
const bar = document.getElementById('bar');
const legend = document.getElementById('legend');
for (const s of ORDER) {
  const seg = el('i', `s-${s}`);
  seg.style.flex = String(counts[s]);
  if (counts[s]) bar.append(seg);
  const li = el('li');
  li.append(el('span', `dot s-${s}`), document.createTextNode(`${LABEL[s]}: ${counts[s]}`));
  legend.append(li);
}

const pend = document.getElementById('pending');
const todo = all.filter((a) => a.it.status === 'needs_confirmation');
if (!todo.length) pend.replaceWith(el('p', 'none', 'Nada pendente.'));
for (const a of todo) {
  const li = el('li', null, a.label);
  if (a.it.note) li.append(el('small', null, a.it.note));
  pend.append(li);
}

// ── Fila de alterações: antes/depois + comando de aprovação ──
const QL = { draft: 'Rascunho', approved: 'Aprovado', applied: 'Aplicado', rejected: 'Rejeitado' };
const qRoot = document.getElementById('queue');
const items = (window.ALEF_QUEUE || { items: [] }).items;
if (!items.length) qRoot.append(el('p', 'none', 'Nenhuma alteração na fila. Confirme itens em profile/alef.json e rode o build.'));
for (const it of items) {
  const box = el('article', 'change');
  const head = el('div', 'change-head');
  head.append(el('strong', null, it.id), el('span', `chip q-${it.status}`, QL[it.status] || it.status));
  const diff = el('div', 'diff');
  const before = el('div', 'side before');
  before.append(el('span', 'k', 'Antes'), el('p', it.before ? null : 'empty', it.before || 'Vazio ou desconhecido'));
  const after = el('div', 'side after');
  after.append(el('span', 'k', 'Depois'), el('p', null, it.after));
  diff.append(before, after);
  box.append(head, diff);
  if (it.status === 'draft') box.append(el('code', 'cmd', `node scripts/queue.js approve "${it.id}"`));
  qRoot.append(box);
}
