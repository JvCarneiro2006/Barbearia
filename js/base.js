/* Ferramentas usadas pelo site e pelo painel: modelos de HTML, datas, dinheiro, avisos e janelas. */
const C = window.CONFIG, S = { cat: null, eu: null, ag: { unidade: "", servicos: [], barbeiro: "", dia: "", hora: "", obs: "" } };
const $ = (s, el) => (el || document).querySelector(s), $$ = (s, el) => [...(el || document).querySelectorAll(s)];

/* h`…` protege contra código malicioso: tudo que entra por ${} vira texto, exceto outro h`…` ou cru(…) */
class Html { constructor(s) { this.s = s; } toString() { return this.s; } }
const cru = s => new Html(s);
const parte = v => v == null || v === false ? "" : v instanceof Html ? v.s : Array.isArray(v) ? v.map(parte).join("") : String(v).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const h = (t, ...v) => new Html(t.reduce((a, s, i) => a + parte(v[i - 1]) + s));
const urlSegura = u => /^(https?:\/\/|data:image\/(jpeg|png|webp);base64,|[\w./-]+$)/i.test(u || "") ? u : "";

const FUSO = "America/Sao_Paulo", DIAS = ["Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"];
const intl = o => new Intl.DateTimeFormat("pt-BR", { timeZone: FUSO, ...o });
const T = {
  dia: d => new Intl.DateTimeFormat("en-CA", { timeZone: FUSO }).format(d ? new Date(d) : new Date()),
  hora: d => intl({ hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(d ? new Date(d) : new Date()),
  inst: (dia, hm) => new Date(`${dia}T${hm}:00-03:00`),
  soma: (dia, n) => new Date(Date.parse(dia + "T12:00:00Z") + n * 864e5).toISOString().slice(0, 10),
  dow: dia => new Date(dia + "T12:00:00Z").getUTCDay(),
  min: hm => +hm.slice(0, 2) * 60 + +hm.slice(3), hm: m => String(m / 60 | 0).padStart(2, "0") + ":" + String(m % 60).padStart(2, "0"),
  longo: dia => intl({ weekday: "long", day: "numeric", month: "long" }).format(new Date(dia + "T12:00:00Z")),
  curto: dia => intl({ day: "2-digit", month: "2-digit" }).format(new Date(dia + "T12:00:00Z")),
  data: dia => dia ? dia.split("-").reverse().join("/") : "",
  rel: dia => { const n = Math.round((Date.parse(dia) - Date.parse(T.dia())) / 864e5); return n === 0 ? "Hoje" : n === 1 ? "Amanhã" : n === -1 ? "Ontem" : ""; }
};
const maiusc = s => s.charAt(0).toUpperCase() + s.slice(1);
const reais = c => (c / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL", minimumFractionDigits: c % 100 ? 2 : 0 });
const tempo = m => m < 60 ? m + " min" : (m / 60 | 0) + "h" + (m % 60 ? String(m % 60).padStart(2, "0") : "");
const fone = f => { const d = String(f || "").replace(/\D/g, "").replace(/^55(?=\d{10,11}$)/, ""); return d.length === 11 ? `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}` : d.length === 10 ? `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}` : f || ""; };
const linkZap = (n, texto) => { let d = String(n || "").replace(/\D/g, ""); if (d.length <= 11) d = "55" + d; return `https://wa.me/${d}?text=${encodeURIComponent(texto || "")}`; };
const enderecoCompleto = u => `${u.endereco}, ${u.bairro}, ${u.cidade}`;
const rota = u => "https://www.google.com/maps/dir/?api=1&destination=" + encodeURIComponent(enderecoCompleto(u));
const achar = (tipo, id) => ((S.gestao || {})[tipo] || []).concat(S.cat[tipo]).find(x => x.id === id) || { nome: "", retrato: {}, endereco: "", bairro: "", cidade: "", horarios: {} };
const retrato = b => urlSegura(b.foto_url) ? h`<img class="rosto" src="${b.foto_url}" alt="">` : cru(Ilustra.rosto(b.retrato));
const nomesServicos = a => a.servicos.map(s => s.nome).join(" + ");
const ZAP = cru('<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M3 21l1.6-4.8A9 9 0 1 1 8 19.6L3 21z"/><path d="M8.6 8.3c.2 3.6 3.4 6.8 7 7.1l.9-1.9-2.2-1.2-1 .9c-1-.5-1.9-1.4-2.4-2.4l.9-1-1.2-2.2-2 .7z" fill="currentColor" stroke="none"/></svg>');
const STATUS = { confirmado: "Confirmado", concluido: "Concluído", faltou: "Faltou", cancelado: "Cancelado" };
const etiqueta = s => h`<span class="etiqueta ${s}">${STATUS[s]}</span>`;

/* Horários de um dia: cada um traz os barbeiros livres; lista vazia = ocupado */
function grade(unidade, dia, barbeiros, duracao, ocupados) {
  const faixa = unidade.horarios[T.dow(dia)], saida = []; if (!faixa) return saida;
  for (let m = T.min(faixa[0]); m + duracao <= T.min(faixa[1]); m += 30) {
    const i = T.inst(dia, T.hm(m)), f = new Date(+i + duracao * 6e4);
    saida.push({ hora: T.hm(m), livres: i <= new Date() ? [] : barbeiros.filter(b => !ocupados.some(o => o.barbeiro_id === b.id && new Date(o.inicio) < f && new Date(o.fim) > i)) });
  }
  return saida;
}
const aberta = u => { const f = u.horarios[T.dow(T.dia())], n = T.min(T.hora()); if (f && n >= T.min(f[0]) && n < T.min(f[1])) return { sim: true, txt: `Aberta até ${f[1]}` };
  if (f && n < T.min(f[0])) return { txt: `Abre hoje às ${f[0]}` };
  for (let k = 1; k < 8; k++) { const d = T.soma(T.dia(), k), g = u.horarios[T.dow(d)]; if (g) return { txt: `Fechada agora. Abre ${k === 1 ? "amanhã" : DIAS[T.dow(d)].toLowerCase()} às ${g[0]}` }; } return { txt: "Fechada" }; };

let relogioAviso;
function avisar(t, ruim) { const a = $("#aviso"); a.textContent = t; a.className = "ver" + (ruim ? " ruim" : ""); clearTimeout(relogioAviso); relogioAviso = setTimeout(() => a.className = "", ruim ? 6000 : 3500); }
function janela(titulo, corpo) { const j = $("#janela"); j.innerHTML = h`<div class="janela-topo"><h2 id="janela-titulo">${titulo}</h2><button class="fechar" data-acao="fechar" aria-label="Fechar"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/></svg></button></div><div class="janela-corpo">${corpo}</div>`; if (!j.open) j.showModal(); return j; }
const fecharJanela = () => $("#janela").open && $("#janela").close();
const pintar = (html, el) => { el = el || $("#conteudo"); const k = document.activeElement && document.activeElement.dataset.k; el.innerHTML = html; if (k) { const n = $$("[data-k]", el).find(x => x.dataset.k === k); n && n.focus({ preventScroll: true }); } };

/* Telas, ações de clique e formulários se registram aqui */
const TELAS = {}, ACOES = {}, FORMS = {}, MUDOU = {};
const ir = r => { if (location.hash === "#" + r) abrir(); else location.hash = r; };
const campo = (rot, nome, o) => { o = o || {}; return h`<div class="campo ${o.classe}"><label for="c-${nome}">${rot}</label>${o.opcoes ? h`<select id="c-${nome}" name="${nome}" data-mudou="${o.mudou}">${o.opcoes.map(([v, t]) => h`<option value="${v}" ${v === o.valor ? "selected" : ""}>${t}</option>`)}</select>`
  : h`<input id="c-${nome}" name="${nome}" type="${o.tipo || "text"}" value="${o.valor}" ${o.livre ? "" : "required"} ${o.min != null ? cru(`min="${parte(o.min)}"`) : ""} ${o.max ? cru(`max="${parte(o.max)}"`) : ""} ${o.tam ? cru(`minlength="${o.tam}"`) : ""} autocomplete="${o.auto || "off"}" data-mudou="${o.mudou}">`}${o.dica ? h`<small>${o.dica}</small>` : ""}</div>`; };
