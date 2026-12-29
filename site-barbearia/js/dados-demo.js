/* Modo demonstração: imita o banco no navegador, com as mesmas funções e regras do SQL.
   Serve para mostrar o site a um cliente antes de criar o banco dele. */
(function () {
  const CHAVE = "barbearia-demo-2", C = window.CONFIG, HORA = 36e5, DIA = 864e5;
  const copia = x => JSON.parse(JSON.stringify(x)), id = () => "x" + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  const dig = s => String(s || "").replace(/\D/g, ""), erro = m => { throw new Error(m); };
  const dia = d => new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo" }).format(d);
  const inst = (d, h) => new Date(`${d}T${h}:00-03:00`), dow = d => new Date(d + "T12:00:00Z").getUTCDay();
  const soma = (d, n) => new Date(Date.parse(d + "T12:00:00Z") + n * DIA).toISOString().slice(0, 10);
  const min = h => +h.slice(0, 2) * 60 + +h.slice(3), hm = m => String(m / 60 | 0).padStart(2, "0") + ":" + String(m % 60).padStart(2, "0");
  const mistura = s => { let a = 5381; for (const c of "barba" + s) a = (a * 33 ^ c.charCodeAt(0)) >>> 0; return a.toString(36); };
  const dominio = "@" + C.nome.toLowerCase().normalize("NFD").replace(/[^a-z0-9]/g, "") + ".example";

  function semear() {
    let g = 7; const r = () => (g = (g * 16807) % 2147483647) / 2147483647, um = a => a[r() * a.length | 0];
    const b = { criado: Date.now(), unidades: copia(C.unidades), servicos: copia(C.servicos), barbeiros: copia(C.barbeiros), perfis: [], agendamentos: [], bloqueios: [], convites: [] };
    b.unidades.concat(b.servicos).forEach(x => x.ativo = true);
    b.barbeiros.forEach(x => { x.ativo = true; x.foto_url = x.foto_url || ""; x.perfil_id = null; });
    const pessoa = (nome, email, papel) => { const p = { id: id(), nome, email, telefone: "119" + String(1e7 + b.perfis.length * 7919).slice(-8).padStart(8, "0"), nascimento: `${1970 + (r() * 35 | 0)}-0${1 + (r() * 9 | 0)}-1${r() * 9 | 0}`, papel, criado_em: new Date(Date.now() - r() * 300 * DIA).toISOString(), senha: mistura("barbixas") }; b.perfis.push(p); return p; };
    const joao = pessoa("João Ribeiro", "cliente" + dominio, "cliente");
    b.barbeiros[0].perfil_id = pessoa(b.barbeiros[0].nome, "barbeiro" + dominio, "barbeiro").id;
    pessoa("Marina Prado", "dono" + dominio, "admin");
    const nomes = ["Rafael Couto","Lucas Amorim","Pedro Vilela","André Teles","Matheus Prates","Gustavo Reis","Thiago Bueno","Felipe Dantas","Henrique Lobo","Vinícius Paes","Otávio Serra","Marcelo Pinho","Eduardo Falcão","Renan Moura","Samuel Torres","Diego Franco","Leandro Maia","Fábio Queiroz","Júlio Arantes","Murilo Bastos","Daniel Peixoto","Hugo Tavares","Ícaro Nunes","Alan Vieira"];
    const sobrenomes = nomes.map(n => n.split(" ")[1]), todos = nomes.concat(...[5, 11, 17, 2, 8, 14, 20, 23, 1].map(k => nomes.map((n, i) => n.split(" ")[0] + " " + sobrenomes[(i + k) % nomes.length])));
    const gente = todos.map((n, i) => pessoa(n, `cliente${i + 2}${dominio}`, "cliente")).concat(joao);
    const combos = [["corte"],["corte"],["corte","barba"],["corte","barba"],["barbixa"],["corte","barbixa"],["barboterapia"],["corte-tesoura"],["corte","sobrancelha"],["barba"],["infantil"],["corte","hidratacao"]]
      .map(c => c.filter(s => b.servicos.some(x => x.id === s))).filter(c => c.length);
    if (!combos.length) combos.push([b.servicos[0].id]);
    const hoje = dia(new Date());
    for (let n = -62; n <= 9; n++) { const d = soma(hoje, n);
      for (const f of b.barbeiros) {
        const h = b.unidades.find(u => u.id === f.unidade_id).horarios[dow(d)]; if (!h) continue;
        const ocup = n > 3 ? .16 : n > 0 ? .34 : .4 + (dow(d) > 4 ? .2 : 0);
        for (let m = min(h[0]); m < min(h[1]);) {
          if (r() > ocup) { m += 30; continue; }
          const ss = um(combos).map(s => b.servicos.find(x => x.id === s)), t = ss.reduce((a, s) => a + s.duracao_min, 0);
          if (m + t > min(h[1])) { m += 30; continue; }
          const p = um(gente.slice(0, -1)), ini = inst(d, hm(m)), fim = new Date(+ini + t * 6e4), x = r();
          b.agendamentos.push(novo(p, f, ss, ini, fim, +fim < Date.now() ? (x < .92 ? "concluido" : x < .96 ? "faltou" : "cancelado") : "confirmado", ""));
          m += Math.ceil(t / 30) * 30;
        } } }
    // agenda do cliente de exemplo
    const dois = [...new Set(b.servicos.map(s => s.categoria))].slice(0, 2).map(c => b.servicos.find(s => s.categoria === c)), f0 = b.barbeiros[0];
    const livre = (f, n0, passo, h) => { for (let n = n0, k = 0; k < 20; n += passo, k++) { const d = soma(hoje, n), ini = inst(d, h), fim = new Date(+ini + dois.reduce((q, s) => q + s.duracao_min, 0) * 6e4), hh = b.unidades.find(u => u.id === f.unidade_id).horarios[dow(d)];
      if (hh && !b.agendamentos.some(a => a.barbeiro_id === f.id && a.status !== "cancelado" && new Date(a.inicio) < fim && new Date(a.fim) > ini)) return [ini, fim]; } };
   
    [[2, 1, "17:00", "confirmado"], [-19, -1, "11:00", "concluido"], [-41, -1, "16:00", "concluido"]].forEach(([n, p, h, s]) => { const v = livre(f0, n, p, h); if (v) b.agendamentos.push(novo(joao, f0, dois, v[0], v[1], s, "")); });
    return b;
  }
  const novo = (p, f, ss, ini, fim, status, obs) => ({ id: id(), cliente_id: p.id || null, cliente_nome: p.nome, cliente_telefone: p.telefone, unidade_id: f.unidade_id, barbeiro_id: f.id, inicio: ini.toISOString(), fim: fim.toISOString(), status,
    total_centavos: ss.reduce((a, s) => a + s.preco_centavos, 0), observacao: obs, servicos: ss.map(s => ({ id: s.id, nome: s.nome, preco_centavos: s.preco_centavos })) });

  window.criarDadosDemo = function () {
    let b, sessao = null;
    try { const x = JSON.parse(localStorage.getItem(CHAVE)); if (x && Date.now() - x.b.criado < 5 * DIA) { b = x.b; sessao = x.sessao; } } catch (e) {}
    b = b || semear();
    const gravar = () => { try { localStorage.setItem(CHAVE, JSON.stringify({ b, sessao })); } catch (e) {} };
    const eu = () => b.perfis.find(p => p.id === sessao), exLogin = () => eu() || erro("Entre na sua conta para continuar.");
    const meu = () => (b.barbeiros.find(x => x.perfil_id === sessao) || {}).id || null;
    const admin = () => (eu() || {}).papel === "admin" || erro("Só a administração pode fazer isso.");
    const daAgenda = f => { const p = eu(); if (p && (p.papel === "admin" || (p.papel === "barbeiro" && meu() === f))) return; erro("Você não tem acesso a esta agenda."); };
    const limpo = p => { const { senha, ...x } = p; return x; }, ordem = (a, c) => a.inicio < c.inicio ? -1 : 1;
    const cruza = (x, i, f) => new Date(x.inicio) < f && new Date(x.fim) > i, ag = i => b.agendamentos.find(a => a.id === i) || erro("Agendamento não encontrado.");
    const guardar = (lista, p) => { const v = lista.find(x => x.id === p.id); if (v) Object.assign(v, p); else lista.push({ ...p, id: id() }); };
    const F = {
      catalogo: () => ({ unidades: b.unidades.filter(x => x.ativo), servicos: b.servicos.filter(x => x.ativo), barbeiros: b.barbeiros.filter(x => x.ativo && b.unidades.some(u => u.ativo && u.id === x.unidade_id)) }),
      meu_perfil: () => eu() ? { ...limpo(eu()), barbeiro_id: meu() } : null,
      salvar_perfil: a => { const p = exLogin(); if ((a.p_nome || "").trim().length < 2) erro("Informe seu nome."); if (dig(a.p_telefone).length < 10) erro("Informe um celular com DDD."); Object.assign(p, { nome: a.p_nome.trim(), telefone: dig(a.p_telefone), nascimento: a.p_nascimento }); },
      horarios_ocupados: a => { exLogin(); const i = inst(a.p_dia, "00:00"), f = new Date(+i + DIA), daqui = b.barbeiros.filter(x => x.unidade_id === a.p_unidade).map(x => x.id);
        return b.agendamentos.filter(x => x.status !== "cancelado").concat(b.bloqueios).filter(x => daqui.includes(x.barbeiro_id) && cruza(x, i, f)).map(x => ({ barbeiro_id: x.barbeiro_id, inicio: x.inicio, fim: x.fim })); },
      agendar: a => { const p = exLogin(), balcao = a.p_cliente_nome != null; if (balcao) daAgenda(a.p_barbeiro);
        const u = b.unidades.find(x => x.id === a.p_unidade && x.ativo) || erro("Esta unidade não está disponível."), f = b.barbeiros.find(x => x.id === a.p_barbeiro && x.unidade_id === u.id && x.ativo) || erro("Este barbeiro não atende nesta unidade.");
        const ss = b.servicos.filter(s => s.ativo && a.p_servicos.includes(s.id)); if (!ss.length) erro("Escolha pelo menos um serviço disponível.");
        const ini = new Date(a.p_inicio), t = ss.reduce((q, s) => q + s.duracao_min, 0), fim = new Date(+ini + t * 6e4), d = dia(ini), h = u.horarios[dow(d)];
        if (ini <= new Date()) erro("Este horário já passou. Escolha outro."); if (ini - Date.now() > 60 * DIA) erro("A agenda abre com até 60 dias de antecedência.");
        if (!h || ini < inst(d, h[0]) || fim > inst(d, h[1])) erro("A unidade não atende neste horário.");
        if (b.agendamentos.concat(b.bloqueios).some(x => x.barbeiro_id === f.id && x.status !== "cancelado" && cruza(x, ini, fim))) erro("Este horário acabou de ser ocupado. Escolha outro.");
        if (!balcao && b.agendamentos.filter(x => x.cliente_id === p.id && x.status === "confirmado" && new Date(x.inicio) > new Date()).length >= 5) erro("Você já tem 5 horários marcados. Cancele um para marcar outro.");
        const n = novo(balcao ? { nome: a.p_cliente_nome.trim(), telefone: dig(a.p_cliente_telefone) } : p, f, ss, ini, fim, "confirmado", (a.p_observacao || "").slice(0, 300)); b.agendamentos.push(n); return n; },
      meus_agendamentos: () => { exLogin(); return b.agendamentos.filter(x => x.cliente_id === sessao).sort(ordem).reverse(); },
      cancelar_agendamento: a => { const p = exLogin(), x = ag(a.p_id); if (x.cliente_id !== p.id) daAgenda(x.barbeiro_id); else if (new Date(x.inicio) - Date.now() < 2 * HORA) erro("Faltam menos de 2 horas. Fale com a unidade pelo WhatsApp para cancelar.");
        if (x.status !== "confirmado") erro("Este agendamento já foi encerrado."); x.status = "cancelado"; },
      agenda: a => { const p = exLogin(), adm = p.papel === "admin"; if (!adm && !(p.papel === "barbeiro" && meu())) erro("Área restrita à equipe."); const i = inst(a.p_de, "00:00"), f = new Date(+inst(a.p_ate, "00:00") + DIA), v = x => adm || x.barbeiro_id === meu();
        return { agendamentos: b.agendamentos.filter(x => v(x) && new Date(x.inicio) >= i && new Date(x.inicio) < f).sort(ordem), bloqueios: b.bloqueios.filter(x => v(x) && cruza(x, i, f)).sort(ordem) }; },
      mudar_status: a => { const x = ag(a.p_id); daAgenda(x.barbeiro_id); if (x.status === "cancelado") erro("Este agendamento foi cancelado."); x.status = a.p_status; },
      bloquear: a => { daAgenda(a.p_barbeiro); const i = new Date(a.p_inicio), f = new Date(a.p_fim); if (f <= i) erro("O fim precisa ser depois do início.");
        if (b.agendamentos.some(x => x.barbeiro_id === a.p_barbeiro && x.status === "confirmado" && cruza(x, i, f))) erro("Há clientes marcados neste intervalo. Cancele ou remarque antes de bloquear.");
        b.bloqueios.push({ id: id(), barbeiro_id: a.p_barbeiro, inicio: i.toISOString(), fim: f.toISOString(), motivo: a.p_motivo || "" }); },
      desbloquear: a => { const x = b.bloqueios.find(y => y.id === a.p_id) || erro("Bloqueio não encontrado."); daAgenda(x.barbeiro_id); b.bloqueios = b.bloqueios.filter(y => y !== x); },
      gestao: () => { admin(); return { unidades: b.unidades, servicos: b.servicos, clientes: b.perfis.filter(p => p.papel === "cliente").map(limpo).sort((x, y) => x.nome.localeCompare(y.nome)),
        barbeiros: b.barbeiros.map(x => { const p = b.perfis.find(y => y.id === x.perfil_id), c = b.convites.find(y => y.barbeiro_id === x.id); return { ...x, email: (p || c || {}).email || "", acesso: p ? "ativo" : c ? "convidado" : "sem" }; }) }; },
      historico_cliente: a => { admin(); return b.agendamentos.filter(x => x.cliente_id === a.p_cliente).sort(ordem).reverse(); },
      salvar_unidade: a => { admin(); guardar(b.unidades, a.p); }, salvar_servico: a => { admin(); guardar(b.servicos, a.p); },
      salvar_barbeiro: a => { admin(); const { email, ...p } = a.p, m = (email || "").trim().toLowerCase(); if (!p.id) p.perfil_id = null; guardar(b.barbeiros, p); const f = p.id ? b.barbeiros.find(x => x.id === p.id) : b.barbeiros[b.barbeiros.length - 1];
        const antes = b.perfis.find(x => x.id === f.perfil_id); if (antes && (antes.email !== m || !f.ativo)) { f.perfil_id = null; if (antes.papel === "barbeiro") antes.papel = "cliente"; }
        b.convites = b.convites.filter(c => c.barbeiro_id !== f.id && c.email !== m); if (m && f.ativo) { b.convites.push({ email: m, barbeiro_id: f.id }); convite(b.perfis.find(x => x.email === m)); } }
    };
    function convite(p) { const c = p && b.convites.find(x => x.email === p.email); if (!c) return; if (p.papel !== "admin") p.papel = "barbeiro"; b.barbeiros.forEach(x => { if (x.perfil_id === p.id) x.perfil_id = null; }); b.barbeiros.find(x => x.id === c.barbeiro_id).perfil_id = p.id; b.convites = b.convites.filter(x => x !== c); }
    return {
      modo: "demo", logado: !!eu(), contas: { cliente: "cliente" + dominio, barbeiro: "barbeiro" + dominio, dono: "dono" + dominio }, senhaDemo: "barbixas",
      rpc: async (n, a) => { const r = F[n](a || {}); if (!/^(catalogo|meu|horarios|agenda$|gestao|historico)/.test(n)) gravar(); return r === undefined ? null : copia(r); },
      entrar: async (email, senha) => { const p = b.perfis.find(x => x.email === email.trim().toLowerCase()); if (!p || p.senha !== mistura(senha)) erro("E-mail ou senha incorretos."); sessao = p.id; gravar(); },
      cadastrar: async d => { const email = d.email.trim().toLowerCase(); if (b.perfis.some(x => x.email === email)) erro("Este e-mail já tem cadastro. Entre com a sua senha.");
        const p = { id: id(), nome: d.nome.trim(), email, telefone: dig(d.telefone), nascimento: d.nascimento || null, papel: "cliente", criado_em: new Date().toISOString(), senha: mistura(d.senha) }; b.perfis.push(p); convite(p); sessao = p.id; gravar(); return true; },
      sair: async () => { sessao = null; gravar(); }, recuperar: async () => {}, novaSenha: async () => {},
      reiniciar: () => { b = semear(); sessao = null; gravar(); }
    };
  };
})();
