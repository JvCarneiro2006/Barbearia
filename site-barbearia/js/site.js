/* Site público, login, agendamento e área do cliente */
const VISUAL = { cabelo: "topete", barba: "barbixa" };
let unidadeVista = "", acessoDemo = "";

function logo() { return C.logo ? h`<img src="${C.logo}" alt="${C.nome}">` : h`${cru(Ilustra.marca())}<span>${C.nome}</span>`; }
function moldura(rota) {
  const equipe = S.eu && S.eu.papel !== "cliente", painel = equipe && rota.startsWith("painel");
  $("#topo").className = painel ? "compacto" : "";
  $("#topo").innerHTML = h`<div class="larg barra"><a class="logo" href="#inicio" aria-label="${C.nome}, página inicial">${logo()}</a>
    <button class="menu" data-acao="menu" aria-expanded="false" aria-controls="nav">Menu</button>
    <nav id="nav" aria-label="Principal">${painel ? h`<a href="#inicio">Ver o site</a>` : h`<a href="#servicos">Serviços</a><a href="#equipe">Barbeiros</a><a href="#unidades">Unidades</a>`}
      ${S.eu ? h`${!equipe ? h`<a href="#meus-horarios">Meus horários</a><a href="#minha-conta">${S.eu.nome.split(" ")[0]}</a>` : !painel ? h`<a href="#painel">Painel</a>` : ""}<button class="liso" data-acao="sair">Sair</button>` : h`<a href="#entrar">Entrar</a>`}
      ${painel ? "" : h`<a class="botao claro" href="#agendar">Agendar horário</a>`}</nav></div>`;
  $("#rodape").innerHTML = painel ? "" : h`<div class="larg rod"><div><div class="logo">${logo()}</div><p>${C.descricao} desde ${C.desde}.</p></div>
    <div><h3>Unidades</h3>${(l => S.cat.unidades.length > 1 ? h`<details><summary>Ver as ${S.cat.unidades.length} unidades</summary><div class="rod-unidades">${l}</div></details>` : l)(S.cat.unidades.map(u => h`<p><b>${u.nome}</b><br>${u.endereco}<br>${u.telefone}</p>`))}</div>
    <div><h3>Atalhos</h3><p><a href="#agendar">Agendar horário</a><br><a href="#meus-horarios">Meus horários</a><br><a href="#servicos">Serviços e preços</a><br><a href="#entrar">Entrar</a></p>
    ${Object.entries(C.redes).filter(x => urlSegura(x[1])).map(([n, u]) => h`<p><a href="${u}" target="_blank" rel="noopener">${maiusc(n)}</a></p>`)}</div></div>
    ${API.modo === "demo" ? h`<p class="larg demo">Site de demonstração: barbearia, equipe, telefones e agenda são fictícios. <button class="liso" data-acao="reiniciar">Recomeçar os dados de exemplo</button></p>` : ""}`;
  $("#zap").innerHTML = painel || !S.cat.unidades.length ? "" : S.cat.unidades.length === 1 ? h`<a class="zap" href="${linkZap(S.cat.unidades[0].whatsapp, C.mensagemWhatsapp)}" target="_blank" rel="noopener">${ZAP}<span>WhatsApp</span></a>` : h`<button class="zap" data-acao="zap">${ZAP}<span>WhatsApp</span></button>`;
  $("#zap").className = rota === "agendar" ? "discreto" : "";
}
ACOES.menu = b => { const a = $("#nav").classList.toggle("aberto"); b.setAttribute("aria-expanded", a); };
ACOES.zap = () => janela("Com qual unidade quer falar?", h`<div class="lista-zap">${S.cat.unidades.map(u => h`<a class="linha-zap" href="${linkZap(u.whatsapp, C.mensagemWhatsapp)}" target="_blank" rel="noopener">${ZAP}<span><b>${u.nome}</b><small>${aberta(u).txt}</small></span></a>`)}</div>`);
ACOES.fechar = fecharJanela;
ACOES.sair = async () => { await API.sair(); S.eu = null; S.gestao = null; avisar("Você saiu da sua conta."); ir("inicio"); };
ACOES.reiniciar = () => { API.reiniciar(); location.hash = "inicio"; location.reload(); };

