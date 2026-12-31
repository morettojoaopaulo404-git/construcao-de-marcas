-- Base do banco no Neon: o que o Supabase entregava pronto e as migrações usam.
-- Rodar uma vez, depois de ligar a Data API (ela cria os papéis e auth.uid()).
-- testar.sh mostra como trocar auth.users por login.usuarios e anon por anonymous.
create schema if not exists extensions;
create extension if not exists pgcrypto with schema extensions;
create schema if not exists private;

-- Contas. Guarda o mesmo id e o mesmo hash bcrypt de hoje, para ninguém
-- perder a senha nem os vínculos. Fora do alcance da Data API.
create schema if not exists login;
revoke all on schema login from public;
create table if not exists login.usuarios (
  id            uuid primary key default gen_random_uuid(),
  email         text not null,
  email_ok      boolean not null default false,
  senha_hash    text,
  criado_em     timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);
create unique index if not exists usuarios_email on login.usuarios (lower(email));
alter table login.usuarios enable row level security;
revoke all on login.usuarios from public, anonymous, authenticated;

grant usage on schema public to anonymous, authenticated;
