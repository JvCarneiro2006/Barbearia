-- Estrutura do banco para o site de barbearia (Supabase / PostgreSQL)
-- Ninguém lê nem grava nas tabelas direto do navegador: tudo passa pelas funções
-- do final do arquivo, que conferem quem está logado antes de responder.

create schema if not exists extensions;
create extension if not exists btree_gist with schema extensions;
create schema if not exists privado;

-- ───────────── Tabelas ─────────────
create table public.unidades (
  id        text primary key default gen_random_uuid()::text,
  nome      text not null,
  endereco  text not null,
  bairro    text not null default '',
  cidade    text not null default '',
  referencia text not null default '',
  telefone  text not null default '',
  whatsapp  text not null default '',
  -- chave = dia da semana (0 domingo … 6 sábado); valor = ["abre","fecha"] ou null se fechado
  horarios  jsonb not null default '{}'::jsonb,
  ativo     boolean not null default true,
  ordem     int not null default 0
);

create table public.servicos (
  id        text primary key default gen_random_uuid()::text,
  nome      text not null,
  descricao text not null default '',
  categoria text not null default 'Cabelo',
  preco_centavos int not null check (preco_centavos >= 0),
  duracao_min    int not null check (duracao_min between 5 and 480),
  ativo     boolean not null default true,
  ordem     int not null default 0
);

-- Uma linha por usuário do login. A senha fica só no Supabase Auth, criptografada.
create table public.perfis (
  id         uuid primary key references auth.users(id) on delete cascade,
  nome       text not null default '',
  email      text not null default '',
  telefone   text not null default '',
  nascimento date,
  papel      text not null default 'cliente' check (papel in ('cliente','barbeiro','admin')),
  criado_em  timestamptz not null default now()
);

create table public.barbeiros (
  id         text primary key default gen_random_uuid()::text,
  nome       text not null,
  bio        text not null default '',
  unidade_id text not null references public.unidades(id),
  perfil_id  uuid unique references public.perfis(id) on delete set null,
  retrato    jsonb not null default '{}'::jsonb,  -- desenho do rosto, quando não há foto
  foto_url   text not null default '',
  ativo      boolean not null default true,
  ordem      int not null default 0
);
create index on public.barbeiros (unidade_id);

create table public.agendamentos (
  id          uuid primary key default gen_random_uuid(),
  cliente_id  uuid references public.perfis(id) on delete set null,
  cliente_nome     text not null,
  cliente_telefone text not null default '',
  unidade_id  text not null references public.unidades(id),
  barbeiro_id text not null references public.barbeiros(id),
  inicio      timestamptz not null,
  fim         timestamptz not null check (fim > inicio),
  status      text not null default 'confirmado' check (status in ('confirmado','concluido','faltou','cancelado')),
  total_centavos int not null,
  observacao  text not null default '',
  criado_em   timestamptz not null default now(),
  -- O próprio banco impede dois clientes no mesmo horário com o mesmo barbeiro.
  constraint horario_livre exclude using gist (
    barbeiro_id with =, tstzrange(inicio, fim) with &&
  ) where (status <> 'cancelado')
);
create index on public.agendamentos (cliente_id);
create index on public.agendamentos (unidade_id);
create index on public.agendamentos (inicio);

create table public.agendamento_servicos (
  agendamento_id uuid not null references public.agendamentos(id) on delete cascade,
  servico_id     text not null references public.servicos(id),
  nome           text not null,           -- cópia: mudar o preço depois não altera o histórico
  preco_centavos int  not null,
  duracao_min    int  not null,
  primary key (agendamento_id, servico_id)
);
create index on public.agendamento_servicos (servico_id);

create table public.bloqueios (
  id          uuid primary key default gen_random_uuid(),
  barbeiro_id text not null references public.barbeiros(id) on delete cascade,
  inicio      timestamptz not null,
  fim         timestamptz not null check (fim > inicio),
  motivo      text not null default ''
);
create index on public.bloqueios (barbeiro_id, inicio);

-- E-mails que viram barbeiro ou admin assim que a pessoa confirmar o cadastro.
create table public.convites (
  email       text primary key check (email = lower(email)),
  papel       text not null check (papel in ('barbeiro','admin')),
  barbeiro_id text references public.barbeiros(id) on delete cascade
);
create index on public.convites (barbeiro_id);

