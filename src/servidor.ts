import { createServer, type Server } from "node:http";
import { acharEndpoint, buscar, resumoTexto, testarSimulado, validarCatalogo } from "./catalogo.ts";
import { catalogoDemo, textoDemo } from "./demo.ts";
import { paginaHtml } from "./pagina.ts";

export const PORTA = 6810;

function json(res: import("node:http").ServerResponse, status: number, valor: unknown) {
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(valor));
}

async function lerCorpo(req: import("node:http").IncomingMessage): Promise<unknown> {
  const partes: Buffer[] = [];
  let total = 0;
  for await (const parte of req) {
    total += (parte as Buffer).length;
    if (total > 1_000_000) throw new Error("corpo grande demais");
    partes.push(parte as Buffer);
  }
  return JSON.parse(Buffer.concat(partes).toString("utf-8") || "{}");
}

export function criarServidor(): Server {
  return createServer(async (req, res) => {
    try {
      const url = new URL(req.url ?? "/", "http://127.0.0.1");
      if (url.pathname === "/" && req.method === "GET") {
        res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
        res.end(paginaHtml());
      } else if (url.pathname === "/api/health") {
        json(res, 200, { ok: true, agente: "ara681", porta: PORTA });
      } else if (url.pathname === "/api/demo") {
        const c = catalogoDemo();
        json(res, 200, { catalogo: c, resumo: resumoTexto(c), demo: textoDemo() });
      } else if (url.pathname === "/api/buscar" && req.method === "POST") {
        const corpo = (await lerCorpo(req)) as Record<string, unknown>;
        const catalogo = (corpo.catalogo as never) ?? catalogoDemo();
        const erros = validarCatalogo(catalogo);
        if (erros.length) return json(res, 400, { erro: erros.join("; ") });
        json(res, 200, {
          resultados: buscar(catalogo, String(corpo.termo ?? ""), {
            metodo: corpo.metodo as string | undefined,
            tag: corpo.tag as string | undefined,
            versao: corpo.versao as string | undefined,
          }),
        });
      } else if (url.pathname === "/api/testar" && req.method === "POST") {
        const corpo = (await lerCorpo(req)) as Record<string, unknown>;
        const catalogo = (corpo.catalogo as never) ?? catalogoDemo();
        const achado = acharEndpoint(catalogo, String(corpo.api ?? ""),
          String(corpo.metodo ?? ""), String(corpo.caminho ?? ""));
        if (!achado) return json(res, 404, { erro: "endpoint não está no cardápio" });
        json(res, 200, testarSimulado(achado.endpoint,
          (corpo.parametros as Record<string, unknown>) ?? {}));
      } else {
        json(res, 404, { erro: "rota não encontrada" });
      }
    } catch (e) {
      json(res, 400, { erro: e instanceof Error ? e.message : String(e) });
    }
  });
}
