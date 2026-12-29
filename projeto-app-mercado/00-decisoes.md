# App de mercado: decisões

## Decidido
- Seguir para a programação sem o teste com 10 famílias (decisão de 26/12/2026).
- O nome Cabe foi descartado: já existe um app de finanças com esse nome na App Store e no Google Play.

- Nome: Chuchu, escolhido em 26/12/2026. Substitui Dá e Sobra.
- Logo e personagem: `logos/chuchu/`. Os SVGs soltos em `logos/` são da proposta anterior.
- Marca completa e protótipo: `prototipos/chuchu/`.

## Primeira versão do app (27/12/2026), em `app/`
- Mercados reais por localização ou bairro, pelo OpenStreetMap.
- Transporte, taxa de entrega, pedido mínimo, entrega grátis e acréscimo nos produtos entram na conta. Quem informa é a pessoa.
- Preços: estimativa de partida, corrigida pela pessoa, com memória por mercado e ofertas de 7 dias.
- Ainda não tem: preços e ofertas automáticos.

## Conta e lista em família (27/12/2026)
- Banco próprio na Supabase, projeto `chuchu`, São Paulo, plano gratuito, separado dos outros projetos. Estrutura em `banco/`.
- Conta é opcional. Convite de 8 letras e números, vale 2 dias e serve para uma pessoa; até 8 pessoas por lista.
- Medição: só abriu, montou lista e fechou compra, uma vez por dia. Resumo por mês em `private.uso_por_mes`.
- Cadastro aberto em 27/12/2026, sem confirmação por e-mail, só para teste com conhecidos. Religar "Confirm email" antes de divulgar.
- Falta: serviço de e-mail próprio, recuperação de senha e contato de quem responde pelos dados na página de privacidade.
- No plano gratuito, o banco pode ser pausado se ficar sem uso.

## Fontes de preço por região
- Preço Melhor (precomelhor.com.br): anuncia 19 mil supermercados e API a R$ 0,01 por código de barras depois de 100 grátis. O site recusou acesso automático e pede contato para parceria.
- Menor Preço (Paraná): respondeu com dados embaralhados ao acesso automático. Só com acordo oficial.
- Taxa de entrega: nenhuma base encontrada.

## Marca e domínio (consulta de 27/12/2026)
- INPI, busca por "chuchu": 58 processos. Nenhum registro em vigor só com a palavra Chuchu; os antigos estão extintos ou arquivados.
- Em vigor e mais próximos: Meu Chuchu (classe 35 e 31), ChuChu Rocket, da SEGA (classe 09 e 41), Chuchurros (30, 35 e 43), Chuchuchic (25 e 35).
- Em andamento: Chuchulha (classe 42), Chuchu Beleza (classe 43).
- Barato pra Chuchu (classe 38) foi indeferido.
- chuchuapp.com.br: sem registro. Também sem registro: prachuchu.com.br, appchuchu.com.br, chuchu.app.br. Com dono: chuchu.com.br, chuchuapp.com.

## Proposto
- Posição: lista pronta a partir do dinheiro disponível, sem exigir histórico.

## Segunda leva de nomes (26/12/2026)
- Finalistas: Mês Inteiro (melhor da leva), Balaim, Farturinha, Dá pro Mês, Matulinha, Contou Levou, Listeca.
- Domínio .com.br sem registro na consulta e nenhum app com o nome exato na busca das lojas.
  Exceção: a busca no Google Play falhou para Balaim e Feirim.
- Dá e Sobra e Sacoleta: nada com o nome exato nas duas lojas. Perto de Dá e Sobra existe o app Quanto Sobra (finanças).
- Descartados por já existirem como app: Feirou, FazFeira, Faltô, Fecha Mês, Acabou, Cumbuca, Moringa, Barriga Cheia, Antes do Caixa.
- Concorrente novo: Antes do Caixa (total da compra na hora, lê etiqueta, Premium a R$ 4,99/mês, 50+ downloads no Google Play).