alter table public.unidades             enable row level security;
alter table public.servicos             enable row level security;
alter table public.perfis               enable row level security;
alter table public.barbeiros            enable row level security;
alter table public.agendamentos         enable row level security;
alter table public.agendamento_servicos enable row level security;
alter table public.bloqueios            enable row level security;
alter table public.convites             enable row level security;
revoke all on all tables in schema public from anon, authenticated;

-- ───────────── Funções internas ─────────────
create function privado.fuso() returns text language sql immutable set search_path = '' as $$ select 'America/Sao_Paulo' $$;

create function privado.papel() returns text language sql stable security definer set search_path = '' as $$
  select papel from public.perfis where id = auth.uid() $$;

create function privado.meu_barbeiro() returns text language sql stable security definer set search_path = '' as $$
  select id from public.barbeiros where perfil_id = auth.uid() $$;

create function privado.exigir_admin() returns void language plpgsql stable security definer set search_path = '' as $$
begin
  if privado.papel() is distinct from 'admin' then raise exception 'Só a administração pode fazer isso.'; end if;
end $$;

-- Admin mexe em qualquer agenda; barbeiro, só na dele.
create function privado.exigir_agenda(p_barbeiro text) returns void language plpgsql stable security definer set search_path = '' as $$
begin
  if privado.papel() = 'admin' then return; end if;
  if privado.papel() = 'barbeiro' and privado.meu_barbeiro() = p_barbeiro then return; end if;
  raise exception 'Você não tem acesso a esta agenda.';
end $$;

create function privado.ag_json(a public.agendamentos) returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'id', a.id, 'cliente_id', a.cliente_id, 'cliente_nome', a.cliente_nome, 'cliente_telefone', a.cliente_telefone,
    'unidade_id', a.unidade_id, 'barbeiro_id', a.barbeiro_id, 'inicio', a.inicio, 'fim', a.fim, 'status', a.status,
    'total_centavos', a.total_centavos, 'observacao', a.observacao,
    'servicos', coalesce((select jsonb_agg(jsonb_build_object('id', s.servico_id, 'nome', s.nome, 'preco_centavos', s.preco_centavos) order by s.nome)
                          from public.agendamento_servicos s where s.agendamento_id = a.id), '[]'::jsonb)) $$;

create function privado.aplicar_convite(p_id uuid, p_email text) returns void language plpgsql security definer set search_path = '' as $$
declare c public.convites;
begin
  select * into c from public.convites where email = lower(p_email);
  if not found then return; end if;
  update public.perfis set papel = case when papel = 'admin' then 'admin' else c.papel end where id = p_id;
  if c.barbeiro_id is not null then
    update public.barbeiros set perfil_id = null where perfil_id = p_id and id <> c.barbeiro_id;
    update public.barbeiros set perfil_id = p_id where id = c.barbeiro_id;
  end if;
  delete from public.convites where email = lower(p_email);
end $$;

-- Cria o perfil no cadastro. O acesso de equipe só vale com o e-mail confirmado.
create function privado.ao_mudar_usuario() returns trigger language plpgsql security definer set search_path = '' as $$
declare m jsonb := coalesce(new.raw_user_meta_data, '{}'::jsonb);
begin
  if tg_op = 'INSERT' then
    insert into public.perfis (id, nome, email, telefone, nascimento) values (
      new.id, left(coalesce(m->>'nome', ''), 120), lower(coalesce(new.email, '')),
      left(regexp_replace(coalesce(m->>'telefone', ''), '\D', '', 'g'), 13),
      case when m->>'nascimento' ~ '^(19|20)\d\d-(0[1-9]|1[0-2])-(0[1-9]|1\d|2[0-8])$' then (m->>'nascimento')::date
           when m->>'nascimento' ~ '^(19|20)\d\d-(0[13-9]|1[0-2])-(29|30)$' then (m->>'nascimento')::date
           when m->>'nascimento' ~ '^(19|20)\d\d-(0[13578]|1[02])-31$' then (m->>'nascimento')::date end);
  else
    update public.perfis set email = lower(coalesce(new.email, '')) where id = new.id;
  end if;
  if new.email_confirmed_at is not null then perform privado.aplicar_convite(new.id, new.email); end if;
  return new;
