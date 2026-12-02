# Fluxo de trabalho

Tudo é local e somente leitura até a aprovação de um item específico.

## 1. Preencher o perfil
Edite `profile/alef.json`. Cada campo tem um status: `draft`, `needs_confirmation` ou `confirmed`. Só `confirmed` pode ser aplicado. Não inclua Java como competência nem Hub Harmony.

```bash
node scripts/validate-profile.js
```

## 2. Ler o perfil atual (opcional, com você presente)
Siga o fluxo "Read-only extraction" do `SKILL.md`, depois:

```bash
node scripts/check-readonly.js
node scripts/import-current.js caminho/extracted.json
```

## 3. Gerar a fila e o painel
```bash
node scripts/build-dashboard.js
```
Abra `dashboard/index.html`. Cada alteração mostra Antes e Depois.

## 4. Aprovar um item
```bash
node scripts/queue.js list
node scripts/queue.js approve "headline"
```

## 5. Executar (um item por vez)
1. `node scripts/queue.js check "headline"` precisa imprimir `liberado`.
2. Só então ajuste `APPROVED = true` no script protegido que será usado, execute, verifique por screenshot e volte a flag para `false`.
3. Registre: `node scripts/queue.js apply "headline"`.

Pare no primeiro erro, captcha ou aviso do LinkedIn.

## Testes
```bash
npm test
```
