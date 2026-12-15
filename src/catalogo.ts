// ARA 681 · Catálogo de APIs — núcleo puro, sem rede e sem dependências.
// APIs e endpoints declarados em JSON viram cardápio: busca, documentação
// gerada, teste simulado offline e leitura de versionamento.

export interface Parametro {
  nome: string;
  tipo: "string" | "number" | "integer" | "boolean";
  obrigatorio: boolean;
  descricao?: string;
  exemplo?: unknown;
}

export interface Endpoint {
  metodo: string;
  caminho: string;
  resumo: string;
  versao: string;
  tags: string[];
  autenticacao: string; // "nenhuma", "token", "chave-api", ...
  depreciado?: boolean;
  parametros: Parametro[];
  respostas: Record<string, string>;
  exemploResposta: unknown;
}

export interface Api {
  nome: string;
  base: string;
  versao: string;
  descricao: string;
  endpoints: Endpoint[];
}

export interface Catalogo {
  nome: string;
  apis: Api[];
}

const METODOS = new Set(["GET", "POST", "PUT", "PATCH", "DELETE", "HEAD", "OPTIONS"]);
const TIPOS = new Set(["string", "number", "integer", "boolean"]);

export function validarCatalogo(c: Catalogo): string[] {
  const erros: string[] = [];
  if (!c || !Array.isArray(c.apis) || c.apis.length === 0) {
    return ["catálogo sem APIs"];
  }
  const nomes = new Set<string>();
  for (const api of c.apis) {
    if (!api.nome) erros.push("API sem nome");
    if (nomes.has(api.nome)) erros.push(`API duplicada: ${api.nome}`);
    nomes.add(api.nome);
    if (!/^https?:\/\//.test(api.base ?? "")) {
      erros.push(`${api.nome}: base deve começar com http:// ou https://`);
    }
    const chaves = new Set<string>();
    for (const ep of api.endpoints ?? []) {
      const rotulo = `${api.nome} ${ep.metodo} ${ep.caminho}`;
      if (!METODOS.has(ep.metodo)) erros.push(`${rotulo}: método desconhecido`);
      if (!ep.caminho?.startsWith("/")) erros.push(`${rotulo}: caminho deve começar com /`);
      if (!/^v?\d+(\.\d+){0,2}$/.test(ep.versao ?? "")) {
        erros.push(`${rotulo}: versão fora do padrão (ex.: v2 ou 2.1.0)`);
      }
      const chave = `${ep.metodo} ${ep.caminho} ${ep.versao}`;
      if (chaves.has(chave)) erros.push(`endpoint duplicado: ${api.nome} ${chave}`);
      chaves.add(chave);
      for (const p of ep.parametros ?? []) {
        if (!TIPOS.has(p.tipo)) erros.push(`${rotulo}: parâmetro ${p.nome} com tipo ${p.tipo}`);
      }
      if (!ep.respostas || Object.keys(ep.respostas).length === 0) {
        erros.push(`${rotulo}: sem respostas documentadas`);
      }
    }
  }
  return erros;
}

export interface ResultadoBusca {
  api: string;
  metodo: string;
  caminho: string;
  resumo: string;
  versao: string;
  tags: string[];
  depreciado: boolean;
}

export function buscar(
  c: Catalogo,
  termo = "",
  filtros: { metodo?: string; tag?: string; versao?: string } = {},
): ResultadoBusca[] {
  const t = termo.trim().toLowerCase();
  const achados: ResultadoBusca[] = [];
  for (const api of c.apis) {
    for (const ep of api.endpoints) {
      if (filtros.metodo && ep.metodo !== filtros.metodo.toUpperCase()) continue;
      if (filtros.tag && !ep.tags.includes(filtros.tag)) continue;
      if (filtros.versao && ep.versao !== filtros.versao) continue;
      const texto = `${api.nome} ${ep.metodo} ${ep.caminho} ${ep.resumo} ${ep.tags.join(" ")}`.toLowerCase();
      if (t && !t.split(/\s+/).every((palavra) => texto.includes(palavra))) continue;
      achados.push({
        api: api.nome, metodo: ep.metodo, caminho: ep.caminho, resumo: ep.resumo,
        versao: ep.versao, tags: ep.tags, depreciado: !!ep.depreciado,
      });
    }
  }
  achados.sort((a, b) =>
    a.api.localeCompare(b.api) || a.caminho.localeCompare(b.caminho) ||
    a.metodo.localeCompare(b.metodo));
  return achados;
}

export function acharEndpoint(
  c: Catalogo, apiNome: string, metodo: string, caminho: string,
): { api: Api; endpoint: Endpoint } | null {
  const api = c.apis.find((a) => a.nome === apiNome);
  const endpoint = api?.endpoints.find(
    (e) => e.metodo === metodo.toUpperCase() && e.caminho === caminho);
  return api && endpoint ? { api, endpoint } : null;
}

function tipoConfere(tipo: string, valor: unknown): boolean {
  switch (tipo) {
    case "string": return typeof valor === "string";
    case "number": return typeof valor === "number" && Number.isFinite(valor);
    case "integer": return typeof valor === "number" && Number.isInteger(valor);
    case "boolean": return typeof valor === "boolean";
    default: return false;
  }
}

export interface ResultadoTeste {
  ok: boolean;
  statusSimulado: number;
  latenciaSimuladaMs: number;
  problemas: string[];
  respostaExemplo: unknown;
  aviso: string;
}