end $$;
create trigger ao_mudar_usuario after insert or update of email, email_confirmed_at on auth.users
  for each row execute function privado.ao_mudar_usuario();

-- ───────────── Funções públicas (qualquer visitante) ─────────────
create function public.catalogo() returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'unidades', coalesce((select jsonb_agg(to_jsonb(u) order by u.ordem, u.nome) from public.unidades u where u.ativo), '[]'),
    'servicos', coalesce((select jsonb_agg(to_jsonb(s) order by s.ordem, s.nome) from public.servicos s where s.ativo), '[]'),
    'barbeiros', coalesce((select jsonb_agg(to_jsonb(b) - 'perfil_id' order by b.ordem, b.nome)
      from public.barbeiros b join public.unidades u on u.id = b.unidade_id and u.ativo where b.ativo), '[]')) $$;

-- ───────────── Funções do cliente logado ─────────────
create function public.meu_perfil() returns jsonb language sql stable security definer set search_path = '' as $$
  select to_jsonb(p) || jsonb_build_object('barbeiro_id', privado.meu_barbeiro()) from public.perfis p where p.id = auth.uid() $$;

create function public.salvar_perfil(p_nome text, p_telefone text, p_nascimento date) returns void language plpgsql security definer set search_path = '' as $$
declare f text := regexp_replace(coalesce(p_telefone, ''), '\D', '', 'g');
begin
  if auth.uid() is null then raise exception 'Entre na sua conta para continuar.'; end if;
  if length(trim(coalesce(p_nome, ''))) < 2 then raise exception 'Informe seu nome.'; end if;
  if length(f) not between 10 and 13 then raise exception 'Informe um celular com DDD.'; end if;
  update public.perfis set nome = left(trim(p_nome), 120), telefone = f, nascimento = p_nascimento where id = auth.uid();
end $$;

-- Só os intervalos ocupados, sem dizer de quem são.
create function public.horarios_ocupados(p_unidade text, p_dia date) returns jsonb language sql stable security definer set search_path = '' as $$
  with j as (select p_dia::timestamp at time zone privado.fuso() as de, (p_dia + 1)::timestamp at time zone privado.fuso() as ate),
  o as (
    select a.barbeiro_id, a.inicio, a.fim from public.agendamentos a, j where a.status <> 'cancelado' and a.inicio < j.ate and a.fim > j.de
    union all
    select b.barbeiro_id, b.inicio, b.fim from public.bloqueios b, j where b.inicio < j.ate and b.fim > j.de)
  select coalesce(jsonb_agg(to_jsonb(o)), '[]') from o join public.barbeiros b on b.id = o.barbeiro_id where b.unidade_id = p_unidade $$;

create function public.agendar(p_unidade text, p_barbeiro text, p_servicos text[], p_inicio timestamptz,
  p_observacao text default '', p_cliente_nome text default null, p_cliente_telefone text default null)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  eu public.perfis; u public.unidades; a public.agendamentos;
  minutos int; total int; qtd int; v_local timestamp; v_fim timestamptz; h jsonb; balcao boolean;