/* ───── Página inicial ───── */
const passo = (tipo, rot, lista) => h`<div class="passo"><span>${rot}</span><button data-acao="espelho" data-t="${tipo}" data-n="-1" data-k="e${tipo}-" aria-label="${rot} anterior"><i class="seta esq"></i></button><b id="v-${tipo}" aria-live="polite">${lista[VISUAL[tipo]]}</b><button data-acao="espelho" data-t="${tipo}" data-n="1" data-k="e${tipo}+" aria-label="Próximo ${rot.toLowerCase()}"><i class="seta"></i></button></div>`;
const rostoEspelho = () => ({ pele: "morena", cor: "preto", ...VISUAL });
ACOES.espelho = b => { const t = b.dataset.t, k = Object.keys(t === "cabelo" ? Ilustra.CABELOS : Ilustra.BARBAS); VISUAL[t] = k[(k.indexOf(VISUAL[t]) + +b.dataset.n + k.length) % k.length];
  $("#rosto-espelho").innerHTML = Ilustra.miolo(rostoEspelho()); $("#v-" + t).textContent = (t === "cabelo" ? Ilustra.CABELOS : Ilustra.BARBAS)[VISUAL[t]]; };
ACOES.usarVisual = () => { S.ag.obs = `Quero parecido com o espelho do site: cabelo ${Ilustra.CABELOS[VISUAL.cabelo].toLowerCase()}, barba ${Ilustra.BARBAS[VISUAL.barba].toLowerCase()}.`; ir("agendar"); };

const MAX_BOTOES = 5; // acima disso, os botões das unidades viram uma lista com busca
function blocoUnidade() {
  const u = S.cat.unidades.find(x => x.id === unidadeVista) || S.cat.unidades[0]; if (!u) return "";
  const a = aberta(u), hoje = T.dow(T.dia());
  return h`<div class="abas" role="group" aria-label="Escolha a unidade">${S.cat.unidades.length > MAX_BOTOES ? h`<button class="trocar" data-acao="listaUnidades" data-k="trocar-unidade" aria-haspopup="dialog" aria-label="Unidade ${u.nome}, trocar unidade"><span>Unidade ${u.nome}</span><i class="seta"></i></button>` : S.cat.unidades.map(x => h`<button data-acao="verUnidade" data-id="${x.id}" data-k="u${x.id}" aria-pressed="${x.id === u.id}">${x.nome}</button>`)}</div>
  <div class="unidade"><div class="mapa">${window.PREVIA ? h`${cru(Ilustra.mapa(parte(u.endereco.split(",")[0])))}<small>Mapa ilustrativo. No site publicado entra o Google Maps.</small>` : h`<iframe title="Mapa da unidade ${u.nome}" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="https://www.google.com/maps?q=${encodeURIComponent(enderecoCompleto(u))}&output=embed"></iframe>`}</div>
    <div class="ficha"><p class="estado ${a.sim ? "sim" : ""}">${a.txt}</p><h3>${u.endereco}</h3><p>${u.bairro}, ${u.cidade}<br>${u.referencia}<br>${u.telefone}</p>
      <table class="horas"><caption class="oculto">Horário de funcionamento</caption>${[1, 2, 3, 4, 5, 6, 0].map(d => h`<tr class="${d === hoje ? "hoje" : ""}"><th scope="row">${DIAS[d]}</th><td>${u.horarios[d] ? u.horarios[d].join(" às ") : "Fechada"}</td></tr>`)}</table>
      <div class="acoes"><button class="botao" data-acao="agendarEm" data-id="${u.id}">Agendar nesta unidade</button><a class="botao vazado" href="${rota(u)}" target="_blank" rel="noopener">Traçar rota no Google Maps</a><a class="botao vazado" href="${linkZap(u.whatsapp, C.mensagemWhatsapp)}" target="_blank" rel="noopener">${ZAP}Chamar no WhatsApp</a></div></div></div>`;
}
ACOES.listaUnidades = () => { janela("Escolha a unidade", h`<input type="search" placeholder="Buscar por nome, rua ou bairro" aria-label="Buscar unidade" data-digitou="buscaUnidade" autofocus><div class="lista-unidades" id="lista-unidades"></div>`); MUDOU.buscaUnidade({ value: "" }); };
MUDOU.buscaUnidade = i => { const s = x => String(x || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, ""), q = s(i.value).trim().split(/\s+/), atual = (S.cat.unidades.find(x => x.id === unidadeVista) || S.cat.unidades[0]).id;
  const l = S.cat.unidades.filter(u => { const t = s([u.nome, u.endereco, u.bairro, u.cidade, u.referencia].join(" ")); return q.every(p => t.includes(p)); });
  $("#lista-unidades").innerHTML = l.length ? h`${l.map(u => h`<button class="linha-zap" data-acao="verUnidade" data-id="${u.id}" ${u.id === atual ? cru('aria-current="true"') : ""}><span><b>${u.nome}</b><small>${u.endereco}, ${u.bairro}</small></span>${u.id === atual ? h`<span class="etiqueta">Selecionada</span>` : ""}</button>`)}` : h`<p class="nota" role="status">Nenhuma unidade encontrada.</p>`; };
