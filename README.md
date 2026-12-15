# ARA 681 · Catálogo de APIs

![Demo do ARA 681](assets/demo.gif)

![Logo](assets/logo.svg)

**APIs descobertas, documentadas e testáveis** — família ARA 6xx de
Automação & Integrações. Um agente local e privado, em TypeScript
(Node 22+, zero dependências), que organiza as suas APIs num cardápio
de restaurante encadernado: cada endpoint é um prato, o método HTTP é
o preço, os parâmetros são os ingredientes — e dá para “provar”
antes de pedir, com teste simulado offline.

## O que faz

- **Catálogo local em JSON**: APIs com base, versão e descrição;
  endpoints com método, caminho, resumo, tags, autenticação,
  parâmetros tipados, respostas documentadas e exemplo de resposta.
- **Validação do cardápio**: métodos e caminhos corretos, versões no
  padrão, sem endpoint duplicado (método+caminho+versão), tipos de
  parâmetro conhecidos.
- **Busca** por termo com filtros de método, tag e versão.
- **Documentação gerada** em Markdown, direto do catálogo — o
  cardápio impresso, sempre em dia com a cozinha.
- **Teste simulado offline**: valida os parâmetros contra o contrato
  declarado e devolve status, latência simulada determinística e a
  resposta de exemplo. Nenhuma chamada real é feita — e isso vem
  escrito na resposta.
- **Versionamento**: endpoints por versão, depreciados em destaque
  (“fora do cardápio”) e comparação do que entrou/saiu entre versões
  de uma API.

## Exemplo conferido (demo)

`./bin/ara681 demo` abre o cardápio de uma plataforma de delivery
fictícia fixa (referência 2026-12-15):

```text
Catálogo de APIs — Plataforma Sabor & Rota (demo fictícia, 2026-12-15)
APIs: 3 · Endpoints: 8 · Tags: busca, cardapio, entrega, escrita, leitura, pedidos, rastreio
Por versão: v1=3 · v2=3 · v3=2
Por método: DELETE=1 · GET=5 · POST=2
Depreciados (1): pedidos GET /pedidos (v1)

Cardápio do dia (todos os endpoints):
  GET    /restaurantes                cardapios v1 — Busca restaurantes
  ...
Busca "pedidos" + GET: 2 endpoint(s) — GET /pedidos, GET /pedidos/{id}
Teste simulado POST /pedidos: status 201, latência simulada 154 ms, resposta {"id":1042,"status":"recebido","total_centavos":5890} (simulação offline contra o contrato declarado — nenhuma chamada real foi feita).
```

## A interface: cardápio encadernado

![Print da interface](assets/print.png)

Capa de couro marrom, páginas de papel creme serifadas, pontinhos
ligando o prato-endpoint ao método-preço, busca no topo e botão
“Provar” em cada prato. Depreciados aparecem riscados, fora do
cardápio.

![Endpoints por API](assets/grafico.svg)

## Como rodar

Requer Node 22+ (type stripping nativo). Zero dependências.

```bash
./bin/ara681 demo
./bin/ara681 catalogo exemplo/catalogo-exemplo.json
./bin/ara681 buscar pedidos --metodo GET
./bin/ara681 doc > documentacao.md
./bin/ara681 testar pedidos POST /pedidos
./bin/ara681 grafico > assets/grafico.svg
./bin/ara681 serve                    # UI em http://127.0.0.1:6810
./bin/ara681 --version
```

## API local

Servidor só em `127.0.0.1:6810`:

| Rota | O que devolve |
|---|---|
| `GET /api/health` | `{"ok":true,"agente":"ara681","porta":6810}` |
| `GET /api/demo` | catálogo da demo + resumo |
| `POST /api/buscar` | `{termo, metodo?, tag?, versao?, catalogo?}` → resultados |
| `POST /api/testar` | `{api, metodo, caminho, parametros}` → teste simulado |

## Testes

```bash
make check   # node --test + grafico byte a byte + demo + exemplo
```

Cobrem validação, busca/filtros, teste simulado, versões/mudanças,
documentação, determinismo e o servidor (health, demo, POSTs,
página) e a CLI de ponta a ponta.

## Privacidade

Local e privado: sem rede externa, sem CDN, sem telemetria. O teste
é simulação contra o contrato declarado — suas APIs reais nunca são
chamadas por este agente.

## Licença

MIT — Copyright (c) 2026 allyxzs. Veja `LICENSE`.