begin
  select * into eu from public.perfis where id = auth.uid();
  if not found then raise exception 'Entre na sua conta para agendar.'; end if;

  balcao := p_cliente_nome is not null;            -- equipe marcando para um cliente do balcão ou telefone
  if balcao then perform privado.exigir_agenda(p_barbeiro); end if;

  select * into u from public.unidades where id = p_unidade and ativo;
  if not found then raise exception 'Esta unidade não está disponível.'; end if;
  if not exists (select 1 from public.barbeiros where id = p_barbeiro and unidade_id = p_unidade and ativo) then
    raise exception 'Este barbeiro não atende nesta unidade.'; end if;

  select count(*), coalesce(sum(duracao_min), 0), coalesce(sum(preco_centavos), 0) into qtd, minutos, total
    from public.servicos where id = any(p_servicos) and ativo;
  if qtd = 0 or qtd <> (select count(distinct x) from unnest(p_servicos) x) then raise exception 'Escolha pelo menos um serviço disponível.'; end if;

  v_local := p_inicio at time zone privado.fuso();
  v_fim := p_inicio + make_interval(mins => minutos);
  if p_inicio <= now() then raise exception 'Este horário já passou. Escolha outro.'; end if;
  if p_inicio > now() + interval '60 days' then raise exception 'A agenda abre com até 60 dias de antecedência.'; end if;
  if extract(second from v_local) <> 0 or extract(minute from v_local)::int % 30 <> 0 then raise exception 'Horário inválido.'; end if;
  h := u.horarios -> extract(dow from v_local)::int::text;
  if h is null or jsonb_typeof(h) <> 'array' or v_local::time < (h->>0)::time
     or v_local + make_interval(mins => minutos) > v_local::date + (h->>1)::time then
    raise exception 'A unidade não atende neste horário.'; end if;
  if exists (select 1 from public.bloqueios b where b.barbeiro_id = p_barbeiro and b.inicio < v_fim and b.fim > p_inicio) then
    raise exception 'Este horário acabou de ser ocupado. Escolha outro.'; end if;
  if not balcao and (select count(*) from public.agendamentos where cliente_id = eu.id and status = 'confirmado' and inicio > now()) >= 5 then
    raise exception 'Você já tem 5 horários marcados. Cancele um para marcar outro.'; end if;

  begin
    insert into public.agendamentos (cliente_id, cliente_nome, cliente_telefone, unidade_id, barbeiro_id, inicio, fim, total_centavos, observacao)
    values (case when balcao then null else eu.id end,
            case when balcao then left(trim(p_cliente_nome), 120) else eu.nome end,
            case when balcao then left(regexp_replace(coalesce(p_cliente_telefone, ''), '\D', '', 'g'), 13) else eu.telefone end,
            p_unidade, p_barbeiro, p_inicio, v_fim, total, left(coalesce(p_observacao, ''), 300))
    returning * into a;
  exception when exclusion_violation then raise exception 'Este horário acabou de ser ocupado. Escolha outro.';
  end;
  insert into public.agendamento_servicos select a.id, s.id, s.nome, s.preco_centavos, s.duracao_min
    from public.servicos s where s.id = any(p_servicos);
  return privado.ag_json(a);
end $$;

create function public.meus_agendamentos() returns jsonb language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(privado.ag_json(a) order by a.inicio desc), '[]') from public.agendamentos a where a.cliente_id = auth.uid() $$;

create function public.cancelar_agendamento(p_id uuid) returns void language plpgsql security definer set search_path = '' as $$
declare a public.agendamentos;
begin
  select * into a from public.agendamentos where id = p_id for update;
  if not found then raise exception 'Agendamento não encontrado.'; end if;
  if a.cliente_id is distinct from auth.uid() or auth.uid() is null then perform privado.exigir_agenda(a.barbeiro_id);
  elsif a.inicio < now() + interval '2 hours' then
    raise exception 'Faltam menos de 2 horas. Fale com a unidade pelo WhatsApp para cancelar.'; end if;
  if a.status <> 'confirmado' then raise exception 'Este agendamento já foi encerrado.'; end if;
  update public.agendamentos set status = 'cancelado' where id = p_id;
end $$;

-- ───────────── Funções da equipe ─────────────
create function public.agenda(p_de date, p_ate date) returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare meu text := privado.meu_barbeiro(); adm boolean := coalesce(privado.papel() = 'admin', false);
  de timestamptz := p_de::timestamp at time zone privado.fuso(); ate timestamptz := (p_ate + 1)::timestamp at time zone privado.fuso();
begin
  if not adm and (privado.papel() is distinct from 'barbeiro' or meu is null) then raise exception 'Área restrita à equipe.'; end if;
  return jsonb_build_object(
    'agendamentos', coalesce((select jsonb_agg(privado.ag_json(a) order by a.inicio) from public.agendamentos a
       where a.inicio >= de and a.inicio < ate and (adm or a.barbeiro_id = meu)), '[]'),
    'bloqueios', coalesce((select jsonb_agg(to_jsonb(b) order by b.inicio) from public.bloqueios b
       where b.inicio < ate and b.fim > de and (adm or b.barbeiro_id = meu)), '[]'));