ACOES.verUnidade = b => { fecharJanela(); unidadeVista = b.dataset.id; pintar(blocoUnidade(), $("#bloco-unidade")); };
ACOES.agendarEm = b => { Object.assign(S.ag, { unidade: b.dataset.id, barbeiro: "", hora: "" }); ir("agendar"); };
ACOES.agendarCom = b => { const f = achar("barbeiros", b.dataset.id); Object.assign(S.ag, { unidade: f.unidade_id, barbeiro: f.id, hora: "" }); ir("agendar"); };

TELAS.inicio = () => { const cats = [...new Set(S.cat.servicos.map(s => s.categoria))];
  pintar(h`<section class="hero"><div class="larg"><div class="hero-txt"><h1>${C.textos.titulo}</h1><p>${C.textos.subtitulo}</p><div class="acoes"><a class="botao claro grande" href="#agendar">Agendar horário</a><a class="botao vazado sobre grande" href="#unidades">Ver unidades</a></div></div>
    <div class="hero-img"><div class="espelho">${cru(Ilustra.espelho(rostoEspelho()))}</div><div class="provador"><p>Prove um visual no espelho</p>${passo("cabelo", "Cabelo", Ilustra.CABELOS)}${passo("barba", "Barba", Ilustra.BARBAS)}<button class="liso" data-acao="usarVisual">Agendar com este visual</button></div></div></div></section>
  <section class="listra" aria-hidden="true"></section>
  <section class="faixa" id="servicos"><div class="larg"><h2>Serviços e preços</h2><div class="tabela">${cats.map(c => h`<div><h3>${c}</h3><ul>${S.cat.servicos.filter(s => s.categoria === c).map(s => h`<li><div><b>${s.nome}</b><span class="preco">${reais(s.preco_centavos)}</span></div><small>${s.descricao}. ${tempo(s.duracao_min)}.</small></li>`)}</ul></div>`)}</div><p class="nota">Dá para juntar vários serviços no mesmo horário.</p></div></section>
  <section class="salao">${C.fotos.length ? h`<div class="fotos">${C.fotos.map(f => h`<img src="${f}" alt="Ambiente da ${C.nome}" loading="lazy">`)}</div>` : ""}<div class="larg salao-txt"><h2>${C.textos.salao}</h2><p>${C.textos.salaoTexto}</p></div>${C.fotos.length ? "" : cru(Ilustra.salao())}</section>
  <section class="faixa" id="equipe"><div class="larg"><h2>Quem vai cuidar de você</h2><div class="equipe">${S.cat.barbeiros.map(b => h`<button class="barbeiro" data-acao="agendarCom" data-id="${b.id}"><span class="arco">${retrato(b)}</span><b>${b.nome}</b><span>${b.bio}</span><small>${achar("unidades", b.unidade_id).nome}</small></button>`)}</div></div></section>
  <section class="faixa suave" id="unidades"><div class="larg"><h2>Nossas unidades</h2><div id="bloco-unidade">${blocoUnidade()}</div></div></section>
  <section class="faixa"><div class="larg duvidas"><h2>Antes de vir</h2><div>${C.duvidas.map(([p, r]) => h`<details><summary>${p}</summary><p>${r}</p></details>`)}</div></div></section>`); };

