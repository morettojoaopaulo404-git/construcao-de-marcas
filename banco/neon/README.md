# Transferência do Chuchu para o Neon

Situação: banco pronto e testado em Postgres comum (`testar.sh`). Nada criado no Neon nem mudado no app.

- `00_base.sql` cria as contas; as migrações `001` e `002` entram trocando `auth.users` por `login.usuarios` e `anon` por `anonymous`, como em `testar.sh`.
- Falta o login. O app conversa direto do navegador com o banco, então o caminho proposto é uma função no Cloudflare,
  no mesmo endereço do app, que confere a senha atual (bcrypt) e entrega o token. Mesmo endereço evita o bloqueio de cookies de terceiros no iPhone.
- Trocar em `app/`: endereço e login em `js/conta.js`, endereço permitido em `index.html`, texto de `privacidade.html`, versão em `sw.js`.
- Manter o banco do Supabase intacto como volta.