end $$;

create function public.mudar_status(p_id uuid, p_status text) returns void language plpgsql security definer set search_path = '' as $$
declare a public.agendamentos;
begin
  select * into a from public.agendamentos where id = p_id for update;
  if not found then raise exception 'Agendamento não encontrado.'; end if;
  perform privado.exigir_agenda(a.barbeiro_id);
  if p_status not in ('confirmado','concluido','faltou') then raise exception 'Situação inválida.'; end if;
  if a.status = 'cancelado' then raise exception 'Este agendamento foi cancelado.'; end if;
  update public.agendamentos set status = p_status where id = p_id;
end $$;

create function public.bloquear(p_barbeiro text, p_inicio timestamptz, p_fim timestamptz, p_motivo text default '') returns void language plpgsql security definer set search_path = '' as $$
begin
  perform privado.exigir_agenda(p_barbeiro);
  if p_fim <= p_inicio then raise exception 'O fim precisa ser depois do início.'; end if;
  if exists (select 1 from public.agendamentos where barbeiro_id = p_barbeiro and status = 'confirmado' and inicio < p_fim and fim > p_inicio) then
    raise exception 'Há clientes marcados neste intervalo. Cancele ou remarque antes de bloquear.'; end if;
  insert into public.bloqueios (barbeiro_id, inicio, fim, motivo) values (p_barbeiro, p_inicio, p_fim, left(coalesce(p_motivo, ''), 80));
end $$;

create function public.desbloquear(p_id uuid) returns void language plpgsql security definer set search_path = '' as $$
declare b text;
begin
  select barbeiro_id into b from public.bloqueios where id = p_id;
  if b is null then raise exception 'Bloqueio não encontrado.'; end if;
  perform privado.exigir_agenda(b);
  delete from public.bloqueios where id = p_id;
end $$;

-- ───────────── Funções do dono / administração ─────────────
create function public.gestao() returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  perform privado.exigir_admin();
  return jsonb_build_object(
    'unidades', coalesce((select jsonb_agg(to_jsonb(u) order by u.ordem, u.nome) from public.unidades u), '[]'),
    'servicos', coalesce((select jsonb_agg(to_jsonb(s) order by s.ordem, s.nome) from public.servicos s), '[]'),
    'barbeiros', coalesce((select jsonb_agg((to_jsonb(b) - 'perfil_id') || jsonb_build_object(
        'email', coalesce(p.email, c.email, ''), 'acesso', case when p.id is not null then 'ativo' when c.email is not null then 'convidado' else 'sem' end)
        order by b.ordem, b.nome) from public.barbeiros b left join public.perfis p on p.id = b.perfil_id left join lateral
        (select email from public.convites where barbeiro_id = b.id limit 1) c on true), '[]'),
    'clientes', coalesce((select jsonb_agg(to_jsonb(p) order by p.nome) from public.perfis p where p.papel = 'cliente'), '[]'));
end $$;

create function public.historico_cliente(p_cliente uuid) returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  perform privado.exigir_admin();
  return coalesce((select jsonb_agg(privado.ag_json(a) order by a.inicio desc) from public.agendamentos a where a.cliente_id = p_cliente), '[]');
end $$;

create function public.salvar_unidade(p jsonb) returns void language plpgsql security definer set search_path = '' as $$
begin
  perform privado.exigir_admin();
  insert into public.unidades (id, nome, endereco, bairro, cidade, referencia, telefone, whatsapp, horarios, ativo, ordem)
  values (coalesce(nullif(p->>'id', ''), gen_random_uuid()::text), p->>'nome', p->>'endereco', coalesce(p->>'bairro', ''), coalesce(p->>'cidade', ''),
    coalesce(p->>'referencia', ''), coalesce(p->>'telefone', ''), regexp_replace(coalesce(p->>'whatsapp', ''), '\D', '', 'g'),
    coalesce(p->'horarios', '{}'), coalesce((p->>'ativo')::boolean, true), coalesce((p->>'ordem')::int, 99))
  on conflict (id) do update set nome = excluded.nome, endereco = excluded.endereco, bairro = excluded.bairro, cidade = excluded.cidade,
    referencia = excluded.referencia, telefone = excluded.telefone, whatsapp = excluded.whatsapp, horarios = excluded.horarios, ativo = excluded.ativo;
