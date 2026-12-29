/* Liga tudo: tema, rotas, cliques e formulários */
let API; const rotaAtual = () => location.hash.slice(1) || "inicio";
const SECOES = ["servicos", "equipe", "unidades"], LOGADO = ["agendar", "meus-horarios", "minha-conta"];
async function abrir() {
  let r = rotaAtual(), sec = ""; if (SECOES.includes(r)) { sec = r; r = "inicio"; }
  if (API.trocandoSenha) r = "nova-senha"; if (!TELAS[r] && !r.startsWith("painel")) r = "inicio";
  if (r.startsWith("painel")) { if (!S.eu) { S.depois = ""; return location.replace("#entrar"); } if (S.eu.papel === "cliente") return location.replace("#meus-horarios"); }
  if (LOGADO.includes(r) && !S.eu) { S.depois = r; return location.replace("#entrar"); }
  if (r === "entrar" && S.eu) return location.replace(S.eu.papel === "cliente" ? "#meus-horarios" : "#painel");
  if (!["entrar", "criar-conta", "esqueci"].includes(r)) S.depois = "";
  fecharJanela(); moldura(r); const el = $("#conteudo"); const igual = el.dataset.rota === r; el.dataset.rota = r;
  try { if (r.startsWith("painel")) await abrirPainel(r); else if (!(sec && igual)) await TELAS[r](); }
  catch (e) { pintar(h`<div class="larg pagina"><div class="vazio"><p>${e.message}</p><button class="botao" data-acao="tentar">Tentar de novo</button></div></div>`); }
  if (sec) $("#" + sec).scrollIntoView(); else if (!igual) { scrollTo(0, 0); el.focus({ preventScroll: true }); }
}
ACOES.tentar = () => abrir();
document.addEventListener("click", async e => { const b = e.target.closest("[data-acao]"); if (!b) { if (e.target.closest("#nav a")) $("#nav").classList.remove("aberto"); if (e.target.id === "janela") fecharJanela(); return; }
  const f = ACOES[b.dataset.acao]; if (!f || b.dataset.ocupado) return; b.dataset.ocupado = 1; try { await f(b, e); } catch (x) { avisar(x.message, true); } finally { delete b.dataset.ocupado; } });
document.addEventListener("submit", async e => { const f = e.target, n = f.dataset.form; if (!n) return; e.preventDefault(); const b = $("button:not([type=button])", f); b.disabled = true;
  try { await FORMS[n](Object.fromEntries(new FormData(f)), f); } catch (x) { avisar(x.message, true); } finally { b.disabled = false; } });
document.addEventListener("change", e => { const m = e.target.dataset.mudou; if (m && MUDOU[m]) Promise.resolve(MUDOU[m](e.target)).catch(x => avisar(x.message, true)); });
document.addEventListener("input", e => { if (e.target.id === "obs") S.ag.obs = e.target.value; const m = e.target.dataset.digitou; if (m) MUDOU[m](e.target); });
document.addEventListener("securitypolicyviolation", e => { if (/google/.test(e.blockedURI) && !window.PREVIA) { window.PREVIA = true; const u = $("#bloco-unidade"); if (u) pintar(blocoUnidade(), u); } });
addEventListener("hashchange", () => { if (rotaAtual() !== "conteudo") abrir(); });

(async function () {
  const raiz = document.documentElement.style, nomes = { principal: "principal", sobrePrincipal: "sobre", apoio: "apoio", fundo: "fundo", fundoSuave: "suave", texto: "texto", destaque: "destaque" };
  for (const k in nomes) raiz.setProperty("--" + nomes[k], C.cores[k]); raiz.setProperty("--f-titulo", `"${C.fontes.titulo}"`); raiz.setProperty("--peso-titulo", C.fontes.pesoTitulo || 400); raiz.setProperty("--peso-logo", C.fontes.pesoLogo || C.fontes.pesoTitulo || 400); raiz.setProperty("--f-texto", `"${C.fontes.texto}"`);
  // Escolhe sozinho a cor de texto legível para qualquer paleta
  const luz = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16) / 255).map(v => v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4).reduce((a, v, i) => a + v * [.2126, .7152, .0722][i], 0);
  const contraste = (a, b) => { const x = luz(a), y = luz(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); }, k = C.cores;
  raiz.setProperty("--sobre-apoio", contraste(k.texto, k.apoio) >= contraste(k.fundo, k.apoio) ? k.texto : k.fundo);
  raiz.setProperty("--principal-txt", contraste(k.principal, k.fundo) >= 4.5 ? k.principal : k.texto);
  document.title = `${C.nome} ${C.descricao}`;
  const ic = document.createElement("link"); ic.rel = "icon"; ic.href = C.logo || "data:image/svg+xml," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-30 -20 160 170"><rect x="-30" y="-20" width="160" height="170" rx="34" fill="${C.cores.principal}"/><g fill="#fff">${Ilustra.MARCA}</g></svg>`); document.head.append(ic);
  try { const r = JSON.parse(sessionStorage.getItem("rascunho")); if (r) Object.assign(S.ag, r); } catch (e) {}
  try { API = C.supabase.url ? await criarDadosSupabase(C.supabase) : criarDadosDemo(); S.cat = await API.rpc("catalogo"); if (API.logado) S.eu = await API.rpc("meu_perfil"); await abrir(); }
  catch (e) { pintar(h`<div class="larg pagina"><div class="vazio"><p>${e.message}</p><button class="botao" onclick="location.reload()">Tentar de novo</button></div></div>`); }
})();