/* ───── Entrar e criar conta ───── */
const acesso = (titulo, texto, corpo) => pintar(h`<section class="acesso"><div class="acesso-img" aria-hidden="true">${cru(Ilustra.rosto({ pele: "media", cabelo: "lateral", cor: "castanho", barba: "bigode" }))}</div><div class="acesso-form"><h1>${titulo}</h1><p>${texto}</p>${corpo}</div></section>`);
TELAS.entrar = () => acesso("Entrar", S.depois === "agendar" ? "Entre na sua conta para escolher o horário." : "Clientes e equipe entram por aqui.", h`
  ${API.modo === "demo" ? h`<div class="contas"><p>Demonstração: entre com uma conta de exemplo</p><button data-acao="demo" data-c="cliente">Cliente</button><button data-acao="demo" data-c="barbeiro">Barbeiro</button><button data-acao="demo" data-c="dono">Dono</button></div>` : ""}
  <form data-form="entrar">${campo("E-mail", "email", { tipo: "email", auto: "username" })}${campo("Senha", "senha", { tipo: "password", auto: "current-password" })}<button class="botao grande">Entrar</button></form>
  <p>Primeira vez aqui? <a href="#criar-conta">Criar conta</a><br><a href="#esqueci">Esqueci minha senha</a></p>`);
TELAS["criar-conta"] = () => acesso("Criar conta", "Só pedimos o necessário para guardar seu horário e avisar se algo mudar.", h`
  ${API.modo === "demo" ? h`<p class="contas">Demonstração: use uma senha qualquer, que não seja uma sua de verdade.</p>` : ""}
  <form data-form="criar">${campo("Nome completo", "nome", { auto: "name", tam: 2 })}${campo("Celular com DDD", "telefone", { tipo: "tel", auto: "tel", tam: 10 })}${campo("E-mail", "email", { tipo: "email", auto: "email" })}${campo("Data de nascimento (opcional)", "nascimento", { tipo: "date", livre: true, max: T.dia(), auto: "bday" })}${campo("Senha", "senha", { tipo: "password", auto: "new-password", tam: 8, dica: "Pelo menos 8 caracteres" })}
  <p class="nota">Seus dados são usados pela ${C.nome} para marcar horários e falar com você.</p><button class="botao grande">Criar conta</button></form><p>Já tem conta? <a href="#entrar">Entrar</a></p>`);
