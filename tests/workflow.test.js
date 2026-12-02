// Testes offline do fluxo de segurança (sem LinkedIn). Rodar: node --test tests/
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const base = JSON.parse(fs.readFileSync(path.join(ROOT, 'profile/alef.json'), 'utf8'));
const run = (script, args = [], env = {}) =>
  spawnSync('node', [path.join(ROOT, 'scripts', script), ...args], { cwd: ROOT, encoding: 'utf8', env: { ...process.env, ...env } });

function sandbox(mutate) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'alef-'));
  const profile = JSON.parse(JSON.stringify(base));
  if (mutate) mutate(profile);
  const f = (n) => path.join(dir, n);
  fs.writeFileSync(f('profile.json'), JSON.stringify(profile));
  fs.copyFileSync(path.join(ROOT, 'profile/current.json'), f('current.json'));
  return { f, env: { ALEF_PROFILE: f('profile.json'), ALEF_CURRENT: f('current.json'), ALEF_QUEUE: f('queue.json') }, profile };
}

test('perfil real passa na validação', () => assert.strictEqual(run('validate-profile.js').status, 0));

test('rejeita Java como competência', () => {
  const s = sandbox((p) => p.skills.push({ status: 'draft', name: 'Java' }));
  assert.strictEqual(run('validate-profile.js', [s.f('profile.json')]).status, 1);
});

test('rejeita Hub Harmony', () => {
  const s = sandbox((p) => p.projects.push({ status: 'draft', name: 'Hub Harmony' }));
  assert.strictEqual(run('validate-profile.js', [s.f('profile.json')]).status, 1);
});

test('rejeita item confirmed com campo vazio', () => {
  const s = sandbox((p) => { p.projects[0].status = 'confirmed'; });
  assert.strictEqual(run('validate-profile.js', [s.f('profile.json')]).status, 1);
});

test('rejeita apresentar-se como sênior ou formado, mas aceita "informado"', () => {
  const bad = sandbox((p) => { p.headline.value = 'Desenvolvedor Sênior'; });
  assert.strictEqual(run('validate-profile.js', [bad.f('profile.json')]).status, 1);
  const bad2 = sandbox((p) => { p.about.value = 'Engenheiro de Software formado'; });
  assert.strictEqual(run('validate-profile.js', [bad2.f('profile.json')]).status, 1);
  const ok = sandbox((p) => { p.about.value = 'Estudante de Engenharia de Software, como informado.'; });
  assert.strictEqual(run('validate-profile.js', [ok.f('profile.json')]).status, 0);
});

test('experiências confirmadas entram na fila com id por empresa', () => {
  const s = sandbox();
  run('queue.js', ['build'], s.env);
  const ids = JSON.parse(fs.readFileSync(s.f('queue.json'), 'utf8')).items.map((i) => i.id);
  assert.ok(ids.includes('experience:Softys') && ids.includes('experience:IMEC'));
  assert.ok(!ids.some((i) => i.includes('Max Atividades') || i.includes('PAX')), 'pendentes não entram');
  assert.ok(!ids.includes('customUrl'), 'URL já igual ao perfil atual não entra');
});

test('itens needs_confirmation e draft nunca entram na fila real', () => {
  const s = sandbox();
  run('queue.js', ['build'], s.env);
  const ids = JSON.parse(fs.readFileSync(s.f('queue.json'), 'utf8')).items.map((i) => i.id);
  for (const id of ['headline', 'about', 'projects:Verso', 'projects:DECODE', 'skills:Python', 'skills:Next.js']) assert.ok(!ids.includes(id), id);
});

test('check bloqueia rascunho, libera aprovado e bloqueia após edição', () => {
  const s = sandbox((p) => { p.headline.status = 'confirmed'; });
  run('queue.js', ['build'], s.env);
  assert.strictEqual(run('queue.js', ['check', 'headline'], s.env).status, 1);
  assert.strictEqual(run('queue.js', ['approve', 'headline'], s.env).status, 0);
  assert.strictEqual(run('queue.js', ['check', 'headline'], s.env).status, 0);
  s.profile.headline.value += ' (editado)';
  fs.writeFileSync(s.f('profile.json'), JSON.stringify(s.profile));
  assert.strictEqual(run('queue.js', ['check', 'headline'], s.env).status, 1);
});

test('apply exige aprovação', () => {
  const s = sandbox((p) => { p.headline.status = 'confirmed'; });
  run('queue.js', ['build'], s.env);
  assert.strictEqual(run('queue.js', ['apply', 'headline'], s.env).status, 1);
});

test('extrator é somente leitura e scripts de escrita são reprovados', () => {
  assert.strictEqual(run('check-readonly.js').status, 0);
  assert.strictEqual(run('check-readonly.js', ['scripts/save.js']).status, 1);
});

test('scripts destrutivos mantêm a trava APPROVED = false', () => {
  for (const f of ['save.js', 'delete-entry.js', 'post-company-update.js']) {
    assert.match(fs.readFileSync(path.join(ROOT, 'scripts', f), 'utf8'), /const APPROVED = false;/, f);
  }
});
