-- SÓ PARA TESTE: imita num Postgres comum o que a Data API do Neon cria.
create role anonymous nologin noinherit;
create role authenticated nologin noinherit;
create schema auth;
create function auth.uid() returns uuid language sql stable as
$$ select nullif(nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'sub', '')::uuid $$;
grant usage on schema auth to anonymous, authenticated;
grant execute on function auth.uid() to anonymous, authenticated;
