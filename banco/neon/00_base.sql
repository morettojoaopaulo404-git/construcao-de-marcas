-- Chuchu no Neon: contas, sessões e papéis. Rodar antes de 001 e 002, que entram sem mudança.
-- Não ligar a Data API nem o login gerenciado neste projeto: só a função do Cloudflare fala com o banco.
do $$ begin
  if not exists (select 1 from pg_roles where rolname = 'anon') then create role anon nologin noinherit; end if;
  if not exists (select 1 from pg_roles where rolname = 'authenticated') then create role authenticated nologin noinherit; end if;
  -- Papel da função do Cloudflare. A senha é definida na hora de publicar e nunca fica no repositório.
  if not exists (select 1 from pg_roles where rolname = 'chuchu_app') then create role chuchu_app login noinherit; end if;
end $$;
grant authenticated to chuchu_app;
create schema if not exists extensions;
create extension if not exists pgcrypto with schema extensions;
revoke create on schema public from public;
grant usage on schema public to authenticated;

create schema auth;
revoke all on schema auth from public;
grant usage on schema auth to authenticated;
create table auth.users (
  id uuid primary key default gen_random_uuid(),
  email text not null check (email = lower(email)),
  encrypted_password text not null,
  created_at timestamptz not null default now()
);
create unique index users_email on auth.users (email);
-- Só o embaralhado do código da sessão fica no banco; o código em si fica no aparelho.
create table auth.sessoes (
  codigo bytea primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  vence_em timestamptz not null
);
create index sessoes_user on auth.sessoes (user_id);
-- Tentativas de entrar e de criar conta, para barrar quem tenta adivinhar senhas. Somem depois de 1 hora.
create table auth.tentativas (chave bytea not null, em timestamptz not null default now());
create index tentativas_chave on auth.tentativas (chave, em);
create index tentativas_em on auth.tentativas (em);
alter table auth.users enable row level security;
alter table auth.sessoes enable row level security;
alter table auth.tentativas enable row level security;

create function auth.uid() returns uuid language sql stable set search_path = '' as
$$ select nullif(current_setting('chuchu.conta', true), '')::uuid $$;

create schema login;
revoke all on schema login from public;
grant usage on schema login to chuchu_app;

create function auth.passou(chave text, limite int) returns boolean language plpgsql security definer set search_path = '' as
$$ declare c bytea := extensions.digest(chave, 'sha256'); begin
  perform pg_advisory_xact_lock(hashtextextended(chave, 0));
  delete from auth.tentativas t where t.em < now() - interval '1 hour';
  return (select count(*) from auth.tentativas t where t.chave = c) >= limite;
end $$;
create function auth.nova_sessao(conta uuid) returns text language plpgsql security definer set search_path = '' as
$$ declare c text := encode(extensions.gen_random_bytes(32), 'hex'); begin
  delete from auth.sessoes s where s.user_id = conta and s.vence_em < now();
  insert into auth.sessoes values (extensions.digest(c, 'sha256'), conta, now() + interval '180 days');
  return c;
end $$;

-- As três devolvem {codigo} ou {erro}. Não usam exceção: ela desfaria o registro da tentativa.
create function login.criar(p_email text, p_senha text, p_ip text) returns jsonb language plpgsql security definer set search_path = '' as
$$ declare e text := lower(trim(p_email)); u uuid; begin
  if e is null or length(e) > 254 or e !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' then return '{"erro":"validation_failed"}'; end if;
  -- O bcrypt só olha os primeiros 72 bytes: senha maior daria falsa segurança.
  if p_senha is null or length(p_senha) < 8 or octet_length(p_senha) > 72 then return '{"erro":"weak_password"}'; end if;
  if auth.passou('criar:' || p_ip, 10) then return '{"erro":"over_request_rate_limit"}'; end if;
  insert into auth.tentativas (chave) values (extensions.digest('criar:' || p_ip, 'sha256'));
  insert into auth.users (email, encrypted_password) values (e, extensions.crypt(p_senha, extensions.gen_salt('bf', 10)))
    on conflict (email) do nothing returning id into u;
  if u is null then return '{"erro":"user_already_exists"}'; end if;
  return jsonb_build_object('codigo', auth.nova_sessao(u), 'email', e);
end $$;

create function login.abrir(p_email text, p_senha text, p_ip text) returns jsonb language plpgsql security definer set search_path = '' as
$$ declare e text := lower(trim(p_email)); u auth.users; certo boolean; begin
  if e is null or p_senha is null or length(e) > 254 or octet_length(p_senha) > 200 then return '{"erro":"invalid_credentials"}'; end if;
  if auth.passou('ip:' || p_ip, 60) or auth.passou('conta:' || e, 10) then return '{"erro":"over_request_rate_limit"}'; end if;
  select * into u from auth.users where email = e;
  -- Sem conta, faz a mesma conta demorada: o tempo de resposta não revela quem tem cadastro.
  certo := extensions.crypt(p_senha, coalesce(u.encrypted_password, '$2a$10$abcdefghijklmnopqrstuu5Lo0g67CiD3M4RpN1BmBb4Crp5w7dbK')) = u.encrypted_password;
  if certo is not true then
    insert into auth.tentativas (chave) values (extensions.digest('ip:' || p_ip, 'sha256')), (extensions.digest('conta:' || e, 'sha256'));
    return '{"erro":"invalid_credentials"}';
  end if;
  delete from auth.tentativas where chave = extensions.digest('conta:' || e, 'sha256');
  return jsonb_build_object('codigo', auth.nova_sessao(u.id), 'email', e);
end $$;

create function login.fechar(p_codigo text) returns void language sql security definer set search_path = '' as
$$ delete from auth.sessoes where codigo = extensions.digest(p_codigo, 'sha256') $$;

-- Diz ao banco quem está pedindo, só dentro desta transação.
create function login.usar(p_codigo text) returns void language plpgsql security definer set search_path = '' as
$$ declare s auth.sessoes; begin
  select * into s from auth.sessoes where codigo = extensions.digest(p_codigo, 'sha256') and vence_em > now();
  if s.user_id is null then raise exception 'sessao_acabou'; end if;
  if s.vence_em < now() + interval '150 days' then
    update auth.sessoes set vence_em = now() + interval '180 days' where codigo = s.codigo;
  end if;
  perform set_config('chuchu.conta', s.user_id::text, true);
end $$;

revoke execute on all functions in schema auth, login from public;
grant execute on function auth.uid() to authenticated;
grant execute on all functions in schema login to chuchu_app;
