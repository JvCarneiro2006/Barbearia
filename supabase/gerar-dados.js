// Transforma os dados iniciais do config.js em SQL. Uso: node supabase/gerar-dados.js
const fs = require("fs"), path = require("path");
global.window = {};
require(path.join(__dirname, "..", "config.js"));
const C = window.CONFIG, q = v => "'" + String(v ?? "").replace(/'/g, "''") + "'";
const linhas = (tab, cols, itens, val) => `insert into public.${tab} (${cols.join(", ")}) values\n` +
  itens.map((x, i) => "  (" + cols.map(c => val(x, c, i)).join(", ") + ")").join(",\n") + "\non conflict (id) do nothing;\n\n";
const v = (x, c, i) => c === "ordem" ? i : typeof x[c] === "number" ? x[c] : typeof x[c] === "object" && x[c] ? q(JSON.stringify(x[c])) + "::jsonb" : q(x[c]);
const sql = "-- Gerado por gerar-dados.js a partir do config.js\n" +
  linhas("unidades", ["id","nome","endereco","bairro","cidade","referencia","telefone","whatsapp","horarios","ordem"], C.unidades, v) +
  linhas("servicos", ["id","nome","descricao","categoria","preco_centavos","duracao_min","ordem"], C.servicos, v) +
  linhas("barbeiros", ["id","nome","bio","unidade_id","retrato","ordem"], C.barbeiros, v);
fs.writeFileSync(path.join(__dirname, "02_dados_iniciais.sql"), sql);
console.log("Pronto: supabase/02_dados_iniciais.sql");
