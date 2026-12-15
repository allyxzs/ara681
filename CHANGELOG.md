# Changelog

## 1.0.0 — 2026-12-15

- Lançamento do ARA 681 — Catálogo de APIs (TypeScript no Node 22+,
  zero dependências), família 6xx de Automação & Integrações.
- Catálogo local de APIs e endpoints em JSON com validação: métodos,
  caminhos, versões, duplicatas (método+caminho+versão), tipos de
  parâmetros e respostas documentadas.
- Busca por termo com filtros de método, tag e versão; documentação
  Markdown gerada do catálogo; resumo de versões com depreciados e
  comparação de mudanças entre versões de uma API.
- Teste simulado offline contra o contrato declarado (parâmetros
  obrigatórios e tipos), com status e latência simulados
  determinísticos — nenhuma chamada real é feita, e isso vem escrito
  na resposta.
- UI em cardápio de restaurante encadernado em `127.0.0.1:6810`:
  capa de couro, páginas creme, pratos-endpoints com o método no
  lugar do preço e botão "Provar". API `/api/health`, `/api/demo`,
  `POST /api/buscar` e `POST /api/testar`.
- CLI `demo`, `catalogo`, `buscar`, `doc`, `testar`, `grafico`,
  `serve`, `--version`; gráfico SVG determinístico gerado pelo
  próprio código.
