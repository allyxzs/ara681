import { test } from "node:test";
import assert from "node:assert/strict";
import {
  buscar, gerarDocumentacao, mudancasEntreVersoes, resumoVersoes,
  testarSimulado, validarCatalogo,
} from "../src/catalogo.ts";
import { catalogoDemo, textoDemo } from "../src/demo.ts";
import { graficoSvg } from "../src/grafico.ts";

test("catálogo da demo é válido", () => {
  assert.deepEqual(validarCatalogo(catalogoDemo()), []);
});

test("validação pega duplicado, método e caminho ruins", () => {
  const c = catalogoDemo();
  c.apis[0].endpoints.push({ ...c.apis[0].endpoints[0] });
  assert.ok(validarCatalogo(c).some((e) => e.includes("duplicado")));
  const c2 = catalogoDemo();
  c2.apis[0].endpoints[0].metodo = "VOAR";
  c2.apis[0].endpoints[0].caminho = "sem-barra";
  const erros = validarCatalogo(c2);
  assert.ok(erros.some((e) => e.includes("método")));
  assert.ok(erros.some((e) => e.includes("caminho")));
  assert.ok(validarCatalogo({ nome: "x", apis: [] }).length > 0);
});

test("busca por termo e filtros", () => {
  const c = catalogoDemo();
  assert.equal(buscar(c, "pedidos", { metodo: "GET" }).length, 2);
  assert.equal(buscar(c, "", { tag: "rastreio" }).length, 1);
  assert.equal(buscar(c, "", { versao: "v1" }).length, 3);
  assert.equal(buscar(c, "inexistente").length, 0);
  assert.equal(buscar(c).length, 8);
});

test("teste simulado valida contrato sem rede", () => {
  const ep = catalogoDemo().apis[0].endpoints[0];
  const ok = testarSimulado(ep, { restaurante_id: 7, itens: "risoto" });
  assert.equal(ok.ok, true);
  assert.equal(ok.statusSimulado, 201);
  const ruim = testarSimulado(ep, { restaurante_id: "sete", surpresa: 1 });
  assert.equal(ruim.ok, false);
  assert.equal(ruim.statusSimulado, 400);
  assert.ok(ruim.problemas.some((p) => p.includes("itens")));
  assert.ok(ruim.problemas.some((p) => p.includes("não documentado")));
  assert.ok(ok.aviso.includes("nenhuma chamada real"));
});

test("versões, depreciados e mudanças", () => {
  const c = catalogoDemo();
  const r = resumoVersoes(c);
  assert.equal(r.totalApis, 3);
  assert.equal(r.totalEndpoints, 8);
  assert.equal(r.depreciados.length, 1);
  assert.equal(r.porVersao["v2"], 3);
  const m = mudancasEntreVersoes(c.apis[0], "v1", "v2");
  assert.deepEqual(m.removidos, ["GET /pedidos"]);
  assert.ok(m.novos.includes("POST /pedidos"));
});

test("documentação e demo/gráfico determinísticos", () => {
  const doc = gerarDocumentacao(catalogoDemo());
  assert.ok(doc.includes("## pedidos (v2)"));
  assert.ok(doc.includes("POST /pedidos"));
  assert.ok(doc.includes("depreciado"));
  assert.equal(textoDemo(), textoDemo());
  assert.ok(textoDemo().includes("Cardápio do dia"));
  assert.equal(graficoSvg(catalogoDemo()), graficoSvg(catalogoDemo()));
  assert.ok(graficoSvg(catalogoDemo()).includes("pratos-endpoints"));
});
