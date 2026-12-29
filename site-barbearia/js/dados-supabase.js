/* Conexão com o banco real (Supabase). Usada quando config.js tem url e chavePublica. */
(function () {
  const ERROS = [[/invalid login/i, "E-mail ou senha incorretos."], [/not confirmed/i, "Confirme seu e-mail pelo link que enviamos antes de entrar."],
    [/already registered/i, "Este e-mail já tem cadastro. Entre com a sua senha."], [/password should/i, "Use uma senha com pelo menos 8 caracteres."],
    [/rate limit|security purposes/i, "Muitas tentativas seguidas. Espere um minuto e tente de novo."], [/fetch|network/i, "Sem conexão com o servidor. Confira sua internet e tente de novo."]];
  const falha = e => new Error((ERROS.find(x => x[0].test(e.message)) || [0, e.message])[1]);
  const ok = r => { if (r.error) throw falha(r.error); return r.data; };

  window.criarDadosSupabase = async function ({ url, chavePublica }) {
    await new Promise((sim, nao) => {
      const s = document.createElement("script");
      s.src = "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.49.1/dist/umd/supabase.min.js";
      s.onload = sim; s.onerror = () => nao(new Error("Não foi possível conectar ao banco de dados."));
      document.head.append(s);
    });
    const sb = window.supabase.createClient(url, chavePublica);
    const api = {
      modo: "real", trocandoSenha: false,
      rpc: async (nome, args) => ok(await sb.rpc(nome, args || {})),
      entrar: async (email, senha) => ok(await sb.auth.signInWithPassword({ email, password: senha })),
      // devolve true se já entrou; false se falta confirmar o e-mail
      cadastrar: async d => !!ok(await sb.auth.signUp({ email: d.email, password: d.senha, options: {
        emailRedirectTo: location.origin + location.pathname, data: { nome: d.nome, telefone: d.telefone, nascimento: d.nascimento } } })).session,
      sair: async () => ok(await sb.auth.signOut()),
      recuperar: async email => ok(await sb.auth.resetPasswordForEmail(email, { redirectTo: location.origin + location.pathname })),
      novaSenha: async senha => { ok(await sb.auth.updateUser({ password: senha })); api.trocandoSenha = false; }
    };
    if (/type=recovery/.test(location.hash)) api.trocandoSenha = true;
    api.logado = !!(await sb.auth.getSession()).data.session;
    return api;
  };
})();