end $$;

create function public.salvar_servico(p jsonb) returns void language plpgsql security definer set search_path = '' as $$
begin
  perform privado.exigir_admin();
  insert into public.servicos (id, nome, descricao, categoria, preco_centavos, duracao_min, ativo, ordem)
  values (coalesce(nullif(p->>'id', ''), gen_random_uuid()::text), p->>'nome', coalesce(p->>'descricao', ''), coalesce(p->>'categoria', 'Cabelo'),
    (p->>'preco_centavos')::int, (p->>'duracao_min')::int, coalesce((p->>'ativo')::boolean, true), coalesce((p->>'ordem')::int, 99))
  on conflict (id) do update set nome = excluded.nome, descricao = excluded.descricao, categoria = excluded.categoria,
    preco_centavos = excluded.preco_centavos, duracao_min = excluded.duracao_min, ativo = excluded.ativo;
end $$;

-- Salva o barbeiro e cuida do login dele: o e-mail informado passa a abrir o painel.
create function public.salvar_barbeiro(p jsonb) returns void language plpgsql security definer set search_path = '' as $$
declare v_id text := coalesce(nullif(p->>'id', ''), gen_random_uuid()::text); v_email text := lower(trim(coalesce(p->>'email', '')));
  atual public.perfis; novo uuid;
begin
  perform privado.exigir_admin();
  insert into public.barbeiros (id, nome, bio, unidade_id, retrato, foto_url, ativo, ordem)
  values (v_id, p->>'nome', coalesce(p->>'bio', ''), p->>'unidade_id', coalesce(p->'retrato', '{}'), coalesce(p->>'foto_url', ''),
    coalesce((p->>'ativo')::boolean, true), coalesce((p->>'ordem')::int, 99))
  on conflict (id) do update set nome = excluded.nome, bio = excluded.bio, unidade_id = excluded.unidade_id,
    retrato = excluded.retrato, foto_url = excluded.foto_url, ativo = excluded.ativo;

  select f.* into atual from public.perfis f join public.barbeiros b on b.perfil_id = f.id where b.id = v_id;
  if atual.id is not null and (atual.email <> v_email or not coalesce((p->>'ativo')::boolean, true)) then
    update public.barbeiros set perfil_id = null where id = v_id;              -- e-mail trocado ou barbeiro desligado: tira o acesso antigo
    update public.perfis set papel = 'cliente' where id = atual.id and papel = 'barbeiro';
  end if;
  delete from public.convites where barbeiro_id = v_id and papel = 'barbeiro';
  update public.convites set barbeiro_id = null where barbeiro_id = v_id;
  if v_email <> '' and coalesce((p->>'ativo')::boolean, true) then
    insert into public.convites values (v_email, 'barbeiro', v_id)
      on conflict (email) do update set barbeiro_id = excluded.barbeiro_id;
    select id into novo from auth.users where lower(email) = v_email and email_confirmed_at is not null;
    if novo is not null then perform privado.aplicar_convite(novo, v_email); end if;
  end if;
end $$;

-- ───────────── Quem pode chamar o quê ─────────────
revoke execute on all functions in schema public  from public, anon, authenticated;
revoke execute on all functions in schema privado from public, anon, authenticated;
grant execute on function public.catalogo() to anon, authenticated;
grant execute on function public.meu_perfil(), public.salvar_perfil(text, text, date), public.horarios_ocupados(text, date),
  public.agendar(text, text, text[], timestamptz, text, text, text), public.meus_agendamentos(), public.cancelar_agendamento(uuid),
  public.agenda(date, date), public.mudar_status(uuid, text), public.bloquear(text, timestamptz, timestamptz, text), public.desbloquear(uuid),
  public.gestao(), public.historico_cliente(uuid), public.salvar_unidade(jsonb), public.salvar_servico(jsonb), public.salvar_barbeiro(jsonb)
  to authenticated;