TELAS.esqueci = () => acesso("Recuperar senha", API.modo === "demo" ? "Na demonstração nenhum e-mail é enviado. No site real, o cliente recebe um link." : "Enviamos um link para você criar uma senha nova.", h`<form data-form="recuperar">${campo("E-mail da conta", "email", { tipo: "email", auto: "email" })}<button class="botao grande">Enviar link</button></form><p><a href="#entrar">Voltar para entrar</a></p>`);
TELAS["nova-senha"] = () => acesso("Criar senha nova", "Escolha uma senha com pelo menos 8 caracteres.", h`<form data-form="novaSenha">${campo("Senha nova", "senha", { tipo: "password", auto: "new-password", tam: 8 })}<button class="botao grande">Salvar senha</button></form>`);
async function entrou() { S.eu = await API.rpc("meu_perfil"); const d = S.depois; S.depois = ""; ir(S.eu.papel !== "cliente" ? "painel" : d || "meus-horarios"); }
ACOES.demo = async b => { await API.entrar(API.contas[b.dataset.c], API.senhaDemo); await entrou(); };
FORMS.entrar = async d => { await API.entrar(d.email, d.senha); await entrou(); };
FORMS.criar = async d => { if (d.telefone.replace(/\D/g, "").length < 10) throw new Error("Informe um celular com DDD.");
  if (await API.cadastrar(d)) { await entrou(); avisar("Conta criada."); } else acesso("Confirme seu e-mail", `Enviamos um link para ${d.email}. Abra o e-mail, toque no link e volte para agendar.`, h`<p><a href="#entrar">Já confirmei, entrar</a></p>`); };
FORMS.recuperar = async d => { await API.recuperar(d.email); avisar(API.modo === "demo" ? "Demonstração: nenhum e-mail foi enviado." : "Se este e-mail tiver conta, o link chega em instantes."); };
FORMS.novaSenha = async d => { await API.novaSenha(d.senha); avisar("Senha salva."); await entrou(); };

/* ───── Agendamento ───── */
let ocupados = [], buscando = false, pedido = 0;
const escolhidos = () => S.cat.servicos.filter(s => S.ag.servicos.includes(s.id));
const total = () => escolhidos().reduce((a, s) => a + s.preco_centavos, 0), duracao = () => escolhidos().reduce((a, s) => a + s.duracao_min, 0);
const daUnidade = () => S.cat.barbeiros.filter(b => b.unidade_id === S.ag.unidade);
async function buscarHorarios() { const a = S.ag; if (!a.unidade || !a.dia) return; const n = ++pedido; buscando = true; telaAgendar();
  try { const r = await API.rpc("horarios_ocupados", { p_unidade: a.unidade, p_dia: a.dia }); if (n === pedido) ocupados = r; } catch (e) { avisar(e.message, true); } if (n === pedido) { buscando = false; if (rotaAtual() === "agendar") telaAgendar(); } }
TELAS.agendar = async () => { const a = S.ag; a.pronto = null;
  if (!S.cat.unidades.some(u => u.id === a.unidade)) a.unidade = S.cat.unidades.length === 1 ? S.cat.unidades[0].id : "";
  a.servicos = a.servicos.filter(id => S.cat.servicos.some(s => s.id === id)); if (a.barbeiro !== "qualquer" && !daUnidade().some(b => b.id === a.barbeiro)) a.barbeiro = ""; if (a.dia < T.dia()) a.dia = ""; a.hora = "";
  telaAgendar(); if (a.dia) await buscarHorarios(); };
