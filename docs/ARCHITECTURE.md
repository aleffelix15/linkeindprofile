# Arquitetura

Fork do [linkedin-profile-editor](https://github.com/cocodedk/linkedin-profile-editor) (Babak Bandpey, Apache-2.0), adaptado para gerenciar o perfil do Álef com aprovação obrigatória. As regras de segurança estão em [`SAFETY.md`](../SAFETY.md) e prevalecem sobre qualquer fluxo.

## Visão geral

```
profile/alef.json  ──validate──►  queue.js build  ──►  profile/queue.json  ──►  dashboard (somente leitura)
  (rascunho local)                      ▲                      │
profile/current.json ◄─import─ extract-profile.js              ▼
  (perfil atual)          (leitura, via Playwright)     approve → check → [script protegido] → apply
```

| Camada | Arquivos | Função |
|---|---|---|
| Dados | `profile/alef.json`, `current.json`, `queue.json` | Rascunho, perfil atual e fila de alterações |
| Validação | `scripts/validate-profile.js` | Rejeita Java como competência, Hub Harmony, status inválido, item `confirmed` vazio |
| Fila | `scripts/queue.js` | `build · list · approve · reject · check · apply`, com hash do conteúdo |
| Leitura | `scripts/extract-profile.js`, `import-current.js`, `check-readonly.js` | Extração somente leitura e lint que a garante |
| Escrita (herdada) | `scripts/fill-*.js`, `add-skill.js`, `save.js`, `delete-entry.js`, `post-company-update.js` | Preenchem formulários do React. `save`, `delete` e `post` têm a trava `APPROVED = false` |
| Painel | `dashboard/`, `scripts/build-dashboard.js` | Página estática local; mostra prontidão, fila e diff |
| Marca | `brand/` | Tokens, logo provisório, favicon, banner, guia |
| Testes | `tests/workflow.test.js` | 9 testes offline do fluxo de segurança |

## Decisões
- **Dados em JSON, sem servidor.** O painel é estático e lê `dashboard/data.js` (gerado), para funcionar abrindo o arquivo direto.
- **Aprovação presa ao conteúdo.** O hash do texto aprovado é recalculado a partir de `alef.json`; qualquer edição invalida a aprovação.
- **Só `confirmed` entra na fila.** `draft` e `needs_confirmation` ficam de fora por construção.
- **Reuso dos scripts herdados.** Os scripts de formulário do React não foram reescritos; só ganharam travas.
- **Dois MCPs, como no original** (`SKILL.md` é a fonte de verdade): browser-use para navegação e cliques, Playwright para `browser_evaluate`.

## Limitações
- Seletores do LinkedIn **não verificados** na conta real; dependem de texto em inglês (`Save`, `Delete`, `Add skill`) e podem quebrar.
- Formação, experiência e competências do perfil atual são preenchidas à mão (a extração só lê título, sobre, localização e URL).
- O painel não grava: aprovar é por linha de comando ou pedido no chat.
- Automação de navegador pode violar os Termos de Uso do LinkedIn e levar à restrição da conta.
- `website/` e o deploy de Pages ainda são do autor original.
