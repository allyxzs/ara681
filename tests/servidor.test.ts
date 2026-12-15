import { test } from "node:test";
import assert from "node:assert/strict";
import { criarServidor } from "../src/servidor.ts";

async function comServidor(fn: (base: string) => Promise<void>) {
  const srv = criarServidor();
  await new Promise<void>((resolve) => srv.listen(0, "127.0.0.1", resolve));
  const porta = (srv.address() as { port: number }).port;
  try {
    await fn(`http://127.0.0.1:${porta}`);
  } finally {
    srv.close();
  }
}

test("health, demo e página do cardápio", async () => {
  await comServidor(async (base) => {
    const saude = await (await fetch(`${base}/api/health`)).json();
    assert.deepEqual(saude, { ok: true, agente: "ara681", porta: 6810 });
    const demo = await (await fetch(`${base}/api/demo`)).json();
    assert.ok(demo.resumo.includes("Catálogo de APIs"));
    const pagina = await (await fetch(`${base}/`)).text();
    assert.ok(pagina.includes("Catálogo de APIs"));
    assert.ok(pagina.includes("prato"));
    assert.ok(pagina.includes("/pedidos"));
  });
});

test("POST buscar e testar", async () => {
  await comServidor(async (base) => {
    const busca = await (await fetch(`${base}/api/buscar`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ termo: "pedidos", metodo: "GET" }),
    })).json();
    assert.equal(busca.resultados.length, 2);
    const teste = await (await fetch(`${base}/api/testar`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ api: "pedidos", metodo: "POST", caminho: "/pedidos",
        parametros: { restaurante_id: 7, itens: "risoto" } }),
    })).json();
    assert.equal(teste.ok, true);
    assert.equal(teste.statusSimulado, 201);
    const naoAchou = await fetch(`${base}/api/testar`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ api: "x", metodo: "GET", caminho: "/y" }),
    });
    assert.equal(naoAchou.status, 404);
  });
});