function telaAgendar() {
  const a = S.ag, u = S.cat.unidades.find(x => x.id === a.unidade), ss = escolhidos(), f = a.barbeiro === "qualquer" ? null : daUnidade().find(b => b.id === a.barbeiro);
  try { sessionStorage.setItem("rascunho", JSON.stringify({ ...a, pronto: null })); } catch (e) {}
  const op = (tipo, id, on, dentro, cls) => h`<button class="opcao ${cls}" data-acao="escolher" data-t="${tipo}" data-id="${id}" data-k="${tipo}${id}" aria-pressed="${on}">${dentro}</button>`;
  const etapa = (n, t, liberada, falta, corpo) => h`<section class="etapa ${liberada ? "" : "fechada"}"><h2><span>${n}</span>${t}</h2>${liberada ? corpo : h`<p class="nota">${falta}</p>`}</section>`;
  const gr = u && ss.length && a.barbeiro && a.dia ? grade(u, a.dia, f ? [f] : daUnidade(), duracao(), ocupados) : [];
  const periodos = [["Manhã", 0, 720], ["Tarde", 720, 1080], ["Noite", 1080, 1440]].map(([n, i, j]) => [n, gr.filter(g => T.min(g.hora) >= i && T.min(g.hora) < j)]).filter(p => p[1].length);
  pintar(h`<div class="larg agendar"><div><h1>Agendar horário</h1>
    ${etapa(1, "Unidade", true, "", h`<div class="opcoes tres">${S.cat.unidades.map(x => op("unidade", x.id, x.id === a.unidade, h`<b>${x.nome}</b><span>${x.endereco}</span><small>${aberta(x).txt}</small>`))}</div>`)}
    ${etapa(2, "Serviços", !!u, "Escolha a unidade para ver os serviços.", h`<div class="opcoes duas">${S.cat.servicos.map(s => op("servico", s.id, a.servicos.includes(s.id), h`<b>${s.nome}</b><strong>${reais(s.preco_centavos)}</strong><small>${tempo(s.duracao_min)}</small>`, "serv"))}</div>`)}
    ${etapa(3, "Barbeiro", !!u && ss.length > 0, "Escolha pelo menos um serviço.", h`<div class="opcoes rostos">${op("barbeiro", "qualquer", a.barbeiro === "qualquer", h`<span class="arco todos">${cru(Ilustra.marca())}</span><b>Tanto faz</b><small>Quem estiver livre</small>`, "face")}${daUnidade().map(b => op("barbeiro", b.id, b.id === a.barbeiro, h`<span class="arco">${retrato(b)}</span><b>${b.nome.split(" ")[0]}</b><small>${b.bio}</small>`, "face"))}</div>`)}
    ${etapa(4, "Dia e horário", !!u && ss.length > 0 && !!a.barbeiro, "Escolha o barbeiro para ver a agenda.", u && h`<div class="dias" tabindex="0" aria-label="Dias disponíveis">${Array.from({ length: 21 }, (_, n) => { const d = T.soma(T.dia(), n), ab = u.horarios[T.dow(d)]; return h`<button data-acao="escolher" data-t="dia" data-id="${d}" data-k="d${d}" aria-pressed="${d === a.dia}" ${ab ? "" : "disabled"} aria-label="${T.longo(d)}${ab ? "" : ", fechada"}"><small>${n === 0 ? "Hoje" : DIAS[T.dow(d)].slice(0, 3)}</small><b>${+d.slice(8)}</b><small>${ab ? intl({ month: "short" }).format(new Date(d + "T12:00:00Z")).replace(".", "") : "Fechada"}</small></button>`; })}</div>
      ${!a.dia ? h`<p class="nota">Toque em um dia para ver os horários.</p>` : buscando ? h`<p class="nota">Buscando horários…</p>` : !gr.some(g => g.livres.length) ? h`<p class="nota">Nenhum horário livre em ${T.longo(a.dia)}. Tente outro dia${f ? " ou outro barbeiro" : ""}.</p>` : h`${periodos.map(([n, l]) => h`<h3>${n}</h3><div class="slots">${l.map(g => h`<button data-acao="escolher" data-t="hora" data-id="${g.hora}" data-k="h${g.hora}" aria-pressed="${a.hora === g.hora}" ${g.livres.length ? "" : "disabled"} ${g.livres.length ? "" : cru(`aria-label="${g.hora}, indisponível"`)}>${g.hora}</button>`)}</div>`)}<p class="nota">Horários riscados já estão ocupados.</p>`}`)}
  </div><aside class="resumo"><h2>Seu horário</h2><dl>${[["Unidade", u && u.nome], ["Serviços", ss.map(s => s.nome).join(", ")], ["Barbeiro", a.barbeiro === "qualquer" ? "Quem estiver livre" : f && f.nome], ["Quando", a.dia && maiusc(T.longo(a.dia)) + (a.hora ? `, ${a.hora}` : "")]].map(([k, v]) => h`<div><dt>${k}</dt><dd>${v || "A escolher"}</dd></div>`)}</dl>
    <p class="total"><span>${ss.length ? tempo(duracao()) : "Total"}</span><b>${reais(total())}</b></p><div class="campo"><label for="obs">Recado para o barbeiro (opcional)</label><textarea id="obs" data-k="obs" rows="2" maxlength="300">${a.obs}</textarea></div>
    <button class="botao claro grande" data-acao="confirmar" ${a.hora ? "" : "disabled"}>${a.hora ? "Confirmar horário" : "Complete as etapas"}</button><small>Pagamento na barbearia. Cancelamento pelo site até 2 horas antes.</small></aside></div>`);
}
ACOES.escolher = async b => { const a = S.ag, { t, id } = b.dataset;
  if (t === "servico") { a.servicos = a.servicos.includes(id) ? a.servicos.filter(x => x !== id) : a.servicos.concat(id); a.hora = ""; }
  else { a[t] = id; if (t === "unidade") Object.assign(a, { barbeiro: "", dia: "", hora: "" }); if (t === "barbeiro" || t === "dia") a.hora = ""; }
  const d = $(".dias"), x = d ? d.scrollLeft : 0; if (t === "dia") await buscarHorarios(); else telaAgendar(); if ($(".dias")) $(".dias").scrollLeft = x; };