// Teste simulado offline: valida os parâmetros contra o contrato
// declarado e devolve o exemplo documentado. NENHUMA chamada de rede.
export function testarSimulado(ep: Endpoint, parametros: Record<string, unknown>): ResultadoTeste {
  const problemas: string[] = [];
  for (const p of ep.parametros) {
    const valor = parametros[p.nome];
    if (valor === undefined || valor === null || valor === "") {
      if (p.obrigatorio) problemas.push(`parâmetro obrigatório ausente: ${p.nome}`);
    } else if (!tipoConfere(p.tipo, valor)) {
      problemas.push(`parâmetro ${p.nome} deveria ser ${p.tipo}, veio ${typeof valor}`);
    }
  }
  for (const nome of Object.keys(parametros)) {
    if (!ep.parametros.some((p) => p.nome === nome)) {
      problemas.push(`parâmetro não documentado: ${nome}`);
    }
  }
  // latência determinística derivada do caminho (hash simples)
  let h = 0;
  for (const ch of `${ep.metodo} ${ep.caminho}`) h = (h * 31 + ch.charCodeAt(0)) % 997;
  const ok = problemas.length === 0;
  return {
    ok,
    statusSimulado: ok ? (ep.metodo === "POST" ? 201 : 200) : 400,
    latenciaSimuladaMs: 40 + (h % 260),
    problemas,
    respostaExemplo: ok ? ep.exemploResposta : { erro: "parâmetros inválidos (simulação)" },
    aviso: "simulação offline contra o contrato declarado — nenhuma chamada real foi feita",
  };
}

export interface ResumoVersoes {
  porVersao: Record<string, number>;
  depreciados: string[];
  totalEndpoints: number;
  totalApis: number;
  metodos: Record<string, number>;
  tags: string[];
}

export function resumoVersoes(c: Catalogo): ResumoVersoes {
  const porVersao: Record<string, number> = {};
  const metodos: Record<string, number> = {};
  const depreciados: string[] = [];
  const tags = new Set<string>();
  let total = 0;
  for (const api of c.apis) {
    for (const ep of api.endpoints) {
      total++;
      porVersao[ep.versao] = (porVersao[ep.versao] ?? 0) + 1;
      metodos[ep.metodo] = (metodos[ep.metodo] ?? 0) + 1;
      ep.tags.forEach((t) => tags.add(t));
      if (ep.depreciado) depreciados.push(`${api.nome} ${ep.metodo} ${ep.caminho} (${ep.versao})`);
    }
  }
  return {
    porVersao, metodos, depreciados: depreciados.sort(),
    totalEndpoints: total, totalApis: c.apis.length, tags: [...tags].sort(),
  };
}

// Mudanças entre duas versões de uma API: o que entrou, saiu e mudou.
export function mudancasEntreVersoes(api: Api, de: string, para: string) {
  const chave = (e: Endpoint) => `${e.metodo} ${e.caminho}`;
  const antes = new Map(api.endpoints.filter((e) => e.versao === de).map((e) => [chave(e), e]));
  const depois = new Map(api.endpoints.filter((e) => e.versao === para).map((e) => [chave(e), e]));
  return {
    novos: [...depois.keys()].filter((k) => !antes.has(k)).sort(),
    removidos: [...antes.keys()].filter((k) => !depois.has(k)).sort(),
    mantidos: [...depois.keys()].filter((k) => antes.has(k)).sort(),
  };
}

// Documentação em Markdown gerada do catálogo (o "cardápio" impresso).
export function gerarDocumentacao(c: Catalogo): string {
  const linhas: string[] = [`# ${c.nome}`, ""];
  for (const api of c.apis) {
    linhas.push(`## ${api.nome} (${api.versao})`, "", api.descricao, "",
      `Base: \`${api.base}\``, "");
    const eps = [...api.endpoints].sort((a, b) =>
      a.caminho.localeCompare(b.caminho) || a.metodo.localeCompare(b.metodo));
    for (const ep of eps) {
      linhas.push(`### ${ep.metodo} ${ep.caminho} — ${ep.resumo}${ep.depreciado ? " ⚠ depreciado" : ""}`,
        "", `- Versão: ${ep.versao} · Autenticação: ${ep.autenticacao} · Tags: ${ep.tags.join(", ") || "—"}`);
      if (ep.parametros.length) {
        linhas.push("- Parâmetros:");
        for (const p of ep.parametros) {
          linhas.push(`  - \`${p.nome}\` (${p.tipo}${p.obrigatorio ? ", obrigatório" : ""})${p.descricao ? ` — ${p.descricao}` : ""}`);
        }
      }
      linhas.push("- Respostas:");
      for (const [codigo, desc] of Object.entries(ep.respostas).sort()) {
        linhas.push(`  - ${codigo}: ${desc}`);
      }
      linhas.push("", "```json", JSON.stringify(ep.exemploResposta, null, 2), "```", "");
    }
  }
  return linhas.join("\n");
}

export function resumoTexto(c: Catalogo): string {
  const r = resumoVersoes(c);
  const linhas = [
    `Catálogo de APIs — ${c.nome}`,
    `APIs: ${r.totalApis} · Endpoints: ${r.totalEndpoints} · Tags: ${r.tags.join(", ")}`,
    `Por versão: ${Object.entries(r.porVersao).sort().map(([v, n]) => `${v}=${n}`).join(" · ")}`,
    `Por método: ${Object.entries(r.metodos).sort().map(([m, n]) => `${m}=${n}`).join(" · ")}`,
  ];
  if (r.depreciados.length) {
    linhas.push(`Depreciados (${r.depreciados.length}): ${r.depreciados.join("; ")}`);
  }
  linhas.push("", "Cardápio do dia (todos os endpoints):");
  for (const b of buscar(c)) {
    linhas.push(`  ${b.metodo.padEnd(6)} ${b.caminho.padEnd(28)} ${b.api} ${b.versao}${b.depreciado ? " ⚠" : ""} — ${b.resumo}`);
  }
  return linhas.join("\n") + "\n";
}
