import type { Catalogo } from "./catalogo.ts";
import { resumoVersoes } from "./catalogo.ts";

function esc(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

// Gráfico determinístico: endpoints por API, no papel creme do cardápio.
export function graficoSvg(c: Catalogo): string {
  const W = 960, H = 520;
  const r = resumoVersoes(c);
  const max = Math.max(...c.apis.map((a) => a.endpoints.length), 1);
  const linhas: string[] = [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">`,
    `<rect width="${W}" height="${H}" fill="#f7efdb"/>`,
    `<rect x="18" y="18" width="${W - 36}" height="${H - 36}" fill="none" stroke="#8a5a2b" stroke-width="2"/>`,
    `<rect x="28" y="28" width="${W - 56}" height="${H - 56}" fill="none" stroke="#c9a35c" stroke-width="1"/>`,
    `<text x="${W / 2}" y="78" font-family="Georgia,serif" font-size="30" fill="#4a2c14" text-anchor="middle">ARA 681 · Catálogo de APIs</text>`,
    `<text x="${W / 2}" y="106" font-family="Georgia,serif" font-style="italic" font-size="16" fill="#7a5a33" text-anchor="middle">${esc(c.nome)}</text>`,
  ];
  c.apis.forEach((api, i) => {
    const y = 160 + i * 86;
    const largura = Math.round((api.endpoints.length / max) * 520);
    linhas.push(
      `<text x="90" y="${y + 24}" font-family="Georgia,serif" font-size="20" fill="#4a2c14">${esc(api.nome)} ${esc(api.versao)}</text>`,
      `<rect x="300" y="${y}" width="${largura}" height="30" rx="4" fill="#8a5a2b"/>`,
      `<text x="${312 + largura}" y="${y + 22}" font-family="Georgia,serif" font-size="18" fill="#4a2c14">${api.endpoints.length} pratos-endpoints</text>`,
    );
  });
  linhas.push(
    `<text x="${W / 2}" y="${H - 52}" font-family="Georgia,serif" font-size="16" fill="#7a5a33" text-anchor="middle">total: ${r.totalEndpoints} endpoints · versões ${Object.entries(r.porVersao).sort().map(([v, n]) => `${v}=${n}`).join(" · ")} · depreciados: ${r.depreciados.length}</text>`,
    "</svg>",
  );
  return linhas.join("\n") + "\n";
}