ACOES.confirmar = async () => { const a = S.ag, u = achar("unidades", a.unidade); let f = a.barbeiro;
  if (f === "qualquer") { const g = grade(u, a.dia, daUnidade(), duracao(), ocupados).find(x => x.hora === a.hora), carga = b => ocupados.filter(o => o.barbeiro_id === b.id).length; f = g.livres.sort((x, y) => carga(x) - carga(y))[0].id; }
  try { const r = await API.rpc("agendar", { p_unidade: a.unidade, p_barbeiro: f, p_servicos: a.servicos, p_inicio: T.inst(a.dia, a.hora).toISOString(), p_observacao: a.obs });
    S.ag = { unidade: "", servicos: [], barbeiro: "", dia: "", hora: "", obs: "" }; try { sessionStorage.removeItem("rascunho"); } catch (e) {} confirmado(r);
  } catch (e) { avisar(e.message, true); a.hora = ""; await buscarHorarios(); } };
function linkAgenda(a, u) { const z = d => new Date(d).toISOString().replace(/[-:]|\.\d+/g, ""); return "https://calendar.google.com/calendar/render?action=TEMPLATE&text=" + encodeURIComponent(`${nomesServicos(a)} na ${C.nome}`) + `&dates=${z(a.inicio)}/${z(a.fim)}&location=` + encodeURIComponent(enderecoCompleto(u)); }
function confirmado(a) { const u = achar("unidades", a.unidade_id), b = achar("barbeiros", a.barbeiro_id);
  pintar(h`<section class="feito"><div class="larg"><span class="arco">${retrato(b)}</span><div><h1>Horário marcado</h1><p class="quando">${maiusc(T.longo(T.dia(a.inicio)))}, às ${T.hora(a.inicio)}</p><p>${nomesServicos(a)} com ${b.nome}, na unidade ${u.nome}. ${u.endereco}, ${u.bairro}. Total de ${reais(a.total_centavos)}, pago na barbearia.</p>
    <div class="acoes"><a class="botao claro" href="#meus-horarios">Ver meus horários</a><a class="botao vazado sobre" href="${linkAgenda(a, u)}" target="_blank" rel="noopener">Salvar no Google Agenda</a><a class="botao vazado sobre" href="${rota(u)}" target="_blank" rel="noopener">Traçar rota</a></div></div></div></section>`); scrollTo(0, 0); $("#conteudo").focus({ preventScroll: true }); }

