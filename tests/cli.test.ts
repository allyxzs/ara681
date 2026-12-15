import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const raiz = join(dirname(fileURLToPath(import.meta.url)), "..");
const rodar = (...args: string[]) =>
  execFileSync(join(raiz, "bin", "ara681"), args, { encoding: "utf-8", cwd: raiz });

test("CLI demo, versão, buscar, doc e exemplo", () => {
  assert.ok(rodar("demo").includes("Cardápio do dia"));
  assert.equal(rodar("--version").trim(), "ara681 1.0.0");
  assert.ok(rodar("buscar", "pedidos", "--metodo", "GET").includes("GET"));
  assert.ok(rodar("doc").includes("## pedidos"));
  assert.ok(rodar("catalogo", "exemplo/catalogo-exemplo.json").includes("Endpoints: 3"));
  assert.ok(rodar("testar", "pedidos", "POST", "/pedidos").includes('"ok": true'));
  assert.ok(rodar("grafico").includes("<svg"));
});
