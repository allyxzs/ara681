import { catalogoDemo } from "./demo.ts";

// UI: cardápio de restaurante encadernado — capa de couro marrom com
// cantoneiras douradas, páginas de papel creme serifadas, cada
// endpoint é um prato com o método no lugar do preço.
export function paginaHtml(): string {
  const c = catalogoDemo();
  const secoes = c.apis.map((api) => {
    const pratos = api.endpoints.map((ep) => `
      <article class="prato${ep.depreciado ? " fora" : ""}">
        <div class="linha-prato">
          <h4>${ep.caminho}</h4><span class="pontos"></span>
          <span class="preco">${ep.metodo}</span>
        </div>
        <p>${ep.resumo} · ${ep.versao} · autenticação: ${ep.autenticacao}${ep.depreciado ? " · <strong>fora do cardápio (depreciado)</strong>" : ""}</p>
        <p class="ingredientes">${ep.parametros.length
          ? "Ingredientes: " + ep.parametros.map((p) => `${p.nome} (${p.tipo}${p.obrigatorio ? "*" : ""})`).join(", ")
          : "Sem parâmetros."}</p>
        <button type="button" class="provar" data-api="${api.nome}" data-metodo="${ep.metodo}" data-caminho="${ep.caminho}">Provar (teste simulado)</button>
      </article>`).join("");
    return `<section class="secao"><h3>— ${api.nome} <small>${api.versao}</small> —</h3>
      <p class="desc">${api.descricao}</p>${pratos}</section>`;
  }).join("");
  return `<!DOCTYPE html>
<html lang="pt-BR"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>ARA 681 · Catálogo de APIs</title>
<style>
 body{margin:0;background:#2e1a0e;font-family:Georgia,'Times New Roman',serif;color:#4a2c14}
 .capa{max-width:880px;margin:26px auto;background:linear-gradient(160deg,#5d3a1a,#4a2c14 55%,#3a2110);
  border-radius:18px;padding:14px;box-shadow:0 18px 50px #000a}
 .pagina{background:#f7efdb;border-radius:10px;padding:34px 44px;
  box-shadow:inset 0 0 60px #d9c49188}
 h1{text-align:center;margin:0;font-size:34px;letter-spacing:1px}
 .slogan{text-align:center;font-style:italic;color:#7a5a33;margin:6px 0 4px}
 .filete{text-align:center;color:#c9a35c;letter-spacing:6px;margin:10px 0}
 .busca{display:flex;gap:10px;justify-content:center;margin:14px 0 6px;flex-wrap:wrap}
 input,select{font-family:inherit;font-size:16px;padding:8px 12px;border:1px solid #c9a35c;
  border-radius:8px;background:#fffaf0;color:#4a2c14}
 .secao h3{text-align:center;font-size:24px;margin:28px 0 2px}
 .secao .desc{text-align:center;font-style:italic;color:#7a5a33;margin:0 0 10px}
 .prato{padding:10px 4px;border-bottom:1px dotted #c9a35c}
 .linha-prato{display:flex;align-items:baseline;gap:8px}
 .linha-prato h4{margin:0;font-size:19px;font-family:ui-monospace,monospace}
 .pontos{flex:1;border-bottom:2px dotted #b98d4f;transform:translateY(-4px)}
 .preco{font-weight:bold;color:#8a5a2b}
 .prato p{margin:4px 0;color:#5d4020}
 .ingredientes{font-size:14px;font-style:italic;color:#7a5a33}
 .fora{opacity:.55} .fora h4{text-decoration:line-through}
 button{font-family:inherit;background:#8a5a2b;color:#f7efdb;border:0;border-radius:8px;
  padding:7px 14px;cursor:pointer} button:hover{background:#a06a33}
 pre{background:#fffaf0;border:1px solid #c9a35c;border-radius:10px;padding:14px;
  white-space:pre-wrap;font-size:13.5px}
 .rodape{text-align:center;color:#7a5a33;font-style:italic;margin-top:26px}
</style></head><body>
<div class="capa"><div class="pagina">
 <h1>ARA 681 · Catálogo de APIs</h1>
 <p class="slogan">APIs descobertas, documentadas e testáveis — servidas à mesa, sem sair da sua máquina.</p>
 <div class="filete">✦ ✦ ✦</div>
 <div class="busca">
  <input id="termo" type="search" placeholder="Buscar no cardápio… (ex.: pedidos)" aria-label="Buscar endpoints">
  <select id="metodo" aria-label="Método"><option value="">todos os métodos</option>
   <option>GET</option><option>POST</option><option>PUT</option><option>PATCH</option><option>DELETE</option></select>
  <button id="btn-buscar" type="button">Buscar</button>
 </div>
 <pre id="saida" aria-live="polite">Escolha um prato-endpoint e clique em “Provar”, ou busque acima. O teste é simulado, offline.</pre>
 ${secoes}
 <p class="rodape">Casa local em 127.0.0.1:6810 · * ingrediente obrigatório · preços = métodos HTTP</p>
</div></div>
<script>
const saida=document.getElementById('saida');
document.getElementById('btn-buscar').addEventListener('click',async()=>{
  const r=await fetch('/api/buscar',{method:'POST',headers:{'Content-Type':'application/json'},
    body:JSON.stringify({termo:document.getElementById('termo').value,
      metodo:document.getElementById('metodo').value||undefined})});
  const j=await r.json();
  saida.textContent=r.ok? j.resultados.map(x=>x.metodo+' '+x.caminho+' — '+x.api+' '+x.versao+' · '+x.resumo).join('\\n')||'Nada no cardápio com esse nome.'
    : 'Erro: '+(j.erro||r.status);
});
document.querySelectorAll('.provar').forEach(b=>b.addEventListener('click',async()=>{
  const r=await fetch('/api/testar',{method:'POST',headers:{'Content-Type':'application/json'},
    body:JSON.stringify({api:b.dataset.api,metodo:b.dataset.metodo,caminho:b.dataset.caminho,parametros:{}})});
  const j=await r.json();
  saida.textContent=JSON.stringify(j,null,2);
}));
</script></body></html>`;
}
