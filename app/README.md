# Chuchu, primeira versão

App que abre no navegador, pode ser instalado no celular e funciona sem internet. Não precisa de montagem: é só servir esta pasta.

- `js/motor.js`: regras (lista, preços por mercado, entrega, reposição)
- `js/telas.js`: telas
- `js/lugares.js`: mercados por perto, com a base de `mercados/`; o OpenStreetMap só acha o bairro escrito
- `js/conta.js` e `js/fusao.js`: conta, família e união das mudanças de dois aparelhos (banco em `../banco/`, porta de acesso em `../servidor/`)
- `js/catalogo.js`: produtos, validade e preços estimados
- `js/receitas.js`: receitas e dicas
- `mercados/`: 92 mil lugares do Brasil (Overture Maps), um arquivo por região. Para atualizar: `python ferramentas/mercados.py <versão>`

Ver no computador: `python3 -m http.server` nesta pasta. Testes: `npm test` (regras) e `npm run tela` (navegador, precisa do Playwright).

## Publicar

No ar: https://chuchu.newapplication.workers.dev/

O arquivo `../wrangler.jsonc` publica esta pasta e a função `../servidor/` no Cloudflare. O segredo `BANCO_URL` precisa estar cadastrado antes (veja `../banco/neon/README.md`). `_headers` define regras de segurança e `.assetsignore` deixa testes e textos internos de fora.

1. No Cloudflare, Workers & Pages, Create application, GitHub, escolher este repositório.
2. Nome do projeto: `chuchu`. Comando de montagem vazio. Comando de publicação: `npx wrangler deploy`.
3. A versão publicada é a `main`. Desligar as prévias de outras versões em Settings, Build, Branch control.
4. Conferir o app no endereço novo e só depois desligar o GitHub Pages.

O endereço `workers.dev` serve para teste. Antes de cobrar, usar domínio próprio.

A cada publicação, mude a versão em `sw.js`. O serviço público do OpenStreetMap serve para pouco uso; antes de divulgar, troque por um serviço contratado.

Fonte Gabarito: licença SIL OFL.