/* ───── Área do cliente ───── */
TELAS["meus-horarios"] = async () => { const l = await API.rpc("meus_agendamentos"), ag = l.filter(a => a.status === "confirmado" && new Date(a.fim) > new Date()).reverse(), an = l.filter(a => !ag.includes(a));
  pintar(h`<div class="larg pagina"><div class="titulo"><h1>Meus horários</h1><a class="botao" href="#agendar">Agendar horário</a></div>
    ${ag.length ? ag.map(a => { const u = achar("unidades", a.unidade_id), b = achar("barbeiros", a.barbeiro_id), d = T.dia(a.inicio); return h`<article class="proximo"><span class="arco">${retrato(b)}</span><div><p class="quando">${T.rel(d) || maiusc(T.longo(d))}, às ${T.hora(a.inicio)}</p><p><b>${nomesServicos(a)}</b> com ${b.nome}. ${tempo((new Date(a.fim) - new Date(a.inicio)) / 6e4)}, ${reais(a.total_centavos)}.</p><p>Unidade ${u.nome}: ${u.endereco}, ${u.bairro}</p>${a.observacao ? h`<p>Recado: ${a.observacao}</p>` : ""}
      <div class="acoes"><a class="botao claro" href="${rota(u)}" target="_blank" rel="noopener">Traçar rota</a><a class="botao vazado sobre" href="${linkZap(u.whatsapp, `Olá! Tenho horário ${T.curto(d)} às ${T.hora(a.inicio)} com ${b.nome}.`)}" target="_blank" rel="noopener">${ZAP}Falar com a unidade</a><button class="botao vazado sobre" data-acao="pedirCancelar" data-id="${a.id}" data-txt="${maiusc(T.longo(d))}, às ${T.hora(a.inicio)}, com ${b.nome}">Cancelar</button></div></div></article>`; }) : h`<div class="vazio"><p>Você não tem horário marcado.</p><a href="#agendar">Escolher um horário</a></div>`}
    ${an.length ? h`<h2>Anteriores</h2><ul class="anteriores">${an.map(a => { const b = achar("barbeiros", a.barbeiro_id); return h`<li><b>${T.data(T.dia(a.inicio))}</b><span>${nomesServicos(a)} com ${b.nome || "barbeiro da casa"}</span>${etiqueta(a.status)}<button class="liso" data-acao="repetir" data-u="${a.unidade_id}" data-b="${a.barbeiro_id}" data-s="${a.servicos.map(s => s.id).join()}">Marcar de novo</button></li>`; })}</ul>` : ""}</div>`); };
ACOES.repetir = b => { S.ag = { unidade: b.dataset.u, barbeiro: b.dataset.b, servicos: b.dataset.s.split(","), dia: "", hora: "", obs: "" }; ir("agendar"); };
ACOES.pedirCancelar = b => janela("Cancelar este horário?", h`<p>${b.dataset.txt}. O horário volta a ficar livre para outras pessoas.</p><div class="acoes"><button class="botao" data-acao="cancelar" data-id="${b.dataset.id}">Cancelar horário</button><button class="botao vazado" data-acao="fechar">Manter</button></div>`);
ACOES.cancelar = async b => { await API.rpc("cancelar_agendamento", { p_id: b.dataset.id }); fecharJanela(); avisar("Horário cancelado."); abrir(); };
TELAS["minha-conta"] = () => { const e = S.eu; pintar(h`<div class="larg pagina estreita"><h1>Minha conta</h1><form data-form="conta">${campo("Nome completo", "nome", { valor: e.nome, auto: "name" })}${campo("Celular com DDD", "telefone", { valor: fone(e.telefone), tipo: "tel", auto: "tel" })}${campo("Data de nascimento (opcional)", "nascimento", { valor: e.nascimento, tipo: "date", livre: true, max: T.dia() })}<p class="nota">E-mail de acesso: ${e.email}</p><button class="botao">Salvar</button></form></div>`); };
FORMS.conta = async d => { await API.rpc("salvar_perfil", { p_nome: d.nome, p_telefone: d.telefone, p_nascimento: d.nascimento || null }); S.eu = await API.rpc("meu_perfil"); moldura("minha-conta"); avisar("Dados salvos."); };
