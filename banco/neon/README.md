# Chuchu no Neon

Situação: no ar com o Neon desde 2026-12-31. O Supabase ficou intacto como volta. Os passos abaixo ficam como registro.

- `00_base.sql`: contas, sessões, limite de tentativas e papéis. As migrações `001` e `002` entram depois, sem mudança.
- `../../servidor/index.js`: função do Cloudflare que atende `/api/` no mesmo endereço do app e fala com o banco.
- As senhas atuais continuam valendo (mesmo formato bcrypt) e os ids não mudam. Quem já usa precisa entrar uma vez de novo.
- Testes: `npm install && npm test` na raiz (Postgres 16 ou mais novo, como root). App completo no computador: `servidor/local.mjs`.

## Publicar
1. Criar projeto no Neon em São Paulo, sem Data API e sem login gerenciado. Rodar `00_base`, `001` e `002`.
2. Dar senha ao papel `chuchu_app` e montar o endereço de conexão com ele. Nunca usar o papel dono na função.
3. Copiar contas (id, e-mail em minúsculas, senha embaralhada, data) e depois `familias`, `membros`, `uso`, `private.convites` e `private.precos`, com os gatilhos desligados na carga. Conferir as contagens.
4. No Cloudflare, cadastrar o segredo `BANCO_URL` e só então levar este código para a `main`: a `main` publica sozinha.
5. Conferir conta, lista e convite no endereço do Cloudflare. No GitHub Pages a conta deixa de funcionar, porque lá não existe a função.
6. Deixar o Supabase intacto como volta. Apagar só com autorização do João Paulo.
