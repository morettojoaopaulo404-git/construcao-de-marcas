-- Preços divididos entre famílias. Só entra quem ligou a opção no app.
-- familia_id existe só para cada família contar uma vez e para poder apagar o que mandou; nunca sai do banco.
create table private.precos (
  mercado text not null check (mercado ~ '^[0-9a-f]{12}$'),
  produto text not null check (produto ~ '^[a-z][a-z0-9_]{1,19}$'),
  familia_id uuid not null references public.familias (id) on delete cascade,
  preco numeric(8,2) not null check (preco > 0 and preco < 2000),
  oferta boolean not null default false,
  dia date not null default current_date,
  primary key (mercado, produto, familia_id)
);
create index precos_familia on private.precos (familia_id);
create index precos_dia on private.precos (dia);
alter table private.precos enable row level security;
revoke all on private.precos from public, anon, authenticated;

create function private.anotar_precos(itens jsonb) returns integer language plpgsql security definer set search_path = '' as
$$ declare f uuid := private.minha_familia(); n integer; begin
  if auth.uid() is null or f is null then raise exception 'sem_familia'; end if;
  if jsonb_typeof(itens) is distinct from 'array' or jsonb_array_length(itens) > 80 then raise exception 'itens_invalidos'; end if;
  delete from private.precos where dia < current_date - 60;
  -- Uma família pode ter no máximo 1000 preços valendo.
  if (select count(*) from private.precos where familia_id = f) > 1000 then raise exception 'limite'; end if;
  insert into private.precos (mercado, produto, familia_id, preco, oferta, dia)
  select distinct on (x.m, x.i) x.m, x.i, f, round(x.p, 2), coalesce(x.o, 0) = 1, date '1970-01-01' + x.d
  from jsonb_to_recordset(itens) as x(m text, i text, p numeric, o integer, d integer)
  where x.m ~ '^[0-9a-f]{12}$' and x.i ~ '^[a-z][a-z0-9_]{1,19}$' and x.i !~ '^own' and x.p >= 0.01 and x.p < 1999
    and x.d between (current_date - date '1970-01-01') - 7 and (current_date - date '1970-01-01') + 1
  order by x.m, x.i, x.d desc
  on conflict (mercado, produto, familia_id) do update set preco = excluded.preco, oferta = excluded.oferta, dia = excluded.dia
    where excluded.dia >= private.precos.dia;
  get diagnostics n = row_count;
  return n;
end $$;

-- Preço do meio entre as outras famílias, nos últimos 30 dias. Oferta vale 7 dias.
create function private.ver_precos(mercados text[]) returns table (mercado text, produto text, preco numeric, familias bigint, dia date)
language plpgsql stable security definer set search_path = '' as
$$ declare f uuid := private.minha_familia(); begin
  if auth.uid() is null or f is null then raise exception 'sem_familia'; end if;
  if cardinality(mercados) > 20 then raise exception 'itens_invalidos'; end if;
  return query
  select p.mercado, p.produto, round((percentile_cont(0.5) within group (order by p.preco))::numeric, 2), count(*), max(p.dia)
  from private.precos p
  where p.mercado = any (mercados) and p.familia_id <> f and p.dia >= current_date - (case when p.oferta then 6 else 30 end)
  group by p.mercado, p.produto;
end $$;

create function private.esquecer_precos() returns void language plpgsql security definer set search_path = '' as
$$ begin
  if auth.uid() is null then raise exception 'sem_conta'; end if;
  delete from private.precos where familia_id = private.minha_familia();
end $$;

create function public.anotar_precos(itens jsonb) returns integer language sql security invoker set search_path = '' as $$ select private.anotar_precos(itens) $$;
create function public.ver_precos(mercados text[]) returns table (mercado text, produto text, preco numeric, familias bigint, dia date) language sql stable security invoker set search_path = '' as $$ select * from private.ver_precos(mercados) $$;
create function public.esquecer_precos() returns void language sql security invoker set search_path = '' as $$ select private.esquecer_precos() $$;
revoke execute on function private.anotar_precos(jsonb), private.ver_precos(text[]), private.esquecer_precos(), public.anotar_precos(jsonb), public.ver_precos(text[]), public.esquecer_precos() from public, anon;
grant execute on function private.anotar_precos(jsonb), private.ver_precos(text[]), private.esquecer_precos(), public.anotar_precos(jsonb), public.ver_precos(text[]), public.esquecer_precos() to authenticated;
