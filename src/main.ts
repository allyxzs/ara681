import { readFileSync } from "node:fs";
import {
  acharEndpoint, buscar, gerarDocumentacao, resumoTexto, testarSimulado,
  validarCatalogo, type Catalogo,
} from "./catalogo.ts";
import { catalogoDemo, textoDemo } from "./demo.ts";
import { graficoSvg } from "./grafico.ts";
import { criarServidor, PORTA } from "./servidor.ts";

export const VERSAO = "1.0.0";

function uso() {
  console.log(`ARA 681 · Catálogo de APIs — APIs descobertas, documentadas e testáveis

Uso:
  ara681 demo                          cardápio fictício (offline, determinístico)
  ara681 catalogo <catalogo.json>      resume o seu catálogo de APIs
  ara681 buscar <termo> [--metodo GET] busca endpoints na demo
  ara681 doc [catalogo.json]           gera documentação Markdown
  ara681 testar <api> <METODO> <caminho>  teste simulado offline (demo)
  ara681 grafico                       imprime o gráfico SVG
  ara681 serve                         UI em http://127.0.0.1:${PORTA}
  ara681 --version`);
}

function lerCatalogo(caminho: string): Catalogo {
  const c = JSON.parse(readFileSync(caminho, "utf-8")) as Catalogo;
  const erros = validarCatalogo(c);
  if (erros.length) throw new Error(erros.join("; "));
  return c;
}

export function main(argv: string[]): number {
  const [comando, ...resto] = argv;
  try {
    switch (comando) {
      case "demo":
        process.stdout.write(textoDemo());
        return 0;
      case "catalogo":
        if (!resto[0]) { console.error("uso: ara681 catalogo <catalogo.json>"); return 2; }
        process.stdout.write(resumoTexto(lerCatalogo(resto[0])));
        return 0;
      case "buscar": {
        const idx = resto.indexOf("--metodo");
        const metodo = idx >= 0 ? resto[idx + 1] : undefined;
        const termo = resto.filter((_, i) => i !== idx && i !== idx + 1).join(" ");
        for (const b of buscar(catalogoDemo(), termo, { metodo })) {
          console.log(`${b.metodo.padEnd(6)} ${b.caminho.padEnd(32)} ${b.api} ${b.versao} — ${b.resumo}`);
        }
        return 0;
      }
      case "doc":
        process.stdout.write(gerarDocumentacao(resto[0] ? lerCatalogo(resto[0]) : catalogoDemo()));
        return 0;
      case "testar": {
        const [api, metodo, caminho] = resto;
        const achado = acharEndpoint(catalogoDemo(), api ?? "", metodo ?? "", caminho ?? "");
        if (!achado) { console.error("endpoint não está no cardápio da demo"); return 1; }
        const parametros: Record<string, unknown> = {};
        for (const p of achado.endpoint.parametros) {
          if (p.obrigatorio) {
            parametros[p.nome] = p.tipo === "integer" || p.tipo === "number" ? 1
              : p.tipo === "boolean" ? true : "exemplo";
          }
        }
        console.log(JSON.stringify(testarSimulado(achado.endpoint, parametros), null, 2));
        return 0;
      }
      case "grafico":
        process.stdout.write(graficoSvg(catalogoDemo()));
        return 0;
      case "serve":
        criarServidor().listen(PORTA, "127.0.0.1", () =>
          console.log(`ARA 681 no ar em http://127.0.0.1:${PORTA} (Ctrl+C para parar)`));
        return 0;
      case "--version": case "versao": case "-v":
        console.log(`ara681 ${VERSAO}`);
        return 0;
      case "help": case "--help": case "-h": case undefined:
        uso();
        return 0;
      default:
        console.error(`comando desconhecido: ${comando}`);
        uso();
        return 2;
    }
  } catch (e) {
    console.error("erro:", e instanceof Error ? e.message : e);
    return 1;
  }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const codigo = main(process.argv.slice(2));
  if (process.argv[2] !== "serve") process.exit(codigo);
}
