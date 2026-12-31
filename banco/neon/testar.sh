#!/usr/bin/env bash
# Prova que o banco do Chuchu roda sem Supabase. Precisa do Postgres instalado e de root.
set -euo pipefail
cd "$(dirname "$0")/.."
BIN="$(ls -d /usr/lib/postgresql/*/bin | sort -V | tail -1)"; T="$(mktemp -d)"; chmod 755 "$T"
mkdir "$T/pg"; chown postgres "$T/pg"
trap 'runuser -u postgres -- "$BIN/pg_ctl" -D "$T/pg/d" -m fast stop >/dev/null 2>&1 || true; rm -rf "$T"' EXIT
runuser -u postgres -- "$BIN/initdb" -D "$T/pg/d" -U postgres -A trust >/dev/null
runuser -u postgres -- "$BIN/pg_ctl" -D "$T/pg/d" -o "-p 54332 -k $T/pg" -l "$T/pg/log" -w start >/dev/null
for f in neon/simular-neon.sql neon/00_base.sql 00[1-9]_*.sql neon/99_testes.sql; do
  echo "$f"
  sed -E 's/\bauth\.users\b/login.usuarios/g; s/\banon\b/anonymous/g' "$f" | psql "postgresql://postgres@localhost:54332/postgres?host=$T/pg" -v ON_ERROR_STOP=1 -q -X -o /dev/null
done
echo "OK: banco do Chuchu passou no formato do Neon."
