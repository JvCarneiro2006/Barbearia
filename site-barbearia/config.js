/* ═══════════════════════════════════════════════════════════════
   CONFIGURAÇÃO DA BARBEARIA
   Para atender outra barbearia, este é o único arquivo que você precisa mudar.
   ═══════════════════════════════════════════════════════════════ */
window.CONFIG = {
  /* 1. Marca */
  nome: "Barbixas",
  descricao: "Barbearia",
  logo: "",                       // caminho de uma imagem (ex.: "imagens/logo.svg"). Vazio = logo desenhado da Barbixas
  desde: "2017",

  /* 2. Visual: troque as cores e o site inteiro acompanha, painel incluso */
  cores: {
    principal:   "#0F1F3D",       // fundos fortes e botões
    sobrePrincipal: "#FFFFFF",    // texto em cima da cor principal
    apoio:       "#D5DCE5",       // campo claro, botões sobre a cor principal
    fundo:       "#FFFFFF",
    fundoSuave:  "#F2F4F7",
    texto:       "#141A24",
    destaque:    "#2563A8"        // links e marcações do painel
  },
  fontes: {                       // qualquer fonte que esteja em css/estilo.css (@font-face)
    titulo: "Bricolage Grotesque",
    pesoTitulo: 600,
    pesoLogo: 700,                // peso do nome ao lado do logo
    texto: "Figtree"
  },

  /* 3. Textos da página inicial */
  textos: {
    titulo: "Corte bom, barba feita, conversa em dia.",
    subtitulo: "Escolha a unidade, o barbeiro e o horário. Leva um minuto e a cadeira fica guardada para você.",
    salao: "Cadeira de verdade, toalha quente e hora marcada que é hora marcada.",
    salaoTexto: "Cada atendimento começa no espelho: a gente olha o formato do rosto, combina o corte e só depois liga a máquina. O café é por nossa conta."
  },
  fotos: [],                      // fotos do ambiente, ex.: ["imagens/salao.jpg", "imagens/cadeira.jpg"]. Vazio = ilustração
  duvidas: [
    ["Posso cancelar ou trocar o horário?", "Pode. Cancele em Meus horários até 2 horas antes e marque outro. Depois disso, fale com a unidade pelo WhatsApp."],
    ["E se eu me atrasar?", "Avise pelo WhatsApp. Até 10 minutos a gente segura a cadeira; depois disso depende da agenda do barbeiro."],
    ["Como eu pago?", "Direto na barbearia, depois do atendimento: Pix, débito, crédito ou dinheiro."],
    ["Atendem crianças?", "Sim. O corte infantil é para até 10 anos e o responsável pode acompanhar do lado da cadeira."]
  ],
  redes: { instagram: "", facebook: "", tiktok: "" },   // endereços completos; os vazios não aparecem
  mensagemWhatsapp: "Olá! Vim pelo site e queria uma ajuda com o meu horário.",

  /* 4. Banco de dados (Supabase). Vazio = modo demonstração, com dados de exemplo no navegador */
  supabase: { url: "", chavePublica: "" },

  /* 5. Dados iniciais. No modo demonstração aparecem direto; no site real vão para o banco
        (rode: node supabase/gerar-dados.js) e depois são editados pelo painel do dono. */
  unidades: [
    { id: "augusta", nome: "Augusta", endereco: "Rua Augusta, 1500", bairro: "Consolação", cidade: "São Paulo, SP",
      referencia: "Perto do metrô Consolação", telefone: "(11) 0000-0001", whatsapp: "5511000000001",
      horarios: { 0: null, 1: ["10:00","20:00"], 2: ["10:00","20:00"], 3: ["10:00","20:00"], 4: ["10:00","21:00"], 5: ["10:00","21:00"], 6: ["09:00","19:00"] } },
    { id: "pinheiros", nome: "Pinheiros", endereco: "Rua dos Pinheiros, 500", bairro: "Pinheiros", cidade: "São Paulo, SP",
      referencia: "Perto do metrô Fradique Coutinho", telefone: "(11) 0000-0002", whatsapp: "5511000000002",
      horarios: { 0: ["10:00","16:00"], 1: null, 2: ["10:00","20:00"], 3: ["10:00","20:00"], 4: ["10:00","20:00"], 5: ["10:00","21:00"], 6: ["09:00","19:00"] } },
    { id: "mooca", nome: "Mooca", endereco: "Rua da Mooca, 2000", bairro: "Mooca", cidade: "São Paulo, SP",
      referencia: "No miolo da Mooca", telefone: "(11) 0000-0003", whatsapp: "5511000000003",
      horarios: { 0: null, 1: ["09:00","19:00"], 2: ["09:00","19:00"], 3: ["09:00","19:00"], 4: ["09:00","19:00"], 5: ["09:00","20:00"], 6: ["09:00","18:00"] } }
  ],
  servicos: [
    { id: "corte", nome: "Corte", descricao: "Máquina ou tesoura, com lavagem e finalização", categoria: "Cabelo", preco_centavos: 6500, duracao_min: 30 },
    { id: "corte-tesoura", nome: "Corte longo na tesoura", descricao: "Para quem mantém o comprimento e quer forma", categoria: "Cabelo", preco_centavos: 8500, duracao_min: 60 },
    { id: "infantil", nome: "Corte infantil", descricao: "Até 10 anos", categoria: "Cabelo", preco_centavos: 5500, duracao_min: 30 },
    { id: "barbixa", nome: "Barbixa desenhada", descricao: "Cavanhaque marcado na navalha, a especialidade da casa", categoria: "Barba", preco_centavos: 4500, duracao_min: 30 },
    { id: "barba", nome: "Barba completa", descricao: "Aparo, contorno e balm", categoria: "Barba", preco_centavos: 5500, duracao_min: 30 },
    { id: "barboterapia", nome: "Barba com toalha quente", descricao: "Vapor, óleo, navalha e massagem no rosto", categoria: "Barba", preco_centavos: 8000, duracao_min: 60 },
    { id: "sobrancelha", nome: "Sobrancelha", descricao: "Limpeza na navalha ou pinça", categoria: "Cuidados", preco_centavos: 2500, duracao_min: 15 },
    { id: "hidratacao", nome: "Hidratação", descricao: "Para cabelo ou barba ressecados", categoria: "Cuidados", preco_centavos: 4000, duracao_min: 30 },
    { id: "pigmentacao", nome: "Pigmentação de barba", descricao: "Disfarça falhas e fios brancos", categoria: "Cuidados", preco_centavos: 6000, duracao_min: 45 }
  ],
  /* retrato = desenho do rosto (opções em js/ilustra.js). Com foto_url preenchida, a foto toma o lugar do desenho. */
  barbeiros: [
    { id: "teo", nome: "Téo Nakamura", unidade_id: "augusta", bio: "Degradê e acabamento na navalha", retrato: { pele: "clara", cabelo: "topete", cor: "preto", barba: "barbixa" } },
    { id: "wesley", nome: "Wesley Rocha", unidade_id: "augusta", bio: "Crespos, cacheados e desenho", retrato: { pele: "escura", cabelo: "crespo", cor: "preto", barba: "cheia" } },
    { id: "caio", nome: "Caio Brandão", unidade_id: "augusta", bio: "Barba longa e toalha quente", retrato: { pele: "rosada", cabelo: "careca", cor: "ruivo", barba: "longa" } },
    { id: "bruno", nome: "Bruno Sampaio", unidade_id: "pinheiros", bio: "Cortes clássicos na tesoura", retrato: { pele: "media", cabelo: "lateral", cor: "castanho", barba: "bigode" } },
    { id: "davi", nome: "Davi Monteiro", unidade_id: "pinheiros", bio: "Cabelo comprido e textura", retrato: { pele: "morena", cabelo: "coque", cor: "castanho", barba: "cheia" } },
    { id: "igor", nome: "Igor Salles", unidade_id: "mooca", bio: "Corte infantil e muita paciência", retrato: { pele: "clara", cabelo: "degrade", cor: "loiro", barba: "rala", oculos: true } },
    { id: "nando", nome: "Nando Farias", unidade_id: "mooca", bio: "Trinta anos de navalha", retrato: { pele: "media", cabelo: "lateral", cor: "grisalho", barba: "barbixa" } }
  ]
};
