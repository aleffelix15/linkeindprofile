# SAFETY — Regras de segurança (ALEF LinkedIn OS)

Estas regras prevalecem sobre qualquer fluxo do `SKILL.md`.

1. **Somente leitura por padrão.** Navegar, inspecionar e extrair são livres. Nada que grave, publique, exclua ou envie é executado sem aprovação explícita do Álef **para aquele item específico**.
2. **Ações protegidas** (exigem `APPROVED = true` no script, ajustado só após aprovação):
   - `save.js` — salvar um diálogo de edição
   - `delete-entry.js` — excluir experiência (irreversível)
   - `post-company-update.js` step 4 — publicar post
3. **Fluxo obrigatório:** rascunho → pré-visualização do diff → aprovação do Álef no chat → execução de **um** item → verificação por screenshot → relatório.
3a. **Fila de aprovação (`scripts/queue.js`):** só itens `confirmed` de `profile/alef.json` entram na fila. O agente só pode ajustar `APPROVED = true` de um script protegido se `node scripts/queue.js check "<id>"` retornar `liberado` (item aprovado **e** conteúdo inalterado desde a aprovação). Depois de aplicar e verificar, registrar com `node scripts/queue.js apply "<id>"`. Quem aprova é o Álef (`approve "<id>"`, ou pedido explícito no chat para o agente rodar o comando); o agente nunca aprova por conta própria.
4. **Proibido sem autorização:** publicar, enviar mensagens, adicionar conexões, interagir com outros usuários, compartilhar dados pessoais, commit, push ou deploy.
5. **Ritmo:** um item por vez, com pausas. Nada de lote. Parar ao primeiro erro, captcha, verificação de segurança ou aviso do LinkedIn.
6. **Aviso:** automação de navegador pode violar os Termos de Uso do LinkedIn e levar à restrição da conta. O uso é por conta e risco do Álef.
7. **Integridade do conteúdo:** não inventar experiência, resultado, competência ou certificação. Java não é competência consolidada. Hub Harmony não aparece. Lacunas são registradas como `needs_confirmation`, nunca preenchidas.
8. **Credenciais:** nunca digitar, armazenar ou registrar senha, token ou código de verificação. O login é feito pelo Álef.
