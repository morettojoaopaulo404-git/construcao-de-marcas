-- Chuchu: conta, família, lista compartilhada e medição de uso.
create schema if not exists private;
revoke all on schema private from public, anon;
grant usage on schema private to authenticated;

create table public.familias (
  id uuid primary key default gen_random_uuid(),
  dados jsonb,
  versao bigint not null default 0,
  criado_em timestamptz not null default now(),
  mudou_em timestamptz not null default now(),
  constraint dados_tamanho check (dados is null or (jsonb_typeof(dados) = 'object' and octet_length(dados::text) < 400000))
);
create table public.membros (
  user_id uuid primary key references auth.users (id) on delete cascade,
  familia_id uuid not null references public.familias (id) on delete cascade,
  entrou_em timestamptz not null default now()
);
create index membros_familia on public.membros (familia_id);
create table private.convites (
  familia_id uuid primary key references public.familias (id) on delete cascade,
  codigo text not null unique,
  vence_em timestamptz not null
);
alter table private.convites enable row level security;
-- Uma linha por pessoa, por tipo e por dia. Não guarda o que foi comprado.
create table public.uso (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  tipo text not null check (tipo in ('abriu', 'montou_lista', 'fechou_compra')),
  dia date not null default current_date,
  primary key (user_id, tipo, dia)
);

create function private.minha_familia() returns uuid
language sql stable security definer set search_path = '' as
$$ select familia_id from public.membros where user_id = (select auth.uid()) $$;

alter table public.familias enable row level security;
alter table public.membros enable row level security;
alter table public.uso enable row level security;
revoke all on public.familias, public.membros, public.uso from anon, authenticated;
grant select, update (dados) on public.familias to authenticated;
grant select on public.membros to authenticated;
grant insert (tipo) on public.uso to authenticated;
create policy "ver a própria família" on public.familias for select to authenticated using (id = (select private.minha_familia()));
create policy "mudar a própria família" on public.familias for update to authenticated using (id = (select private.minha_familia())) with check (id = (select private.minha_familia()));
create policy "ver quem é da família" on public.membros for select to authenticated using (familia_id = (select private.minha_familia()));
create policy "registrar o próprio uso" on public.uso for insert to authenticated with check (user_id = (select auth.uid()));

create function private.marca_versao() returns trigger language plpgsql set search_path = '' as
$$ begin new.versao := old.versao + 1; new.mudou_em := now(); return new; end $$;
create trigger marca_versao before update of dados on public.familias for each row execute function private.marca_versao();

-- Família sem ninguém é apagada com os dados dela.
create function private.limpa_familia() returns trigger language plpgsql security definer set search_path = '' as
$$ begin
  delete from public.familias f where f.id = old.familia_id and not exists (select 1 from public.membros m where m.familia_id = f.id);
  return null;
end $$;
create trigger limpa_familia after delete or update of familia_id on public.membros for each row execute function private.limpa_familia();

create function private.entrar() returns uuid language plpgsql security definer set search_path = '' as
$$ declare eu uuid := auth.uid(); f uuid; begin
  if eu is null then raise exception 'sem_conta'; end if;
  perform pg_advisory_xact_lock(hashtextextended(eu::text, 0));
  select familia_id into f from public.membros where user_id = eu;
  if f is null then
    insert into public.familias default values returning id into f;
    insert into public.membros (user_id, familia_id) values (eu, f);
  end if;
  return f;
end $$;

create function private.convidar() returns text language plpgsql security definer set search_path = '' as
$$ declare f uuid := private.minha_familia(); c text; b bytea; begin
  if f is null then raise exception 'sem_familia'; end if;
  b := extensions.gen_random_bytes(8);
  select string_agg(substr('ABCDEFGHJKMNPQRSTUVWXYZ23456789X', 1 + get_byte(b, i) % 32, 1), '') into c from generate_series(0, 7) i;
  insert into private.convites (familia_id, codigo, vence_em) values (f, c, now() + interval '2 days')
    on conflict (familia_id) do update set codigo = excluded.codigo, vence_em = excluded.vence_em;
  return c;
end $$;

create function private.aceitar(cod text) returns uuid language plpgsql security definer set search_path = '' as
$$ declare eu uuid := auth.uid(); f uuid; begin
  if eu is null then raise exception 'sem_conta'; end if;
  -- Trava o convite: usado uma vez só, mesmo com dois pedidos ao mesmo tempo.
  select familia_id into f from private.convites where codigo = upper(cod) and vence_em > now() for update;
  if f is null then raise exception 'convite_invalido'; end if;
  if (select count(*) from public.membros where familia_id = f) >= 8 then raise exception 'familia_cheia'; end if;
  if exists (select 1 from public.membros where user_id = eu and familia_id = f) then return f; end if;
  insert into public.membros (user_id, familia_id) values (eu, f)
    on conflict (user_id) do update set familia_id = excluded.familia_id, entrou_em = now();
  delete from private.convites where familia_id = f;
  return f;
end $$;

-- Sai levando uma cópia da lista.
create function private.sair() returns uuid language plpgsql security definer set search_path = '' as
$$ declare eu uuid := auth.uid(); f uuid; begin
  if eu is null or private.minha_familia() is null then raise exception 'sem_familia'; end if;
  insert into public.familias (dados) select dados from public.familias where id = private.minha_familia() returning id into f;
  delete from private.convites where familia_id = private.minha_familia();
  update public.membros set familia_id = f, entrou_em = now() where user_id = eu;
  return f;
end $$;

create function private.apagar_conta() returns void language plpgsql security definer set search_path = '' as
$$ begin
  if auth.uid() is null then raise exception 'sem_conta'; end if;
  delete from auth.users where id = auth.uid();
end $$;

-- Portas de entrada do app: rodam como a pessoa e só chamam as funções acima.
create function public.entrar() returns uuid language sql security invoker set search_path = '' as $$ select private.entrar() $$;
create function public.convidar() returns text language sql security invoker set search_path = '' as $$ select private.convidar() $$;
create function public.aceitar(codigo text) returns uuid language sql security invoker set search_path = '' as $$ select private.aceitar(codigo) $$;
create function public.sair() returns uuid language sql security invoker set search_path = '' as $$ select private.sair() $$;
create function public.apagar_conta() returns void language sql security invoker set search_path = '' as $$ select private.apagar_conta() $$;
revoke execute on all functions in schema private from public, anon;
revoke execute on function public.entrar(), public.convidar(), public.aceitar(text), public.sair(), public.apagar_conta() from public, anon;
grant execute on function private.minha_familia(), private.entrar(), private.convidar(), private.aceitar(text), private.sair(), private.apagar_conta() to authenticated;
grant execute on function public.entrar(), public.convidar(), public.aceitar(text), public.sair(), public.apagar_conta() to authenticated;

-- Só para o dono do app: quem usou, montou e fechou compra em cada mês.
create view private.uso_por_mes with (security_invoker = true) as
select date_trunc('month', u.dia)::date as mes, count(distinct u.user_id) as pessoas,
  count(distinct u.user_id) filter (where u.tipo = 'montou_lista') as montaram_lista,
  count(distinct u.user_id) filter (where u.tipo = 'fechou_compra') as fecharam_compra,
  count(distinct u.user_id) filter (where exists (select 1 from public.uso a where a.user_id = u.user_id and date_trunc('month', a.dia) = date_trunc('month', u.dia) - interval '1 month')) as voltaram
from public.uso u group by 1;
revoke all on private.uso_por_mes from public, anon, authenticated;