## Terceira leva: nomes com imagem (26/12/2026), em `nomes.html`
- Chuchu (recomendado), Dúzia, Saúva, É Batata, Tantinho.
- .com.br com dono: chuchu, duzia, sauva, tantinho. Sem registro na consulta: prachuchu, chuchuapp, duziaapp, appsauva, ebatata, tantinhoapp.
- Chuchu: existe o ChuChu TV (canal infantil); conferir no INPI. Tantinho: nada nas lojas.
- Descartado: Ufa (existe a fintech Uffa).

## Monetização (27/12/2026), em `monetizacao.html`
Recomendação, ainda não aprovada:
- Lista grátis. Primeiro provar que as famílias voltam, depois cobrar.
- Renda principal: mercado de bairro parceiro (hipótese de R$ 199/mês). Depois: assinatura da família a R$ 39,90/ano.
- "Chuchu para vender" (pequenos negócios): entrevistar 5 pessoas antes de programar.
- Comissão só com acordo direto; anúncio de marcas só com escala.
- Limites: oferta paga marcada como "Patrocinado", comparação nunca vendida, dados da família não vendidos.
- Antes de divulgar ou cobrar: sair do GitHub Pages (as regras não permitem hospedar negócio nem receber senhas).
- Custo fixo previsto: cerca de R$ 145/mês.

## Hospedagem nova (27/12/2026)
- Escolha: Cloudflare. Arquivos do app grátis e sem limite de visitas; publica sozinho a partir do GitHub.
- No ar em https://chuchu.newapplication.workers.dev/ desde 28/12/2026, publicado a partir da `main`. Cadastro, lista, mercados e uso sem internet conferidos.
- GitHub Pages: desligado em 28/12/2026, mas voltou a publicar a branch de trabalho (visto em 29/12). Desligar de novo. Falta confirmar que uma mudança na `main` publica sozinha.
- Endereço grátis (workers.dev) só para teste, segundo o próprio Cloudflare; domínio próprio antes de cobrar.

## Versão chuchu-5 (29/12/2026)
- Localização: o Tenda de Jaú não existia no OpenStreetMap. A base agora é a Overture Maps (dados abertos, uso comercial permitido), servida junto com o app. O Tenda (Av. João Ferraz Neto, 980) aparece em primeiro para quem está lá.
- Validade: alface até 5 dias (Embrapa). Frango e carne moída 1 a 2 dias na geladeira, bifes 3 a 5, comida pronta 3 a 4 dias ou 2 a 3 meses no freezer (tabela da FDA). Os outros prazos são estimativas.
- Consumo e compra em partes, feira livre com dias, compra sem lista, comparativo do mês, receitas, dicas, divisão da compra em dois mercados.
- Preços entre famílias: opção desligada por padrão, sem nome, só o preço do meio. Tabela em `banco/002_precos_das_familias.sql`. Dado anonimizado sai da LGPD (art. 12), mas o banco guarda qual lista mandou, então tratamos como dado pessoal: aviso, escolha e exclusão. Revisar com advogado antes de divulgar.
- Preços da internet: não copiar sites de mercados sem autorização. Caminhos: parceria com o mercado, serviço pago de preços, leitura da nota fiscal pela própria pessoa. Não achamos serviço oficial de preços em São Paulo.
- Assinatura, proposta: continuam grátis lista, feira, validade, consumo e preços das famílias. Pagos: histórico de mais de 3 meses e relatórios, leitura da nota fiscal, alerta de preço, custo por receita e "Chuchu para vender". Nada está bloqueado hoje.
- Lojas: Google Play cobra US$ 25 uma vez e pede teste com 12 pessoas por 14 dias em conta pessoal nova. A Apple recusa site apenas embrulhado como app (regra 4.2). Ordem: domínio, recuperação de senha, 50 famílias usando, Google Play, Apple.

## A checar
- Quanto um mercado de bairro pagaria, valor da consulta de preços.
- Parecer de um agente de marcas sobre Chuchu nas classes 09, 35 e 42, e redes sociais.
- Domínios .com.br: sem registro no Registro.br em 26/12/2026; confirmar ao comprar.
- Cidade de lançamento e origem dos preços.

A análise completa (nomes, logos, oceano azul e SWOT) está em `index.html`.
O logotipo usa a fonte Gabarito, convertida em curvas.
