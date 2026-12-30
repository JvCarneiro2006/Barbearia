# Site para barbearias

Abra `index.html` no navegador: ele já funciona em modo demonstração, com dados de exemplo.

Contas de exemplo (senha `barbixas`):

| Perfil | E-mail |
|---|---|
| Cliente | cliente@barbixas.example |
| Barbeiro | barbeiro@barbixas.example |
| Dono | dono@barbixas.example |

## Adaptar para outra barbearia

Tudo fica em `config.js`: nome, logo, cores, fontes, textos, fotos, dúvidas, unidades, serviços e equipe.

- **Cores:** troque os sete códigos em `cores`. Use sempre seis dígitos (`#6E1328`). Site e painel acompanham, e a cor dos textos se ajusta para continuar legível. A cor `apoio` funciona melhor em tom claro.
- **Logo:** coloque o arquivo na pasta do site e escreva o caminho em `logo`.
- **Fontes:** ponha o arquivo em `fontes/`, declare no começo de `css/estilo.css` e use o nome em `fontes`.
- **Fotos:** liste em `fotos`. Sem fotos, aparece a ilustração do salão.
- **Barbeiros:** cada um tem um retrato desenhado, montado pelo painel, ou uma foto.
- **WhatsApp:** os números que vêm no modelo são fictícios. Troque antes de publicar.

## Ligar o banco de dados (Supabase)

Use um projeto do Supabase para cada barbearia.

1. No SQL Editor, rode `supabase/01_estrutura.sql`.
2. Rode `node supabase/gerar-dados.js` se mudou o `config.js`, e depois `supabase/02_dados_iniciais.sql`.
3. Defina o dono, trocando o e-mail: `insert into convites values ('dono@email.com', 'admin', null);`
4. Em Authentication, deixe **Confirm email ligado**. É o que garante que só o dono do e-mail recebe o acesso.
5. Em Authentication > URL Configuration, coloque o endereço do site publicado.
6. Em `config.js`, preencha `supabase.url` e `supabase.chavePublica` (a chave *publishable*, nunca a *secret*).
7. O dono cria a conta pelo site com aquele e-mail e o painel abre. Os barbeiros ele libera em Equipe.

Antes de receber clientes, configure um servidor de e-mail próprio (SMTP) no Supabase: o de teste envia poucos e-mails por hora.
Depois que o banco está ligado, serviços, preços, unidades e equipe são editados pelo painel, e não mais pelo `config.js`.

## Publicar

Envie a pasta para qualquer hospedagem de site estático (Netlify, Vercel, Cloudflare Pages). Não há etapa de build.

## Arquivos

- `config.js`: tudo que muda de uma barbearia para outra
- `js/site.js`: página inicial, login, agendamento e área do cliente
- `js/painel.js`: painel do barbeiro e do dono
- `js/ilustra.js`: logo e ilustrações
- `js/dados-demo.js` e `js/dados-supabase.js`: dados de exemplo e banco real
- `supabase/`: estrutura do banco e regras de acesso
