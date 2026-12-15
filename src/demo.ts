import type { Catalogo } from "./catalogo.ts";
import { buscar, resumoTexto, testarSimulado } from "./catalogo.ts";

// Catálogo fictício fixo (referência 2026-12-15): três APIs de uma
// plataforma de delivery imaginária, com versões e um depreciado.
export function catalogoDemo(): Catalogo {
  return {
    nome: "Plataforma Sabor & Rota (demo fictícia, 2026-12-15)",
    apis: [
      {
        nome: "pedidos", base: "https://api.exemplo.invalid/pedidos", versao: "v2",
        descricao: "Pedidos do delivery: criar, acompanhar e cancelar.",
        endpoints: [
          { metodo: "POST", caminho: "/pedidos", resumo: "Cria um pedido", versao: "v2",
            tags: ["pedidos", "escrita"], autenticacao: "token",
            parametros: [
              { nome: "restaurante_id", tipo: "integer", obrigatorio: true, descricao: "id do restaurante" },
              { nome: "itens", tipo: "string", obrigatorio: true, descricao: "itens separados por vírgula" },
              { nome: "cupom", tipo: "string", obrigatorio: false },
            ],
            respostas: { "201": "pedido criado", "400": "dados inválidos", "401": "sem token" },
            exemploResposta: { id: 1042, status: "recebido", total_centavos: 5890 } },
          { metodo: "GET", caminho: "/pedidos/{id}", resumo: "Detalha um pedido", versao: "v2",
            tags: ["pedidos", "leitura"], autenticacao: "token",
            parametros: [{ nome: "id", tipo: "integer", obrigatorio: true }],
            respostas: { "200": "pedido", "404": "não encontrado" },
            exemploResposta: { id: 1042, status: "a_caminho", entregador: "Ana" } },
          { metodo: "GET", caminho: "/pedidos", resumo: "Lista pedidos (legado)", versao: "v1",
            tags: ["pedidos", "leitura"], autenticacao: "chave-api", depreciado: true,
            parametros: [{ nome: "pagina", tipo: "integer", obrigatorio: false }],
            respostas: { "200": "lista paginada" },
            exemploResposta: { pagina: 1, pedidos: [1041, 1042] } },
          { metodo: "DELETE", caminho: "/pedidos/{id}", resumo: "Cancela um pedido", versao: "v2",
            tags: ["pedidos", "escrita"], autenticacao: "token",
            parametros: [{ nome: "id", tipo: "integer", obrigatorio: true }],
            respostas: { "204": "cancelado", "409": "já saiu para entrega" },
            exemploResposta: { cancelado: true } },
        ],
      },
      {
        nome: "cardapios", base: "https://api.exemplo.invalid/cardapios", versao: "v1",
        descricao: "Cardápios e preços dos restaurantes parceiros.",
        endpoints: [
          { metodo: "GET", caminho: "/restaurantes", resumo: "Busca restaurantes", versao: "v1",
            tags: ["busca", "leitura"], autenticacao: "nenhuma",
            parametros: [
              { nome: "bairro", tipo: "string", obrigatorio: false },
              { nome: "aberto_agora", tipo: "boolean", obrigatorio: false },
            ],
            respostas: { "200": "lista de restaurantes" },
            exemploResposta: { restaurantes: [{ id: 7, nome: "Cantina da Praça", nota: 4.8 }] } },
          { metodo: "GET", caminho: "/restaurantes/{id}/pratos", resumo: "Pratos de um restaurante", versao: "v1",
            tags: ["cardapio", "leitura"], autenticacao: "nenhuma",
            parametros: [{ nome: "id", tipo: "integer", obrigatorio: true }],
            respostas: { "200": "pratos com preço", "404": "restaurante não encontrado" },
            exemploResposta: { pratos: [{ nome: "Risoto de cogumelos", preco_centavos: 4290 }] } },
        ],
      },
      {
        nome: "entregas", base: "https://api.exemplo.invalid/entregas", versao: "v3",
        descricao: "Rastreio e janelas de entrega.",
        endpoints: [
          { metodo: "GET", caminho: "/entregas/{pedido_id}/posicao", resumo: "Posição do entregador", versao: "v3",
            tags: ["rastreio", "leitura"], autenticacao: "token",
            parametros: [{ nome: "pedido_id", tipo: "integer", obrigatorio: true }],
            respostas: { "200": "posição e previsão" },
            exemploResposta: { minutos_restantes: 12, bairro: "Centro" } },
          { metodo: "POST", caminho: "/entregas/janelas", resumo: "Reserva janela de entrega", versao: "v3",
            tags: ["entrega", "escrita"], autenticacao: "token",
            parametros: [
              { nome: "pedido_id", tipo: "integer", obrigatorio: true },
              { nome: "janela", tipo: "string", obrigatorio: true, descricao: "ex.: 19:00-19:30" },
            ],
            respostas: { "201": "janela reservada", "409": "janela lotada" },
            exemploResposta: { janela: "19:00-19:30", reservada: true } },
        ],
      },
    ],
  };
}

export function textoDemo(): string {
  const c = catalogoDemo();
  const achados = buscar(c, "pedidos", { metodo: "GET" });
  const ep = c.apis[0].endpoints[0];
  const teste = testarSimulado(ep, { restaurante_id: 7, itens: "risoto,suco" });
  return resumoTexto(c) +
    `\nBusca "pedidos" + GET: ${achados.length} endpoint(s) — ` +
    achados.map((a) => `${a.metodo} ${a.caminho}`).join(", ") + "\n" +
    `Teste simulado POST /pedidos: status ${teste.statusSimulado}, ` +
    `latência simulada ${teste.latenciaSimuladaMs} ms, resposta ` +
    `${JSON.stringify(teste.respostaExemplo)} (${teste.aviso}).\n`;
}
